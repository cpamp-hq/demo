import { setupWorker } from 'msw/browser';
import {
  SESSION_REDIRECT_KEY,
  seedDemoAuthSession,
  seedInitialDemoAuthIfNeeded,
} from './auth-seed';
import { mountDemoBadge } from './demo-badge';
import { createAllDemoHandlers, resetAllDemoState } from './handlers';
import { resolveInitialControlRoute } from './route-normalize';
import { DEMO_CONTROL_BASE_PATH, DEMO_PRODUCT_VERSION, DEMO_RUNTIME_ORIGIN_PATH } from './shared/types';

interface DemoManifest {
  entry: string;
  ref?: string;
  commit?: string;
  builtAt?: string;
}

interface UnhandledDemoRequest {
  method: string;
  url: string;
  at: string;
}

interface DemoRuntimeBridge {
  readonly version: string;
  readonly ref: string;
  readonly commit: string;
  readonly unhandled: UnhandledDemoRequest[];
  reset(): void;
  reenter(): void;
}

declare global {
  interface Window {
    __CPAMP_DEMO__?: DemoRuntimeBridge;
    __CPAMP_DEMO_UNHANDLED__?: UnhandledDemoRequest[];
  }
}

// The static v2 site is served from the origin root, so the Service Worker
// controls the whole origin (scope '/'). The product console keeps its
// canonical '/v2' control base for routing authority, so API traffic lives
// under '/v2/api/v2/*' while the SPA shell and assets are served from '/'.
const SW_URL = `${DEMO_RUNTIME_ORIGIN_PATH}/mockServiceWorker.js`;
const SW_SCOPE = `${DEMO_RUNTIME_ORIGIN_PATH}/`;

function readDemoManifest(): DemoManifest {
  const el = document.getElementById('cpamp-demo-manifest');
  if (!el || !el.textContent) {
    throw new Error('Missing #cpamp-demo-manifest script element');
  }
  const parsed = JSON.parse(el.textContent) as Partial<DemoManifest>;
  if (!parsed || typeof parsed.entry !== 'string' || !parsed.entry.startsWith('/assets/')) {
    throw new Error(`Invalid demo manifest entry: ${String(parsed?.entry)}`);
  }
  return {
    entry: parsed.entry,
    ref: typeof parsed.ref === 'string' ? parsed.ref : '',
    commit: typeof parsed.commit === 'string' ? parsed.commit : '',
    builtAt: typeof parsed.builtAt === 'string' ? parsed.builtAt : '',
  };
}

function restoreDeepLinkFrom404(): void {
  let storage: Storage | null = null;
  try {
    storage = window.sessionStorage;
  } catch {
    storage = null;
  }
  const current = `${window.location.pathname || '/'}${window.location.search || ''}${window.location.hash || ''}`;
  const normalized = resolveInitialControlRoute({
    location: window.location,
    storage,
    redirectKey: SESSION_REDIRECT_KEY,
    basePath: DEMO_CONTROL_BASE_PATH,
  });
  if (normalized !== current) {
    window.history.replaceState(null, '', normalized);
  }
}

function renderFallbackScreen(titleZh: string, titleEn: string, bodyZh: string, bodyEn: string): void {
  const root = document.getElementById('root') ?? document.body;

  const main = document.createElement('main');
  main.style.cssText =
    "min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#0f172a;color:#e2e8f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC',sans-serif;";

  const section = document.createElement('section');
  section.style.cssText =
    'max-width:540px;width:100%;padding:28px;border-radius:16px;background:#1e293b;border:1px solid rgba(148,163,184,0.28);box-shadow:0 20px 50px rgba(0,0,0,0.35);';

  const badge = document.createElement('div');
  badge.style.cssText =
    'display:inline-flex;align-items:center;gap:8px;padding:4px 10px;border-radius:999px;background:rgba(56,189,248,0.16);color:#7dd3fc;font-size:12px;font-weight:600;margin-bottom:14px;';
  badge.textContent = 'CPAMP v2 Demo';

  const h1 = document.createElement('h1');
  h1.style.cssText = 'margin:0 0 8px;font-size:20px;line-height:1.35;color:#f8fafc;';
  h1.textContent = titleZh;

  const titleEnEl = document.createElement('p');
  titleEnEl.style.cssText = 'margin:0 0 16px;font-size:13px;line-height:1.5;color:#94a3b8;';
  titleEnEl.textContent = titleEn;

  const bodyZhEl = document.createElement('p');
  bodyZhEl.style.cssText = 'margin:0 0 10px;font-size:14px;line-height:1.65;color:#cbd5e1;';
  bodyZhEl.textContent = bodyZh;

  const bodyEnEl = document.createElement('p');
  bodyEnEl.style.cssText = 'margin:0 0 22px;font-size:13px;line-height:1.6;color:#94a3b8;';
  bodyEnEl.textContent = bodyEn;

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;';

  const v1Link = document.createElement('a');
  v1Link.href = '/v1/';
  v1Link.style.cssText =
    'display:inline-flex;align-items:center;padding:9px 14px;border-radius:10px;background:#38bdf8;color:#082f49;font-weight:600;font-size:13px;text-decoration:none;';
  v1Link.textContent = '1.x 演示 / 1.x Demo';

  const docsLink = document.createElement('a');
  docsLink.href = 'https://cpamp-docs.seakee.dev/';
  docsLink.style.cssText =
    'display:inline-flex;align-items:center;padding:9px 14px;border-radius:10px;background:rgba(148,163,184,0.16);color:#f8fafc;font-weight:600;font-size:13px;text-decoration:none;';
  docsLink.textContent = 'v2 文档 / v2 Docs';

  actions.append(v1Link, docsLink);
  section.append(badge, h1, titleEnEl, bodyZhEl, bodyEnEl, actions);
  main.append(section);
  root.replaceChildren(main);
}

async function waitForServiceWorkerController(timeoutMs = 4000): Promise<boolean> {
  if (navigator.serviceWorker.controller) {
    return true;
  }
  return new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (value: boolean) => {
      if (settled) return;
      settled = true;
      navigator.serviceWorker.removeEventListener('controllerchange', onChange);
      window.clearTimeout(timer);
      resolve(value);
    };
    const onChange = () => finish(true);
    navigator.serviceWorker.addEventListener('controllerchange', onChange);
    const timer = window.setTimeout(() => finish(Boolean(navigator.serviceWorker.controller)), timeoutMs);
  });
}

async function bootDemo(): Promise<void> {
  restoreDeepLinkFrom404();

  if (!('serviceWorker' in navigator)) {
    renderFallbackScreen(
      '当前浏览器环境不支持 Service Worker',
      'Service Worker is unavailable in this browser context',
      'v2 在线演示站通过本地 Service Worker 拦截模拟接口以直接运行完整的 Full Web 控制台（零真实后端流量）。请使用支持 Service Worker 的普通标签页打开（例如退出隐私/无痕模式），或先体验 1.x 静态演示站。',
      'The v2 live demo uses a local Service Worker to mock APIs for the unmodified Full Web console with zero real backend calls. Please open this page in a regular browser tab with Service Worker enabled, or try the 1.x static demo.'
    );
    return;
  }

  const manifest = readDemoManifest();
  const unhandled: UnhandledDemoRequest[] = [];
  window.__CPAMP_DEMO_UNHANDLED__ = unhandled;

  const isDebugMode =
    new URLSearchParams(window.location.search).get('demo_debug') === '1' ||
    localStorage.getItem('cpamp_demo_strict') === '1';

  const worker = setupWorker(...createAllDemoHandlers());

  await worker.start({
    serviceWorker: {
      url: SW_URL,
      options: {
        scope: SW_SCOPE,
      },
    },
    quiet: !isDebugMode,
    onUnhandledRequest: (request, print) => {
      const url = new URL(request.url);
      // Allow same-origin static assets & navigation documents to bypass cleanly.
      const isStaticAsset =
        url.origin === window.location.origin &&
        (url.pathname === '/' ||
          url.pathname.startsWith('/assets/') ||
          url.pathname === '/v1' ||
          url.pathname.startsWith('/v1/') ||
          url.pathname.startsWith('/v0/') ||
          url.pathname === '/v2' ||
          url.pathname === '/v2/' ||
          url.pathname === '/v2/index.html' ||
          url.pathname === '/index.html' ||
          url.pathname === '/demo-boot.js' ||
          url.pathname === '/mockServiceWorker.js' ||
          url.pathname === '/favicon.ico' ||
          url.pathname === '/apple-touch-icon.png');
      if (isStaticAsset) {
        return;
      }
      unhandled.push({
        method: request.method,
        url: request.url,
        at: new Date().toISOString(),
      });
      if (isDebugMode) {
        print.warning();
      }
    },
  });

  await waitForServiceWorkerController();

  seedInitialDemoAuthIfNeeded(window.location.origin, window.location.host);

  const resetDemo = () => {
    resetAllDemoState();
    seedDemoAuthSession(window.location.origin, window.location.host);
    window.location.reload();
  };

  const reenterDemo = () => {
    seedDemoAuthSession(window.location.origin, window.location.host);
    window.location.reload();
  };

  window.__CPAMP_DEMO__ = {
    version: DEMO_PRODUCT_VERSION,
    ref: manifest.ref ?? '',
    commit: manifest.commit ?? '',
    unhandled,
    reset: resetDemo,
    reenter: reenterDemo,
  };

  mountDemoBadge({
    onReset: resetDemo,
    onReenter: reenterDemo,
  });

  // Product entry filename carries a build-time hash in #cpamp-demo-manifest,
  // so static import cannot be used; dynamic import boots the unmodified Full Web app.
  await import(/* @vite-ignore */ manifest.entry);
}

bootDemo().catch((error) => {
  console.error('[cpamp-v2-demo] boot failed:', error);
  renderFallbackScreen(
    'v2 在线演示初始化失败',
    'Failed to initialize v2 live demo',
    `本地模拟运行环境启动异常：${error instanceof Error ? error.message : String(error)}。请刷新重试，或切换至 1.x 演示站。`,
    `Local demo runtime failed to start: ${error instanceof Error ? error.message : String(error)}. Refresh to retry or open the 1.x demo.`
  );
});
