import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { setupServer } from 'msw/node';
import { createAllDemoHandlers, resetAllDemoState } from '../handlers';
import { DEMO_ADMIN_KEY } from '../shared/types';

const ORIGIN = 'https://cpamp-demo.seakee.dev';
const AUTH_HEADERS = {
  Authorization: `Bearer ${DEMO_ADMIN_KEY}`,
  'Content-Type': 'application/json',
};

const server = setupServer(...createAllDemoHandlers());

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
  resetAllDemoState();
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});

describe('CPAMP v2 demo MSW handlers', () => {
  it('serves /v2/api/v2/probe unauthenticated and requires auth on /operation', async () => {
    const probe = await fetch(`${ORIGIN}/v2/api/v2/probe`);
    expect(probe.status).toBe(204);

    const unauth = await fetch(`${ORIGIN}/v2/api/v2/operation`);
    expect(unauth.status).toBe(401);

    const authed = await fetch(`${ORIGIN}/v2/api/v2/operation`, { headers: AUTH_HEADERS });
    expect(authed.status).toBe(200);
    const op = (await authed.json()) as Record<string, unknown>;
    expect(op.productComplete).toBe(true);
    expect((op.routing as Record<string, unknown>).target).toBe('/v2');
  });

  it('supports stateful v2 client API key create, rename, and reset', async () => {
    const initialRes = await fetch(`${ORIGIN}/v2/api/v2/api-keys`, { headers: AUTH_HEADERS });
    expect(initialRes.status).toBe(200);
    const initialBody = (await initialRes.json()) as { keys: Array<{ id: string; name: string; nameRevision: number }> };
    expect(initialBody.keys.length).toBe(5);

    const createRes = await fetch(`${ORIGIN}/v2/api/v2/api-keys`, {
      method: 'POST',
      headers: AUTH_HEADERS,
      body: JSON.stringify({
        name: 'Vitest Temp Key',
        requestId: '0123456789abcdef0123456789abcdef',
      }),
    });
    expect(createRes.status).toBe(201);
    const created = (await createRes.json()) as {
      key: { id: string; name: string; nameRevision: number };
      createdSecret: string;
    };
    expect(created.key.name).toBe('Vitest Temp Key');
    expect(typeof created.createdSecret).toBe('string');
    expect(created.createdSecret.length).toBeGreaterThan(20);

    const renameRes = await fetch(`${ORIGIN}/v2/api/v2/api-keys/${created.key.id}`, {
      method: 'PUT',
      headers: AUTH_HEADERS,
      body: JSON.stringify({
        name: 'Renamed Key',
        expectedNameRevision: created.key.nameRevision,
      }),
    });
    expect(renameRes.status).toBe(200);

    const afterCreate = await fetch(`${ORIGIN}/v2/api/v2/api-keys`, { headers: AUTH_HEADERS });
    const afterBody = (await afterCreate.json()) as { keys: Array<{ id: string; name: string }> };
    expect(afterBody.keys.length).toBe(6);
    expect(afterBody.keys.find((k) => k.id === created.key.id)?.name).toBe('Renamed Key');

    resetAllDemoState();
    const resetRes = await fetch(`${ORIGIN}/v2/api/v2/api-keys`, { headers: AUTH_HEADERS });
    const resetBody = (await resetRes.json()) as { keys: Array<{ id: string }> };
    expect(resetBody.keys.length).toBe(5);
  });

  it('serves gateway configuration and increments generation on YAML source save', async () => {
    const viewRes = await fetch(`${ORIGIN}/v2/api/v2/gateway/config`, { headers: AUTH_HEADERS });
    expect(viewRes.status).toBe(200);
    const view = (await viewRes.json()) as {
      capability: { mode: string; writable: boolean };
      generation: string;
      groups: unknown[];
      fields: unknown[];
    };
    expect(view.capability.mode).toBe('managed');
    expect(view.capability.writable).toBe(true);
    expect(view.groups.length).toBeGreaterThan(10);

    const srcRes = await fetch(`${ORIGIN}/v2/api/v2/gateway/config/source`, {
      headers: AUTH_HEADERS,
    });
    expect(srcRes.status).toBe(200);
    const src = (await srcRes.json()) as { generation: string; baseline: string; yaml: string };
    expect(src.yaml).toContain('# Managed by CPAMP v2 (Demo Synthetic Authority)');

    const saveRes = await fetch(`${ORIGIN}/v2/api/v2/gateway/config/source`, {
      method: 'PUT',
      headers: AUTH_HEADERS,
      body: JSON.stringify({
        generation: src.generation,
        baseline: src.baseline,
        requestId: 'req-source-save-1',
        yaml: `${src.yaml}\n# demo comment\n`,
      }),
    });
    expect(saveRes.status).toBe(200);

    const nextSrcRes = await fetch(`${ORIGIN}/v2/api/v2/gateway/config/source`, {
      headers: AUTH_HEADERS,
    });
    const nextSrc = (await nextSrcRes.json()) as { generation: string; yaml: string };
    expect(nextSrc.generation).not.toBe(src.generation);
    expect(nextSrc.yaml).toContain('# demo comment');
  });

  it('serves the migrated update index and v2 release coordinates', async () => {
    const index = await fetch('https://raw.githubusercontent.com/cpamp-hq/cpamp/update-channel/update-index.json');
    expect(index.status).toBe(200);
    const { channels } = await index.json();
    expect(channels.v1.version).toBe('1.14.14');
    expect(channels.stable.release.stage).toBe('stable');
    const { docker, native } = channels.stable.distribution;
    expect(docker.images).toMatchObject([
      { name: 'seakee/cpamp', role: 'slim', tag: '2.0.0' },
      { name: 'seakee/cpamp', role: 'full', tag: '2.0.0-full' },
      { name: 'ghcr.io/cpamp-hq/cpamp', role: 'slim', tag: '2.0.0' },
      { name: 'ghcr.io/cpamp-hq/cpamp', role: 'full', tag: '2.0.0-full' },
    ]);
    expect(native.assets).toEqual(['cpamp-native-v2_2.0.0_linux_amd64.tar.gz']);

    const check = await fetch(`${ORIGIN}/v2/api/v2/cpamp/usage-service/updates/check`, {
      method: 'POST',
      headers: AUTH_HEADERS,
    });
    expect(check.status).toBe(200);
    expect(await check.json()).toMatchObject({
      current_version: '2.0.0',
      state: 'up_to_date',
    });
  });

  it.each(['/health', '/status', '/usage-service/info'])('reports CPAMP as the service at %s', async (path) => {
    const response = await fetch(`${ORIGIN}/v2/api/v2/cpamp${path}`, { headers: AUTH_HEADERS });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ service: 'cpamp' });
  });

  it('serves analytics, monitoring, usage-service, credentials, providers, plugins, and logs', async () => {
    const endpoints = [
      '/v2/api/v2/cpamp/usage-service/info',
      '/v2/api/v2/cpamp/usage-service/config',
      '/v2/api/v2/cpamp/usage-service/updates',
      '/v2/api/v2/cpamp/v0/management/dashboard/summary',
      '/v2/api/v2/cpamp/v0/management/model-prices',
      '/v2/api/v2/cpamp/v0/management/model-prices/runtime-models',
      '/v2/api/v2/cpamp/v8/management/config',
      '/v2/api/v2/cpamp/v8/management/config.yaml',
      '/v2/api/v2/cpamp/v8/management/config/access/api-keys',
      '/v2/api/v2/cpamp/v8/management/config/routing/strategy',
      '/v2/api/v2/cpamp/v8/management/credentials',
      '/v2/api/v2/cpamp/v8/management/config/api-keys',
      '/v2/api/v2/cpamp/v8/management/plugins',
      '/v2/api/v2/cpamp/v8/management/plugins/store',
      '/v2/api/v2/cpamp/v8/management/observability/logs',
      '/v2/api/v2/cpamp/v8/management/server/latest-version',
      '/v2/api/v2/cpamp/v0/management/plugins',
      '/v2/api/v2/cpamp/v0/management/logs',
    ];

    for (const path of endpoints) {
      const res = await fetch(`${ORIGIN}${path}`, { headers: AUTH_HEADERS });
      expect(res.status, `GET ${path} should return 200`).toBe(200);
      if (path.includes('/v8/management/')) {
        expect(res.headers.get('config-version')).toBe('8');
        expect(res.headers.get('x-cpa-version')).toBe('8.1.29');
        expect(res.headers.get('x-cpa-commit')).toBe('359e9f501');
        expect(res.headers.get('x-cpa-build-date')).toBe('2026-12-22T08:00:00Z');
        expect(res.headers.get('x-cpa-support-plugin')).toBe('true');
      }
    }
    const monRes = await fetch(`${ORIGIN}/v2/api/v2/cpamp/v0/management/monitoring/analytics`, {
      method: 'POST',
      headers: AUTH_HEADERS,
      body: JSON.stringify({
        from_ms: Date.now() - 86_400_000,
        to_ms: Date.now(),
        include: { summary: true, timeline: true, events_page: { limit: 20 } },
      }),
    });
    expect(monRes.status).toBe(200);
    const monBody = (await monRes.json()) as { events?: { items?: unknown[] } };
    expect((monBody.events?.items ?? []).length).toBeGreaterThan(0);

    const dashRes = await fetch(`${ORIGIN}/v2/api/v2/cpamp/v0/management/dashboard/summary`, {
      headers: AUTH_HEADERS,
    });
    const dashBody = (await dashRes.json()) as {
      today: { total_calls: number; success_rate: number; average_latency_ms: number };
    };
    expect(dashBody.today.total_calls).toBeGreaterThan(100);
    expect(dashBody.today.success_rate).toBeGreaterThan(0.98);
    expect(dashBody.today.average_latency_ms).toBeLessThan(1200);

    const initialUpdRes = await fetch(`${ORIGIN}/v2/api/v2/cpamp/usage-service/updates`, {
      headers: AUTH_HEADERS,
    });
    const initialUpd = (await initialUpdRes.json()) as { state: string };
    expect(initialUpd.state).toBe('up_to_date');

    const checkUpdRes = await fetch(`${ORIGIN}/v2/api/v2/cpamp/usage-service/updates/check`, {
      method: 'POST',
      headers: AUTH_HEADERS,
    });
    const checkedUpd = (await checkUpdRes.json()) as { state: string; target?: unknown };
    expect(checkedUpd.state).toBe('up_to_date');
    expect(checkedUpd.target).toBeUndefined();
  });

  it('dispatches provider-specific quota payloads on /v0/management/api-call', async () => {
    const claudeRes = await fetch(`${ORIGIN}/v2/api/v2/cpamp/v0/management/api-call`, {
      method: 'POST',
      headers: AUTH_HEADERS,
      body: JSON.stringify({
        authIndex: 'auth_idx_claude_01',
        method: 'GET',
        url: 'https://api.anthropic.com/api/oauth/usage',
      }),
    });
    expect(claudeRes.status).toBe(200);
    const claudeWrap = (await claudeRes.json()) as { status_code: number; body: string };
    expect(claudeWrap.status_code).toBe(200);
    const claudeBody = JSON.parse(claudeWrap.body) as { five_hour?: { utilization?: number } };
    expect(claudeBody.five_hour?.utilization).toBe(42);

    const claudeV8Res = await fetch(`${ORIGIN}/v2/api/v2/cpamp/v8/management/requests/api-call`, {
      method: 'POST',
      headers: AUTH_HEADERS,
      body: JSON.stringify({
        authIndex: 'auth_idx_claude_01',
        method: 'GET',
        url: 'https://api.anthropic.com/api/oauth/usage',
      }),
    });
    expect(claudeV8Res.status).toBe(200);
    expect(claudeV8Res.headers.get('config-version')).toBe('8');

    const agRes = await fetch(`${ORIGIN}/v2/api/v2/cpamp/v0/management/api-call`, {
      method: 'POST',
      headers: AUTH_HEADERS,
      body: JSON.stringify({
        authIndex: 'auth_idx_ag_01',
        method: 'POST',
        url: 'https://daily-cloudcode-pa.googleapis.com/v1internal:retrieveUserQuotaSummary',
      }),
    });
    expect(agRes.status).toBe(200);
    const agWrap = (await agRes.json()) as { status_code: number; body: string };
    const agBody = JSON.parse(agWrap.body) as { models?: Record<string, unknown> };
    expect(Object.keys(agBody.models ?? {}).length).toBeGreaterThan(0);
  });

  it('serves v8 plugin list, acme-cloud manifest v1, quota polling, credentials, and OAuth device flow', async () => {
    const pluginsRes = await fetch(`${ORIGIN}/v2/api/v2/cpamp/v8/management/plugins`, {
      headers: AUTH_HEADERS,
    });
    expect(pluginsRes.status).toBe(200);
    expect(pluginsRes.headers.get('config-version')).toBe('8');
    const pluginsBody = (await pluginsRes.json()) as {
      plugins: Array<Record<string, unknown>>;
    };
    const acme = pluginsBody.plugins.find((p) => p.id === 'acme-cloud');
    expect(acme).toBeDefined();
    expect(acme?.effective_enabled).toBe(true);
    expect(acme?.fused).toBe(false);
    expect(acme?.runtime_generation).toBe(7);
    expect(String(acme?.artifact_sha256)).toMatch(/^[a-f0-9]{64}$/);
    expect(acme?.management_routes).toEqual([
      { method: 'GET', path: '/v0/management/cpamp-ext/acme-cloud/manifest' },
    ]);
    expect(acme?.quota_provider).toBe('acme-cloud');
    expect(Array.isArray(acme?.oauth_provider_entries)).toBe(true);
    expect(Array.isArray(acme?.menus)).toBe(true);

    const manifestRes = await fetch(
      `${ORIGIN}/v2/api/v2/cpamp/v8/management/plugin-routes/acme-cloud/cpamp-ext/acme-cloud/manifest`,
      { headers: AUTH_HEADERS }
    );
    expect(manifestRes.status).toBe(200);
    expect(manifestRes.headers.get('content-type')).toContain('application/json');
    const manifest = (await manifestRes.json()) as {
      schemaVersion: number;
      ui: { nativeKit: boolean; shell: string };
      providers: Record<string, { logo: string; logoDark: string; oauth: { flow: string; region: string } }>;
      drawerTabs: Array<{ id: string; target: string; entry: string }>;
    };
    expect(manifest.schemaVersion).toBe(1);
    expect(manifest.ui).toEqual({ nativeKit: true, shell: 'contained' });
    expect(manifest.providers['acme-cloud'].oauth).toMatchObject({
      flow: 'device',
      region: 'Global',
    });
    expect(manifest.drawerTabs[0]).toMatchObject({
      id: 'credits',
      target: 'account-detail',
      entry: '/v0/resource/plugins/acme-cloud/tabs/credits.html',
    });

    const quotaRes = await fetch(`${ORIGIN}/v2/api/v2/cpamp/v8/management/plugins/acme-cloud/quota`, {
      method: 'POST',
      headers: AUTH_HEADERS,
      body: JSON.stringify({ auth_index: 'auth_idx_acme_01' }),
    });
    expect(quotaRes.status).toBe(200);
    const quotaBody = (await quotaRes.json()) as { groups: Array<{ buckets: unknown[] }> };
    expect(quotaBody.groups[0]?.buckets.length).toBe(2);

    const credsRes = await fetch(`${ORIGIN}/v2/api/v2/cpamp/v8/management/credentials`, {
      headers: AUTH_HEADERS,
    });
    expect(credsRes.status).toBe(200);
    const credsBody = (await credsRes.json()) as { files: Array<{ provider: string; quota_provider?: string }> };
    const acmeCreds = credsBody.files.filter((f) => f.provider === 'acme-cloud');
    expect(acmeCreds.length).toBe(2);
    expect(acmeCreds.every((f) => f.quota_provider === 'acme-cloud')).toBe(true);

    const oauthRes = await fetch(
      `${ORIGIN}/v2/api/v2/cpamp/v8/management/oauth/auth-url?provider=acme-cloud&is_webui=true`,
      { headers: AUTH_HEADERS }
    );
    expect(oauthRes.status).toBe(200);
    const oauthBody = (await oauthRes.json()) as { user_code?: string; verification_uri?: string };
    expect(oauthBody.user_code).toBe('ACME-7K9P');
    expect(oauthBody.verification_uri).toContain('auth.example.invalid/device');

    const toggleRes = await fetch(
      `${ORIGIN}/v2/api/v2/cpamp/v8/management/config/plugins/configs/acme-cloud`,
      {
        method: 'PATCH',
        headers: AUTH_HEADERS,
        body: JSON.stringify({ enabled: false }),
      }
    );
    expect(toggleRes.status).toBe(200);
    const toggleBody = (await toggleRes.json()) as { enabled?: boolean };
    expect(toggleBody.enabled).toBe(false);
  });

  it('serves the CPAMP plugin store catalog and store-source status', async () => {
    const storeRes = await fetch(`${ORIGIN}/v2/api/v2/cpamp/v8/management/plugins/store`, {
      headers: AUTH_HEADERS,
    });
    expect(storeRes.status).toBe(200);
    const store = (await storeRes.json()) as {
      plugins_enabled: boolean;
      source_errors: unknown[];
      sources: Array<{ id: string; is_cpamp?: boolean }>;
      plugins: Array<{
        id: string;
        source_id: string;
        source_url: string;
        is_cpamp?: boolean;
        installed: boolean;
        installed_version: string;
        update_available: boolean;
        cpamp_adaptation?: { tier: string; capabilities: string[] };
      }>;
    };
    expect(store.plugins_enabled).toBe(true);
    expect(store.source_errors).toEqual([]);
    expect(store.sources.some((source) => source.id === 'cpamp' && source.is_cpamp === true)).toBe(
      true
    );
    const officialNative = store.plugins.find((plugin) => plugin.source_id === 'cpamp');
    expect(officialNative?.is_cpamp).toBe(true);
    expect(officialNative?.source_url).toContain('cpamp-hq/plugins-store');
    expect(officialNative?.cpamp_adaptation?.tier).toBe('native');
    expect(officialNative?.cpamp_adaptation?.capabilities.length).toBeGreaterThan(0);
    const quotaGuard = store.plugins.find((plugin) => plugin.id === 'demo-quota-guard');
    expect(quotaGuard?.installed).toBe(true);
    expect(quotaGuard?.installed_version).toBe('1.4.2');
    expect(quotaGuard?.update_available).toBe(true);

    const sourceRes = await fetch(`${ORIGIN}/v2/api/v2/plugins/store-source`, {
      headers: AUTH_HEADERS,
    });
    expect(sourceRes.status).toBe(200);
    expect(await sourceRes.json()).toMatchObject({
      mode: 'managed',
      managed: true,
      editable: true,
      configured: true,
      source_name: 'CPAMP Plugins Store',
    });

    const disableRes = await fetch(`${ORIGIN}/v2/api/v2/plugins/store-source`, {
      method: 'PUT',
      headers: AUTH_HEADERS,
      body: JSON.stringify({ enabled: false }),
    });
    expect(disableRes.status).toBe(200);
    expect(await disableRes.json()).toMatchObject({
      mode: 'managed',
      managed: true,
      editable: true,
      configured: false,
    });
  });
});
