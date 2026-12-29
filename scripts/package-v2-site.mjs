#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { brandDemo } from './brand-demo.mjs';

// v2 GA is served from the origin root; 1.x is archived under /v1/.
const ROUTING_CONTEXT_PLACEHOLDER = '__CPAMP_ROUTING_CONTEXT__';
// Product routing authority requires a non-root canonical prefix
// (validAccessPrefix rejects '/'), so the demo keeps the '/v2' control base
// internally even though the static site now serves the v2 console at '/'.
const ROUTING_CONTEXT_JSON = JSON.stringify({
  state: 'verified_effective',
  verifiedEffectiveControlBasePath: '/v2',
  revision: 1,
});
const REQUIRED_RUNTIME_FILES = ['demo-boot.js', 'mockServiceWorker.js'];
const ICON_FILES = ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png'];
const REQUIRED_OUT_ICONS = ['favicon.ico', 'apple-touch-icon.png'];

function usage(exitCode = 1) {
  const msg = [
    'Usage: node scripts/package-v2-site.mjs \\',
    '  --fullweb-dir <path> \\',
    '  --runtime-dir <path> \\',
    '  --out-dir <path> \\',
    '  [--ref <ref>] \\',
    '  [--commit <sha>] \\',
    '  [--fallback-icons-dir <path>]',
  ].join('\n');
  console.error(msg);
  process.exit(exitCode);
}

function fail(message) {
  console.error(`Error: ${message}`);
  process.exit(1);
}

function sha256File(filePath) {
  const buf = fs.readFileSync(filePath);
  return {
    bytes: buf.length,
    sha256: crypto.createHash('sha256').update(buf).digest('hex'),
  };
}

function countFilesRecursive(dirPath) {
  let count = 0;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      count += countFilesRecursive(full);
    } else if (entry.isFile()) {
      count += 1;
    }
  }
  return count;
}

function isFile(filePath) {
  try {
    return fs.statSync(filePath).isFile();
  } catch {
    return false;
  }
}

function isDirectory(dirPath) {
  try {
    return fs.statSync(dirPath).isDirectory();
  } catch {
    return false;
  }
}

function escapeJsonForScript(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function extractEntryModuleScript(html) {
  const scriptRe = /<script\b([^>]*)>\s*<\/script>/gi;
  const matches = [];
  let match;
  while ((match = scriptRe.exec(html)) !== null) {
    const attrs = match[1];
    if (!/\btype\s*=\s*(?:"module"|'module'|module(?=\s|$))/i.test(attrs)) {
      continue;
    }
    const srcMatch = attrs.match(
      /\bsrc\s*=\s*(?:"(\/assets\/[^"]+\.js)"|'(\/assets\/[^']+\.js)')/i
    );
    if (!srcMatch) {
      continue;
    }
    const src = srcMatch[1] || srcMatch[2];
    matches.push({
      fullMatch: match[0],
      index: match.index,
      src,
    });
  }

  if (matches.length === 0) {
    fail('No entry <script type="module" ... src="/assets/*.js"></script> tag found in index.html');
  }

  if (matches.length === 1) {
    return matches[0];
  }

  const indexMatches = matches.filter((item) => /^\/assets\/index-[^/]+\.js$/.test(item.src));
  if (indexMatches.length === 1) {
    return indexMatches[0];
  }

  fail(
    `Expected a single entry module <script> tag, found ${matches.length}: ${matches
      .map((m) => m.src)
      .join(', ')}`
  );
}

function removeTagAt(html, index, length) {
  let start = index;
  let end = index + length;

  // If the script tag occupies its own line, strip its line indent and trailing newline.
  const lineStart = html.lastIndexOf('\n', start - 1) + 1;
  const prefixOnLine = html.slice(lineStart, start);
  const trailingLineMatch = html.slice(end).match(/^[ \t]*\r?\n/);
  if (/^[ \t]*$/.test(prefixOnLine) && trailingLineMatch) {
    start = lineStart;
    end += trailingLineMatch[0].length;
  }

  return html.slice(0, start) + html.slice(end);
}

const ROBOTS_META = '<meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />';
const ROBOTS_PATTERN = /<meta\b[^>]*\bname\s*=\s*(?:"robots"|'robots'|robots(?=[\s/>]))[^>]*>/i;

function ensureNoindexRobotsMeta(html, label) {
  const headOpen = /<head\b[^>]*>/i.exec(html);
  const headCloseRe = /<\/head>/gi;
  let headClose = null;
  while ((headClose = headCloseRe.exec(html)) !== null) {
    if (!headOpen || headClose.index > headOpen.index) break;
  }
  if (!headOpen || !headClose) {
    fail(`<head>/</head> not found in ${label}`);
  }

  const headStart = headOpen.index + headOpen[0].length;
  const headContent = html.slice(headStart, headClose.index);
  const existing = ROBOTS_PATTERN.exec(headContent);
  if (existing) {
    const tag = existing[0];
    const absIndex = headStart + existing.index;
    if (tag.includes('content="noindex, nofollow, noarchive, nosnippet"')) return html;
    const replaced = tag.replace(
      /content\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i,
      'content="noindex, nofollow, noarchive, nosnippet"'
    );
    if (replaced === tag) {
      return html.slice(0, absIndex) + ROBOTS_META + html.slice(absIndex + tag.length);
    }
    return html.slice(0, absIndex) + replaced + html.slice(absIndex + tag.length);
  }

  const charsetRe = /<meta\s+charset\s*=\s*(?:"UTF-8"|'UTF-8'|UTF-8)\s*\/?>/i;
  const charset = charsetRe.exec(headContent);
  if (charset) {
    const insertAt = headStart + charset.index + charset[0].length;
    return `${html.slice(0, insertAt)}\n    ${ROBOTS_META}${html.slice(insertAt)}`;
  }

  return `${html.slice(0, headStart)}\n    ${ROBOTS_META}${html.slice(headStart)}`;
}

function main() {
  let values;
  try {
    ({ values } = parseArgs({
      options: {
        'fullweb-dir': { type: 'string' },
        'runtime-dir': { type: 'string' },
        'out-dir': { type: 'string' },
        ref: { type: 'string' },
        commit: { type: 'string' },
        'fallback-icons-dir': { type: 'string' },
        help: { type: 'boolean', short: 'h' },
      },
      strict: true,
      allowPositionals: false,
    }));
  } catch (err) {
    console.error(`Error: ${err.message}`);
    usage(1);
  }

  if (values.help) {
    usage(0);
  }

  const fullwebDirArg = values['fullweb-dir'];
  const runtimeDirArg = values['runtime-dir'];
  const outDirArg = values['out-dir'];

  if (!fullwebDirArg || !runtimeDirArg || !outDirArg) {
    console.error('Error: --fullweb-dir, --runtime-dir, and --out-dir are required.');
    usage(1);
  }

  const fullwebDir = path.resolve(fullwebDirArg);
  const runtimeDir = path.resolve(runtimeDirArg);
  const outDir = path.resolve(outDirArg);
  const fallbackIconsDir = values['fallback-icons-dir']
    ? path.resolve(values['fallback-icons-dir'])
    : null;
  const ref = values.ref || 'unknown';
  const commit = values.commit || 'unknown';

  if (outDir === path.parse(outDir).root) {
    fail(`Refusing to package into filesystem root as --out-dir: ${outDir}`);
  }

  // Validate required inputs before modifying outDir.
  const rawIndexPath = path.join(fullwebDir, 'index.html');
  const fullwebAssetsDir = path.join(fullwebDir, 'assets');
  if (!isFile(rawIndexPath)) {
    fail(`Full Web index.html not found: ${rawIndexPath}`);
  }
  if (!isDirectory(fullwebAssetsDir)) {
    fail(`Full Web assets directory not found: ${fullwebAssetsDir}`);
  }

  for (const runtimeFile of REQUIRED_RUNTIME_FILES) {
    const p = path.join(runtimeDir, runtimeFile);
    if (!isFile(p)) {
      fail(`Required v2-runtime build artifact missing: ${p}`);
    }
  }

  // Resolve icon sources before transforming HTML. Only icons that are actually
  // copied to the site root take part in root-relative link rewriting.
  const iconSources = new Map();
  for (const icon of ICON_FILES) {
    const primary = path.join(fullwebDir, icon);
    if (isFile(primary)) {
      iconSources.set(icon, primary);
    } else if (fallbackIconsDir) {
      const fallback = path.join(fallbackIconsDir, icon);
      if (isFile(fallback)) {
        iconSources.set(icon, fallback);
      }
    }
  }
  for (const requiredIcon of REQUIRED_OUT_ICONS) {
    if (!iconSources.has(requiredIcon)) {
      fail(`Missing required icon ${requiredIcon} (checked ${fullwebDir} and fallback icons dir)`);
    }
  }

  // Read and transform index.html (fail closed before touching outDir).
  const rawHtml = fs.readFileSync(rawIndexPath, 'utf8');

  if (!rawHtml.includes(ROUTING_CONTEXT_PLACEHOLDER)) {
    fail(`Placeholder ${ROUTING_CONTEXT_PLACEHOLDER} not found in ${rawIndexPath}`);
  }
  if (rawHtml.includes('id="cpamp-demo-manifest"') || rawHtml.includes('src="/demo-boot.js"')) {
    fail(`Input HTML already appears packaged for v2 demo: ${rawIndexPath}`);
  }

  let html = brandDemo(rawHtml, 2).replaceAll(ROUTING_CONTEXT_PLACEHOLDER, ROUTING_CONTEXT_JSON);

  html = ensureNoindexRobotsMeta(html, 'index.html');

  // Replace bootstrap wizard title with clean v2 Demo title.
  html = html.replace(
    /<title>[^<]*<\/title>/i,
    '<title>CPAMP — v2 Live Demo</title>'
  );
  // Root deployment: Vite's relative ./assets/ references resolve against `/`.
  html = html.replace(/(["'])\.\/assets\//g, '$1/assets/');

  // Rewrite relative ./favicon.ico, ./favicon.svg, and ./apple-touch-icon.png (with optional query) to root-relative.
  html = html.replace(
    /(["'])\.\/(favicon\.ico|favicon\.svg|apple-touch-icon\.png)(\?[^"']*)?\1/g,
    (_, quote, file, query = '') => `${quote}/${file}${query}${quote}`
  );

  // Root-relative icon links already point at the root and need no prefix.

  const entryScript = extractEntryModuleScript(html);
  const entryRelativePath = entryScript.src.slice('/'.length);
  const entrySourcePath = path.join(fullwebDir, entryRelativePath);
  if (!isFile(entrySourcePath)) {
    fail(`Entry module referenced by index.html does not exist: ${entrySourcePath}`);
  }

  html = removeTagAt(html, entryScript.index, entryScript.fullMatch.length);

  const builtAt = new Date().toISOString();
  const manifest = {
    entry: entryScript.src,
    ref,
    commit,
    builtAt,
  };
  const injection = [
    `    <script id="cpamp-demo-manifest" type="application/json">${escapeJsonForScript(manifest)}</script>`,
    `    <script type="module" src="/demo-boot.js"></script>`,
    '',
  ].join('\n');

  const closeBodyMatch = /<\/body>/gi;
  let lastCloseBodyIndex = -1;
  let bodyMatch;
  while ((bodyMatch = closeBodyMatch.exec(html)) !== null) {
    lastCloseBodyIndex = bodyMatch.index;
  }
  if (lastCloseBodyIndex === -1) {
    fail('Closing </body> tag not found in index.html');
  }

  html = html.slice(0, lastCloseBodyIndex) + injection + html.slice(lastCloseBodyIndex);

  // Final fail-closed invariants.
  if (html.includes(ROUTING_CONTEXT_PLACEHOLDER)) {
    fail(`Placeholder ${ROUTING_CONTEXT_PLACEHOLDER} still present after transformation`);
  }
  if (/["']\.\/assets\//.test(html)) {
    fail('Unrewritten relative ./assets/ reference still present in transformed index.html');
  }
  if (!html.includes(ROUTING_CONTEXT_JSON)) {
    fail('Routing context JSON missing from transformed index.html');
  }
  if (!html.includes('id="cpamp-demo-manifest"') || !html.includes('src="/demo-boot.js"')) {
    fail('Demo manifest or demo-boot.js script missing from transformed index.html');
  }
  if (!ROBOTS_PATTERN.test(html) || !html.includes('content="noindex, nofollow, noarchive, nosnippet"')) {
    fail('Robots noindex meta tag missing from transformed index.html');
  }
  if (/src="\/v2\//.test(html) || /href="\/v2\//.test(html)) {
    fail('Stale /v2/ asset reference present in transformed index.html');
  }

  // Populate the output directory. The site root is shared with preserved
  // legacy entries (/v1/, the /v2 redirect, 404.html, v0/ plugin sandboxes),
  // so each generated file is replaced in place without touching them.
  fs.mkdirSync(outDir, { recursive: true });

  // Remove previously generated v2 assets before copying the fresh set so
  // content-hashed chunks from earlier builds do not accumulate.
  const outAssetsDir = path.join(outDir, 'assets');
  fs.rmSync(outAssetsDir, { recursive: true, force: true });
  fs.cpSync(fullwebAssetsDir, outAssetsDir, { recursive: true, preserveTimestamps: true });
  for (const relativePath of fs.readdirSync(outAssetsDir, { recursive: true })) {
    if (!relativePath.endsWith('.js')) continue;
    const assetPath = path.join(outAssetsDir, relativePath);
    const original = fs.readFileSync(assetPath, 'utf8');
    const branded = brandDemo(original, 2);
    if (original !== branded) fs.writeFileSync(assetPath, branded, 'utf8');
  }

  for (const runtimeFile of REQUIRED_RUNTIME_FILES) {
    fs.copyFileSync(path.join(runtimeDir, runtimeFile), path.join(outDir, runtimeFile));
  }

  for (const [icon, srcPath] of iconSources.entries()) {
    fs.copyFileSync(srcPath, path.join(outDir, icon));
  }

  const outIndexPath = path.join(outDir, 'index.html');
  fs.writeFileSync(outIndexPath, html, 'utf8');

  // Emit static sandbox demo pages at <site>/v0/resource/plugins/... because
  // PluginResourcePage resolves iframe src at origin root, and the sandbox
  // pages must be served as static files rather than through the SW.
  {
    const pluginDemoDir = path.join(
      outDir,
      'v0',
      'resource',
      'plugins',
      'demo-quota-guard'
    );
    fs.mkdirSync(pluginDemoDir, { recursive: true });
    fs.writeFileSync(
      path.join(pluginDemoDir, 'dashboard.html'),
      [
        '<!doctype html>',
        '<html lang="en">',
        '<head>',
        '  <meta charset="utf-8" />',
        '  <meta name="robots" content="noindex, nofollow" />',
        '  <title>Quota Guard Plugin Demo</title>',
        '  <style>',
        '    :root { color-scheme: light dark; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }',
        '    body { margin: 0; padding: 20px; background: transparent; color: #0f172a; }',
        '    @media (prefers-color-scheme: dark) { body { color: #e2e8f0; } .card { background: #1e293b !important; border-color: #334155 !important; } }',
        '    .card { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 18px; }',
        '    .badge { display: inline-block; padding: 3px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; background: rgba(16,185,129,0.16); color: #10b981; }',
        '    h2 { margin: 8px 0 6px; font-size: 17px; }',
        '    p { margin: 0; font-size: 13px; opacity: 0.82; line-height: 1.55; }',
        '    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }',
        '    th, td { text-align: left; padding: 8px 6px; border-bottom: 1px solid rgba(148,163,184,0.22); }',
        '  </style>',
        '</head>',
        '<body>',
        '  <div class="card">',
        '    <span class="badge">Plugin Host Bridge v1 Active</span>',
        '    <h2>Quota Guard &amp; Budget Alert (v1.4.2)</h2>',
        '    <p>This plugin UI runs under CPAMP v2 same-origin plugin hosting, with API calls mediated through <code>Plugin Host Bridge v1</code> (no host credentials exposed to the plugin frame).</p>',
        '    <table>',
        '      <thead><tr><th>Credential</th><th>5h Window</th><th>7d Window</th><th>Guard State</th></tr></thead>',
        '      <tbody>',
        '        <tr><td>Anthropic Prod US</td><td>42%</td><td>38%</td><td>Healthy</td></tr>',
        '        <tr><td>OpenAI Gateway US</td><td>61%</td><td>54%</td><td>Healthy</td></tr>',
        '        <tr><td>OpenAI Gateway EU</td><td>100%</td><td>79%</td><td>Cooldown Rerouted</td></tr>',
        '      </tbody>',
        '    </table>',
        '  </div>',
        '</body>',
        '</html>',
        '',
      ].join('\n'),
      'utf8'
    );

    const acmePluginDir = path.join(
      outDir,
      'v0',
      'resource',
      'plugins',
      'acme-cloud'
    );
    const acmeTabsDir = path.join(acmePluginDir, 'tabs');
    fs.mkdirSync(acmeTabsDir, { recursive: true });
    fs.writeFileSync(
      path.join(acmePluginDir, 'icon.svg'),
      [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">',
        '  <rect x="2" y="2" width="20" height="20" rx="6" fill="#eef2ff" stroke="#4f46e5" stroke-width="1.5"/>',
        '  <path d="M15.8 15.5H8.6a3.4 3.4 0 0 1-.4-6.78 4.4 4.4 0 0 1 8.46 1.13 2.85 2.85 0 0 1-.86 5.65Z" stroke="#4f46e5" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>',
        '  <path d="M10.2 12.2 11.8 10.6l1.6 1.6" stroke="#0f766e" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>',
        '</svg>',
        '',
      ].join('\n'),
      'utf8'
    );
    fs.writeFileSync(
      path.join(acmePluginDir, 'icon-dark.svg'),
      [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">',
        '  <rect x="2" y="2" width="20" height="20" rx="6" fill="#1e1b4b" stroke="#818cf8" stroke-width="1.5"/>',
        '  <path d="M15.8 15.5H8.6a3.4 3.4 0 0 1-.4-6.78 4.4 4.4 0 0 1 8.46 1.13 2.85 2.85 0 0 1-.86 5.65Z" stroke="#a5b4fc" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>',
        '  <path d="M10.2 12.2 11.8 10.6l1.6 1.6" stroke="#34d399" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>',
        '</svg>',
        '',
      ].join('\n'),
      'utf8'
    );
    fs.writeFileSync(
      path.join(acmeTabsDir, 'credits.html'),
      [
        '<!doctype html>',
        '<html lang="en" data-cpamp-ui="native">',
        '<head>',
        '  <meta charset="utf-8" />',
        '  <meta name="robots" content="noindex, nofollow" />',
        '  <title>Acme Cloud Credits &amp; Limits</title>',
        '  <style>',
        '    :root {',
        '      color-scheme: light dark;',
        '      --acme-bg: transparent;',
        '      --acme-card: rgba(255, 255, 255, 0.85);',
        '      --acme-border: rgba(148, 163, 184, 0.28);',
        '      --acme-text: #0f172a;',
        '      --acme-muted: #475569;',
        '    }',
        '    @media (prefers-color-scheme: dark) {',
        '      :root {',
        '        --acme-card: rgba(30, 41, 59, 0.72);',
        '        --acme-border: rgba(148, 163, 184, 0.22);',
        '        --acme-text: #e2e8f0;',
        '        --acme-muted: #94a3b8;',
        '      }',
        '    }',
        '    body { margin: 0; background: var(--bg-primary, var(--acme-bg)); color: var(--text-primary, var(--acme-text)); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }',
        '    .acme-wrap { display: grid; gap: 12px; padding: 4px 0; }',
        '    .acme-header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }',
        '    .acme-title { margin: 0; font-size: 15px; font-weight: 600; }',
        '    .acme-sub { margin: 4px 0 0; font-size: 12.5px; color: var(--text-secondary, var(--acme-muted)); }',
        '  </style>',
        '</head>',
        '<body>',
        '  <div class="cpamp-page acme-wrap">',
        '    <div class="cpamp-card">',
        '      <div class="acme-header">',
        '        <div>',
        '          <h3 class="acme-title" id="acme-heading">Acme Cloud Credits (Synthetic Demo)</h3>',
        '          <p class="acme-sub" id="acme-sub">Extension manifest v1 nativeKit drawer &amp; workspace credit view.</p>',
        '        </div>',
        '        <span class="cpamp-badge cpamp-badge-success" id="acme-badge">Native Kit Active</span>',
        '      </div>',
        '      <div class="cpamp-drawer-section" style="margin-top: 12px;">',
        '        <div class="cpamp-drawer-kv"><span>Account</span><strong id="acme-account">Acme Cloud Prod #1</strong></div>',
        '        <div class="cpamp-drawer-kv"><span>Remaining Balance</span><strong id="acme-balance">$184.50 USD</strong></div>',
        '        <div class="cpamp-drawer-kv"><span>5h Burst Headroom</span><strong>82% remaining</strong></div>',
        '        <div class="cpamp-drawer-kv"><span>Weekly Allocation</span><strong>91% remaining</strong></div>',
        '      </div>',
        '      <table class="cpamp-table" style="margin-top: 12px;">',
        '        <thead><tr><th>Model</th><th>RPM Cap</th><th>Concurrency</th><th>Status</th></tr></thead>',
        '        <tbody>',
        '          <tr><td>acme-flagship-4</td><td>1,200 req/min</td><td>64 streams</td><td><span class="cpamp-badge cpamp-badge-info">Optimal</span></td></tr>',
        '          <tr><td>acme-fast-lite</td><td>3,600 req/min</td><td>128 streams</td><td><span class="cpamp-badge cpamp-badge-success">Ready</span></td></tr>',
        '        </tbody>',
        '      </table>',
        '    </div>',
        '  </div>',
        '  <script>',
        '    (function () {',
        '      window.addEventListener("message", function (event) {',
        '        var msg = event && event.data;',
        '        if (!msg || typeof msg !== "object") return;',
        '        if (msg.type === "cpamp:host-context" && msg.context && typeof msg.context === "object") {',
        '          var ctx = msg.context;',
        '          var account = ctx.account && (ctx.account.label || ctx.account.email || ctx.account.name);',
        '          if (account) {',
        '            var accountEl = document.getElementById("acme-account");',
        '            if (accountEl) accountEl.textContent = String(account);',
        '            var balEl = document.getElementById("acme-balance");',
        '            if (balEl && String(account).indexOf("Sandbox") !== -1) balEl.textContent = "$46.20 USD";',
        '          }',
        '          if (ctx.locale && String(ctx.locale).toLowerCase().indexOf("zh") === 0) {',
        '            var h = document.getElementById("acme-heading");',
        '            var s = document.getElementById("acme-sub");',
        '            var b = document.getElementById("acme-badge");',
        '            if (h) h.textContent = "Acme Cloud 额度与限额（合成演示）";',
        '            if (s) s.textContent = "基于扩展清单 v1 的原生样式账号抽屉与额度面板。";',
        '            if (b) b.textContent = "原生样式桥接已启用";',
        '          }',
        '        }',
        '      });',
        '    })();',
        '  </script>',
        '</body>',
        '</html>',
        '',
      ].join('\n'),
      'utf8'
    );
  }

  const outEntryPath = path.join(outDir, entryRelativePath);
  const summary = {
    outDir,
    entry: entryScript.src,
    ref,
    commit,
    builtAt,
    icons: Array.from(iconSources.keys()),
    assetsCount: countFilesRecursive(outAssetsDir),
    files: {
      'index.html': sha256File(outIndexPath),
      'demo-boot.js': sha256File(path.join(outDir, 'demo-boot.js')),
      'mockServiceWorker.js': sha256File(path.join(outDir, 'mockServiceWorker.js')),
      entry: {
        path: entryScript.src,
        ...sha256File(outEntryPath),
      },
    },
  };

  process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`);
}

main();
