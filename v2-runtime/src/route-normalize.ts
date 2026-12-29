import { DEMO_CONTROL_BASE_PATH } from './shared/types';

export const REDIRECT_QUERY_PARAM = '__cpamp_v2_redirect';

const DUMMY_ORIGIN = 'https://demo.invalid';

function isSafeRelativeRoute(raw: string): boolean {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) {
    return false;
  }
  return !/[\u0000-\u001f\u007f]/.test(raw);
}

/**
 * Maps a root-relative demo URL onto the unmodified product console's
 * canonical control prefix (default: '/v2'), preserving query string and hash.
 */
export function normalizeControlRoute(
  raw: string,
  basePath: string = DEMO_CONTROL_BASE_PATH
): string {
  const base = basePath.replace(/\/+$/, '');
  const rootTarget = `${base}/`;
  if (!isSafeRelativeRoute(raw)) {
    return rootTarget;
  }

  let parsed: URL;
  try {
    parsed = new URL(raw, DUMMY_ORIGIN);
  } catch {
    return rootTarget;
  }
  if (parsed.origin !== DUMMY_ORIGIN) {
    return rootTarget;
  }

  if (!isSafeRelativeRoute(parsed.pathname)) {
    return rootTarget;
  }
  const pathname = parsed.pathname.replace(/^\/+/, '/');
  const { search, hash } = parsed;
  if (pathname === '/' || pathname === '/index.html') {
    return `${rootTarget}${search}${hash}`;
  }
  if (base && (pathname === base || pathname === `${base}/` || pathname === `${base}/index.html`)) {
    return `${rootTarget}${search}${hash}`;
  }
  if (!base || pathname.startsWith(`${base}/`)) {
    return `${pathname}${search}${hash}`;
  }
  return `${base}${pathname}${search}${hash}`;
}

export interface InitialRouteResolutionInput {
  location: Pick<Location, 'pathname' | 'search' | 'hash'>;
  storage?: Pick<Storage, 'getItem' | 'removeItem'> | null;
  redirectKey: string;
  redirectParam?: string;
  basePath?: string;
}

/**
 * Resolves the initial SPA route before mounting the product entry module.
 * Precedence: sessionStorage redirect (from 404.html or /v2/) -> query
 * fallback (when sessionStorage is unavailable) -> current location.
 */
export function resolveInitialControlRoute({
  location,
  storage,
  redirectKey,
  redirectParam = REDIRECT_QUERY_PARAM,
  basePath = DEMO_CONTROL_BASE_PATH,
}: InitialRouteResolutionInput): string {
  if (storage) {
    try {
      const saved = storage.getItem(redirectKey);
      if (saved) {
        storage.removeItem(redirectKey);
        if (isSafeRelativeRoute(saved)) {
          return normalizeControlRoute(saved, basePath);
        }
      }
    } catch {
      // Ignore storage access errors and fall back to URL state.
    }
  }

  const params = new URLSearchParams(location.search || '');
  if (params.has(redirectParam)) {
    const fallback = params.get(redirectParam) ?? '';
    if (isSafeRelativeRoute(fallback)) {
      return normalizeControlRoute(fallback, basePath);
    }
    params.delete(redirectParam);
    const cleanedSearch = params.toString();
    const current = `${location.pathname || '/'}${cleanedSearch ? `?${cleanedSearch}` : ''}${location.hash || ''}`;
    return normalizeControlRoute(current, basePath);
  }

  const current = `${location.pathname || '/'}${location.search || ''}${location.hash || ''}`;
  return normalizeControlRoute(current, basePath);
}
