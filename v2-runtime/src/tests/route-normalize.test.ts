import { describe, expect, it } from 'vitest';
import { SESSION_REDIRECT_KEY } from '../auth-seed';
import {
  REDIRECT_QUERY_PARAM,
  normalizeControlRoute,
  resolveInitialControlRoute,
} from '../route-normalize';

function createMemoryStorage(initial?: Record<string, string>) {
  const map = new Map<string, string>(Object.entries(initial ?? {}));
  return {
    map,
    getItem(key: string) {
      return map.get(key) ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
  };
}

describe('v2 demo route normalization', () => {
  it.each([
    ['/', '/v2/'],
    ['/?range=7d#top', '/v2/?range=7d#top'],
    ['/index.html', '/v2/'],
    ['/index.html?tab=overview#kpi', '/v2/?tab=overview#kpi'],
    ['/monitoring', '/v2/monitoring'],
    ['/monitoring?range=24h#events', '/v2/monitoring?range=24h#events'],
    ['/usage-analytics', '/v2/usage-analytics'],
    ['/accounts', '/v2/accounts'],
    ['/oauth', '/v2/oauth'],
    ['/plugins', '/v2/plugins'],
    ['/api-keys', '/v2/api-keys'],
    ['/gateway', '/v2/gateway'],
    ['/system/updates', '/v2/system/updates'],
    ['/v2', '/v2/'],
    ['/v2/', '/v2/'],
    ['/v2/?lang=en#hero', '/v2/?lang=en#hero'],
    ['/v2/index.html', '/v2/'],
    ['/v2/index.html?tab=1#a', '/v2/?tab=1#a'],
    ['/v2/monitoring', '/v2/monitoring'],
    ['/v2/accounts?tab=1', '/v2/accounts?tab=1'],
    ['/v2/accounts?tab=1#quota', '/v2/accounts?tab=1#quota'],
    ['/v2foo', '/v2/v2foo'],
    ['//example.invalid/monitoring', '/v2/'],
    ['/\\example.invalid/monitoring', '/v2/'],
    ['https://example.invalid/monitoring', '/v2/'],
    ['', '/v2/'],
  ])('normalizes %j to %j', (input, expected) => {
    expect(normalizeControlRoute(input)).toBe(expected);
  });

  it.each([
    ['/a/..//evil.com', '/'],
    ['/a/../\\evil.com', '/'],
    ['/a/..///evil.com?next=1#top', '/'],
    ['/monitoring', '/monitoring'],
    ['/monitoring?range=7d#top', '/monitoring?range=7d#top'],
  ])('safely normalizes %j with empty basePath to %j', (input, expected) => {
    expect(normalizeControlRoute(input, '')).toBe(expected);
  });

  it.each([
    ['/a/..//evil.com', '/v2/'],
    ['/a/../\\evil.com', '/v2/'],
  ])('rejects normalized protocol-relative route %j under /v2', (input, expected) => {
    expect(normalizeControlRoute(input)).toBe(expected);
  });

  it('consumes sessionStorage redirect and normalizes it onto /v2', () => {
    const storage = createMemoryStorage({
      [SESSION_REDIRECT_KEY]: '/monitoring?window=7d#errors',
    });

    const resolved = resolveInitialControlRoute({
      location: { pathname: '/', search: '', hash: '' },
      storage,
      redirectKey: SESSION_REDIRECT_KEY,
    });

    expect(resolved).toBe('/v2/monitoring?window=7d#errors');
    expect(storage.map.has(SESSION_REDIRECT_KEY)).toBe(false);
  });

  it('preserves already-normalized /v2 deep links from sessionStorage', () => {
    const storage = createMemoryStorage({
      [SESSION_REDIRECT_KEY]: '/v2/accounts?tab=1#billing',
    });

    const resolved = resolveInitialControlRoute({
      location: { pathname: '/', search: '', hash: '' },
      storage,
      redirectKey: SESSION_REDIRECT_KEY,
    });

    expect(resolved).toBe('/v2/accounts?tab=1#billing');
    expect(storage.map.has(SESSION_REDIRECT_KEY)).toBe(false);
  });

  it('falls back to the redirect query param when sessionStorage is unavailable', () => {
    const throwingStorage = {
      getItem() {
        throw new Error('SecurityError');
      },
      removeItem() {
        throw new Error('SecurityError');
      },
    };
    const target = '/accounts?tab=2&sort=quota#summary';
    const resolved = resolveInitialControlRoute({
      location: {
        pathname: '/',
        search: `?${REDIRECT_QUERY_PARAM}=${encodeURIComponent(target)}`,
        hash: '',
      },
      storage: throwingStorage,
      redirectKey: SESSION_REDIRECT_KEY,
    });

    expect(resolved).toBe('/v2/accounts?tab=2&sort=quota#summary');
  });

  it('strips unsafe redirect query params and preserves remaining query/hash', () => {
    const resolved = resolveInitialControlRoute({
      location: {
        pathname: '/',
        search: `?${REDIRECT_QUERY_PARAM}=${encodeURIComponent('//evil.invalid/x')}&demo_debug=1`,
        hash: '#main',
      },
      storage: createMemoryStorage(),
      redirectKey: SESSION_REDIRECT_KEY,
    });

    expect(resolved).toBe('/v2/?demo_debug=1#main');
  });

  it('normalizes direct root and subpath locations when no redirect is present', () => {
    const storage = createMemoryStorage();
    expect(
      resolveInitialControlRoute({
        location: { pathname: '/', search: '?lang=en', hash: '#top' },
        storage,
        redirectKey: SESSION_REDIRECT_KEY,
      })
    ).toBe('/v2/?lang=en#top');

    expect(
      resolveInitialControlRoute({
        location: { pathname: '/plugins', search: '?tab=store', hash: '#installed' },
        storage,
        redirectKey: SESSION_REDIRECT_KEY,
      })
    ).toBe('/v2/plugins?tab=store#installed');
  });
});
