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
    expect(channels.stable.version).toBe('1.14.10');
    const { docker, native } = channels.beta.distribution;
    expect(docker.images).toMatchObject([
      { name: 'seakee/cpamp', role: 'slim', tag: '2.0.0-beta.3' },
      { name: 'seakee/cpamp', role: 'full', tag: '2.0.0-beta.3-full' },
      { name: 'ghcr.io/cpamp-hq/cpamp', role: 'slim', tag: '2.0.0-beta.3' },
      { name: 'ghcr.io/cpamp-hq/cpamp', role: 'full', tag: '2.0.0-beta.3-full' },
    ]);
    expect(native.assets).toEqual(['cpamp-native-v2_2.0.0-beta.3_linux_amd64.tar.gz']);

    const check = await fetch(`${ORIGIN}/v2/api/v2/cpamp/usage-service/updates/check`, {
      method: 'POST',
      headers: AUTH_HEADERS,
    });
    expect(check.status).toBe(200);
    expect((await check.json()).target.distribution).toEqual(channels.beta.distribution);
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
      '/v2/api/v2/cpamp/v8/management/credentials',
      '/v2/api/v2/cpamp/v8/management/config/api-keys',
      '/v2/api/v2/cpamp/v0/management/plugins',
      '/v2/api/v2/cpamp/v0/management/logs',
    ];

    for (const path of endpoints) {
      const res = await fetch(`${ORIGIN}${path}`, { headers: AUTH_HEADERS });
      expect(res.status, `GET ${path} should return 200`).toBe(200);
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
    const checkedUpd = (await checkUpdRes.json()) as { state: string };
    expect(checkedUpd.state).toBe('update_available');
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
});
