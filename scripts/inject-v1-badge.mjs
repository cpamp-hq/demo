#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { brandDemo } from './brand-demo.mjs';

const [, , inputPath, outputPath] = process.argv;

if (!inputPath || !outputPath) {
  console.error('Usage: node scripts/inject-v1-badge.mjs <raw-index.html> <output-index.html>');
  process.exit(1);
}

const V1_DOCS_URL = 'https://cpamp-docs.seakee.dev/v1/';
const V2_DEMO_URL = 'https://cpamp-demo.seakee.dev/';

const BADGE_SNIPPET = `<style id="cpamp-v1-demo-badge-style">
#cpamp-v1-demo-badge{position:fixed;right:14px;bottom:14px;z-index:950;display:inline-flex;align-items:center;gap:7px;padding:5px 8px 5px 11px;border-radius:999px;background:rgba(15,23,42,.88);color:#f8fafc;border:1px solid rgba(148,163,184,.36);box-shadow:0 2px 8px rgba(15,23,42,.22);font:600 12px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;letter-spacing:.01em;user-select:none;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);transition:opacity .15s ease}
#cpamp-v1-demo-badge::before{content:"";width:7px;height:7px;border-radius:50%;background:#38bdf8;box-shadow:0 0 0 2px rgba(56,189,248,.24);flex:none}
#cpamp-v1-demo-badge .cpamp-v1-demo-label{white-space:nowrap}
#cpamp-v1-demo-badge .cpamp-v1-demo-sep{width:1px;height:12px;background:rgba(148,163,184,.35);flex:none}
#cpamp-v1-demo-badge a{appearance:none;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.1);color:#e2e8f0;font:inherit;font-size:11px;text-decoration:none;white-space:nowrap;transition:background .15s ease,color .15s ease}
#cpamp-v1-demo-badge a:hover{background:rgba(255,255,255,.2);color:#fff}
#cpamp-v1-demo-badge a.cpamp-v1-demo-primary{background:rgba(16,185,129,.26);color:#a7f3d0}
#cpamp-v1-demo-badge a.cpamp-v1-demo-primary:hover{background:rgba(16,185,129,.42);color:#fff}
body:has(.sidebar.open,[role="dialog"]) #cpamp-v1-demo-badge{opacity:0;visibility:hidden;pointer-events:none}
@media (max-width:640px){#cpamp-v1-demo-badge{right:10px;bottom:10px;padding:4px 7px 4px 9px;gap:5px;font-size:11px}}
</style>
<div id="cpamp-v1-demo-badge" role="note" aria-label="1.x Stable 演示 / 1.x Stable demo">
<span class="cpamp-v1-demo-label">1.x Stable 演示 / 1.x Stable demo</span>
<span class="cpamp-v1-demo-sep" aria-hidden="true"></span>
<a class="cpamp-v1-demo-primary" href="${V2_DEMO_URL}">v2 演示 / v2 Demo</a>
<a href="${V1_DOCS_URL}">1.x 文档 / 1.x Docs</a>
</div>
`;

const ROBOTS_META = '<meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />';
const ROBOTS_PATTERN = /<meta\b[^>]*\bname\s*=\s*(?:"robots"|'robots'|robots(?=[\s/>]))[^>]*>/i;

function applyRobotsMeta(html) {
  const headOpen = /<head\b[^>]*>/i.exec(html);
  const headCloseRe = /<\/head>/gi;
  let headClose = null;
  while ((headClose = headCloseRe.exec(html)) !== null) {
    if (!headOpen || headClose.index > headOpen.index) break;
  }
  if (!headOpen || !headClose) {
    console.error('Error: <head>/</head> not found in input HTML');
    process.exit(1);
  }

  const headStart = headOpen.index + headOpen[0].length;
  const headContent = html.slice(headStart, headClose.index);
  const existing = ROBOTS_PATTERN.exec(headContent);
  if (existing) {
    const tag = existing[0];
    const absIndex = headStart + existing.index;
    if (tag.includes('content="noindex, nofollow, noarchive, nosnippet"')) return html;
    const replaced = tag.replace(/content\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i, 'content="noindex, nofollow, noarchive, nosnippet"');
    if (replaced === tag) return `${html.slice(0, absIndex)}${ROBOTS_META}${html.slice(absIndex + tag.length)}`;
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

const branded = brandDemo(fs.readFileSync(inputPath, 'utf8'), 1);
const raw = Buffer.from(applyRobotsMeta(branded), 'utf8');
const marker = Buffer.from('id="cpamp-v1-demo-badge"', 'utf8');
if (raw.includes(marker)) {
  console.error('Error: input HTML already contains #cpamp-v1-demo-badge');
  process.exit(1);
}

const closeBody = Buffer.from('</body>', 'utf8');
const insertOffset = raw.lastIndexOf(closeBody);
if (insertOffset === -1) {
  console.error('Error: closing </body> tag not found in input HTML');
  process.exit(1);
}

const injected = Buffer.concat([
  raw.subarray(0, insertOffset),
  Buffer.from(BADGE_SNIPPET, 'utf8'),
  raw.subarray(insertOffset),
]);

if (!injected.includes(Buffer.from('content="noindex, nofollow, noarchive, nosnippet"', 'utf8'))) {
  console.error('Error: output HTML is missing robots noindex, nofollow, noarchive, nosnippet meta tag');
  process.exit(1);
}

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, injected);
