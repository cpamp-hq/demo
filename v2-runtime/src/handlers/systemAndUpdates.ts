import { http, type RequestHandler } from 'msw';
import {
  cloneData,
  cpampUrl,
  jsonError,
  jsonOk,
  readJsonBody,
  requireDemoAuth,
  sha256HexSync,
  textOk,
} from '../shared/http';
import { hoursAgoIso, minutesAgoIso, nowMs } from '../shared/time';
import { DEMO_CPA_VERSION, DEMO_PRODUCT_VERSION } from '../shared/types';

export const CPA_MANAGEMENT_HEADERS = {
  'x-cpa-version': DEMO_CPA_VERSION,
  'x-cpa-commit': '359e9f501',
  'x-cpa-build-date': '2026-12-22T08:00:00Z',
  'x-cpa-support-plugin': 'true',
  'config-version': '8',
};

const PINNED_CPA_ARTIFACT_ID = `sha256:${sha256HexSync('cpa-v8.1.29-linux-amd64')}`;
const TARGET_CPA_ARTIFACT_ID = `sha256:${sha256HexSync('cpa-v8.1.30-linux-amd64')}`;
const SLOT_B_SHA256 = sha256HexSync('cpamp-slot-2.0.0-linux-amd64');
const ACME_CLOUD_SHA256 = sha256HexSync('acme-cloud-plugin-v2.1.0-linux-amd64');

interface DemoPluginEntry {
  id: string;
  enabled: boolean;
  fused?: boolean;
  runtime_generation?: number;
  artifact_sha256?: string;
  priority?: number;
  supports_oauth: boolean;
  oauth_provider?: string;
  oauth_providers?: string[];
  credential_provider?: string;
  credential_providers?: string[];
  quota_provider?: string;
  oauth_provider_entries?: Array<{
    identifier: string;
    name: string;
    logo?: string;
    logo_dark?: string;
    credential_provider?: string;
    flow?: string;
    supports_callback?: boolean;
    region?: string;
    description?: string;
  }>;
  management_routes?: Array<{
    method: string;
    path: string;
  }>;
  metadata: {
    name: string;
    version: string;
    author: string;
    github_repository: string;
    logo?: string;
    credential_provider?: string;
    config_fields: Array<{
      name: string;
      type: string;
      enum_values?: string[];
      description: string;
      default?: unknown;
    }>;
  };
  menus: Array<{
    path: string;
    menu: string;
    description: string;
  }>;
  config: Record<string, unknown>;
}

interface SystemDemoState {
  managerConfig: {
    cpaConnection: {
      cpaBaseUrl: string;
      managementKeyConfigured: boolean;
    };
    collector: {
      enabled: boolean;
      collectorMode: string;
      queue: string;
      popSide: string;
      batchSize: number;
      pollIntervalMs: number;
      queryLimit: number;
      tlsSkipVerify: boolean;
    };
    codexInspection: {
      enabled: boolean;
      schedule: {
        mode: string;
        intervalMinutes: number;
        timeZone: string;
      };
      targetTypes: string[];
      workers: number;
      deleteWorkers: number;
      timeout: number;
      retries: number;
      usedPercentThreshold: number;
      sampleSize: number;
      autoActionMode: string;
      autoRecoverEnabled: boolean;
    };
    externalUsageService: {
      enabled: boolean;
      serviceBase: string;
    };
    retention: {
      enabled: boolean;
      retentionDays: number;
      envLocked: boolean;
      enabledEnvLocked: boolean;
      retentionDaysEnvLocked: boolean;
    };
    updatedAtMs: number;
  };
  accountPolicy: {
    source: string;
    updatedAtMs: number;
    codexQuotaCooldown: {
      enabled: boolean;
      configured: boolean;
      source: string;
      locked: boolean;
      envKey: string;
      configFileKey: string;
    };
    authIssueQueue: {
      enabled: boolean;
      configured: boolean;
      source: string;
      locked: boolean;
      envKey: string;
      configFileKey: string;
    };
    authIssueAutoDisable: {
      enabled: boolean;
      configured: boolean;
      source: string;
      locked: boolean;
      envKey: string;
      configFileKey: string;
      dependsOn: string;
    };
  };
  cooldowns: Array<{
    cooldownId: number;
    updatedAtMs: number;
    authFileName: string;
    authIndex: string;
    accountSnapshot: string;
    provider: string;
    owner: string;
    reasonCode: string;
    windowKind: string;
    recoverAtMs: number;
    disabledAtMs: number;
    createdAtMs: number;
    evidence: {
      provider: string;
      kind: string;
      state: string;
      code: string;
      model: string;
      unit: string;
      actual: number;
      limit: number;
      remaining: number;
      window_kind: string;
      observed_at_ms: number;
      recover_at_ms: number;
      source: string;
    };
  }>;
  selfUpdate: {
    channelPreference: 'auto' | 'stable' | 'rc' | 'beta';
    updateCandidateDiscovered: boolean;
    activeSlot: string;
    runningVersion: string;
    stagedSlots: string[];
    rollbackAvailable: boolean;
    rollbackTargetVersion: string;
    lastRolledBackSlot: string;
    prepareOp: {
      id: string;
      target_version: string;
      phase: 'downloading' | 'verifying' | 'staging' | 'succeeded' | 'failed';
      received_bytes: number;
      total_bytes: number;
      error_code: string;
    } | null;
  };
  cpaUpdate: {
    currentVersion: string;
    activeArtifactId: string;
    targetVersion: string;
    preparedVersion: string | null;
    lastOp: {
      request_id: string;
      target_version: string;
      phase: 'prepare' | 'activate';
      runtime_operation_id: string;
      state: 'succeeded' | 'failed';
      stage_phase: string;
      received_bytes: number;
      total_bytes: number;
      created_at: string;
      updated_at: string;
      completed_at: string;
    } | null;
  };
  plugins: DemoPluginEntry[];
  logLines: string[];
  errorLogs: Array<{
    name: string;
    id: string;
    size: number;
    modified: number;
    content: string;
  }>;
}

function createInitialSystemState(): SystemDemoState {
  const now = nowMs();
  return {
    managerConfig: {
      cpaConnection: {
        cpaBaseUrl: 'http://127.0.0.1:8317',
        managementKeyConfigured: true,
      },
      collector: {
        enabled: true,
        collectorMode: 'auto',
        queue: 'usage',
        popSide: 'right',
        batchSize: 100,
        pollIntervalMs: 500,
        queryLimit: 50000,
        tlsSkipVerify: false,
      },
      codexInspection: {
        enabled: true,
        schedule: {
          mode: 'interval',
          intervalMinutes: 30,
          timeZone: 'Asia/Shanghai',
        },
        targetTypes: ['codex'],
        workers: 4,
        deleteWorkers: 2,
        timeout: 20,
        retries: 2,
        usedPercentThreshold: 95,
        sampleSize: 20,
        autoActionMode: 'disable',
        autoRecoverEnabled: true,
      },
      externalUsageService: {
        enabled: false,
        serviceBase: '',
      },
      retention: {
        enabled: true,
        retentionDays: 30,
        envLocked: false,
        enabledEnvLocked: false,
        retentionDaysEnvLocked: false,
      },
      updatedAtMs: now - 3_600_000,
    },
    accountPolicy: {
      source: 'db',
      updatedAtMs: now - 7_200_000,
      codexQuotaCooldown: {
        enabled: true,
        configured: true,
        source: 'db',
        locked: false,
        envKey: 'CPAMP_CODEX_QUOTA_COOLDOWN_ENABLED',
        configFileKey: 'account-processing.codex-quota-cooldown',
      },
      authIssueQueue: {
        enabled: true,
        configured: true,
        source: 'db',
        locked: false,
        envKey: 'CPAMP_AUTH_ISSUE_QUEUE_ENABLED',
        configFileKey: 'account-processing.auth-issue-queue',
      },
      authIssueAutoDisable: {
        enabled: true,
        configured: true,
        source: 'db',
        locked: false,
        envKey: 'CPAMP_AUTH_ISSUE_AUTO_DISABLE_ENABLED',
        configFileKey: 'account-processing.auth-issue-auto-disable',
        dependsOn: 'authIssueQueue',
      },
    },
    cooldowns: [
      {
        cooldownId: 101,
        updatedAtMs: now - 12 * 60_000,
        authFileName: 'openai-gateway-eu.json',
        authIndex: 'auth_idx_codex_02',
        accountSnapshot: 'ops-openai-eu@example.invalid',
        provider: 'codex',
        owner: 'quota-cooldown-worker',
        reasonCode: 'codex_five_hour_exhausted',
        windowKind: 'five_hour',
        recoverAtMs: now + 94 * 60_000,
        disabledAtMs: now - 12 * 60_000,
        createdAtMs: now - 12 * 60_000,
        evidence: {
          provider: 'codex',
          kind: 'quota_window',
          state: 'exhausted',
          code: 'usage_limit_reached',
          model: 'gpt-5.3-codex',
          unit: 'percent',
          actual: 100,
          limit: 100,
          remaining: 0,
          window_kind: 'five_hour',
          observed_at_ms: now - 12 * 60_000,
          recover_at_ms: now + 94 * 60_000,
          source: 'response_header',
        },
      },
    ],
    selfUpdate: {
      channelPreference: 'stable',
      updateCandidateDiscovered: false,
      activeSlot: 'slot-a',
      runningVersion: DEMO_PRODUCT_VERSION,
      stagedSlots: [],
      rollbackAvailable: false,
      rollbackTargetVersion: '',
      lastRolledBackSlot: '',
      prepareOp: null,
    },
    cpaUpdate: {
      currentVersion: DEMO_CPA_VERSION,
      activeArtifactId: PINNED_CPA_ARTIFACT_ID,
      targetVersion: '8.1.30',
      preparedVersion: null,
      lastOp: null,
    },
    plugins: [
      {
        id: 'acme-cloud',
        enabled: true,
        fused: false,
        runtime_generation: 7,
        artifact_sha256: ACME_CLOUD_SHA256,
        priority: 10,
        supports_oauth: true,
        oauth_provider: 'acme-cloud',
        oauth_providers: ['acme-cloud'],
        credential_provider: 'acme-cloud',
        credential_providers: ['acme-cloud'],
        quota_provider: 'acme-cloud',
        oauth_provider_entries: [
          {
            identifier: 'acme-cloud',
            name: 'Acme Cloud',
            logo: '/v0/resource/plugins/acme-cloud/icon.svg',
            logo_dark: '/v0/resource/plugins/acme-cloud/icon-dark.svg',
            credential_provider: 'acme-cloud',
            flow: 'device',
            supports_callback: false,
            region: 'Global',
            description:
              'Synthetic third-party cloud provider extension (OAuth device flow & quota polling demo)',
          },
        ],
        management_routes: [
          {
            method: 'GET',
            path: '/v0/management/cpamp-ext/acme-cloud/manifest',
          },
        ],
        metadata: {
          name: 'Acme Cloud Provider',
          version: '2.1.0',
          author: 'acme-cloud-labs',
          github_repository: 'https://github.com/acme-cloud-labs/cpa-plugin-acme-cloud',
          logo: '/v0/resource/plugins/acme-cloud/icon.svg',
          credential_provider: 'acme-cloud',
          config_fields: [
            {
              name: 'endpoint_region',
              type: 'string',
              enum_values: ['global', 'us-west', 'eu-central'],
              description: 'Synthetic Acme Cloud routing region preference',
              default: 'global',
            },
            {
              name: 'auto_sync_credits',
              type: 'boolean',
              description: 'Automatically sync workspace credit balances during quota checks',
              default: true,
            },
          ],
        },
        menus: [
          {
            path: '/v0/resource/plugins/acme-cloud/tabs/credits.html',
            menu: 'Acme Cloud',
            description: 'Synthetic Acme Cloud workspace credit & rate-limit console',
          },
        ],
        config: {
          endpoint_region: 'global',
          auto_sync_credits: true,
        },
      },
      {
        id: 'demo-quota-guard',
        enabled: true,
        fused: false,
        runtime_generation: 4,
        artifact_sha256: sha256HexSync('demo-quota-guard-v1.4.2-linux-amd64'),
        priority: 20,
        supports_oauth: false,
        metadata: {
          name: 'Quota Guard & Budget Alert',
          version: '1.4.2',
          author: 'router-for-me',
          github_repository: 'https://github.com/router-for-me/cpa-plugin-quota-guard',
          config_fields: [
            {
              name: 'warn_threshold_percent',
              type: 'number',
              description: 'Trigger warning banner when 5h window exceeds percent',
              default: 85,
            },
            {
              name: 'fallback_strategy',
              type: 'string',
              enum_values: ['round-robin', 'least-used', 'priority'],
              description: 'Routing fallback mode when primary credential nears limit',
              default: 'least-used',
            },
            {
              name: 'dry_run',
              type: 'boolean',
              description: 'Observe quota thresholds without mutating credential status',
              default: false,
            },
          ],
        },
        menus: [
          {
            path: '/v0/resource/plugins/demo-quota-guard/dashboard.html',
            menu: 'Quota Guard',
            description: 'Sandboxed quota guard live status view',
          },
        ],
        config: {
          warn_threshold_percent: 85,
          fallback_strategy: 'least-used',
          dry_run: false,
        },
      },
      {
        id: 'demo-prompt-audit',
        enabled: false,
        fused: false,
        runtime_generation: 2,
        artifact_sha256: sha256HexSync('demo-prompt-audit-v0.9.1-linux-amd64'),
        priority: 30,
        supports_oauth: false,
        metadata: {
          name: 'Redacted Header & Latency Inspector',
          version: '0.9.1',
          author: 'router-for-me',
          github_repository: 'https://github.com/router-for-me/cpa-plugin-latency-inspector',
          config_fields: [
            {
              name: 'sample_rate',
              type: 'number',
              description: 'Fraction of requests sampled (0.0 - 1.0)',
              default: 0.25,
            },
          ],
        },
        menus: [],
        config: {
          sample_rate: 0.25,
        },
      },
    ],
    logLines: buildInitialLogLines(now),
    errorLogs: [],
  };
}

function buildInitialLogLines(now: number): string[] {
  const entries = [
    [38, 'INFO', `cpamp-launcher: supervisor active on :18317 (slot=slot-a, version=${DEMO_PRODUCT_VERSION})`],
    [36, 'INFO', `manager-server: embedded CPA runtime healthy (version=${DEMO_CPA_VERSION}, pid=1042)`],
    [35, 'INFO', 'collector: connected to embedded usage queue (mode=auto, poll=500ms)'],
    [32, 'INFO', 'plugin-host: registered third-party extension acme-cloud (gen=7, native_kit=true)'],
    [29, 'INFO', 'gateway: POST /v1/messages model=claude-sonnet-4-5 status=200 latency=1420ms cred=auth_idx_claude_01'],
    [25, 'INFO', 'gateway: POST /v1/responses model=gpt-5.3-codex status=200 latency=1890ms cred=auth_idx_codex_01'],
    [18, 'WARN', 'gateway: POST /v1/responses model=gpt-5.3-codex status=429 code=usage_limit_reached cred=auth_idx_codex_02'],
    [18, 'INFO', 'quota-cooldown: placed openai-gateway-eu.json into 5h window cooldown (recover_in=94m)'],
    [14, 'INFO', 'gateway: rerouted request req_demo_9912a to fallback credential auth_idx_codex_01 -> 200 OK'],
    [7, 'WARN', 'auth-issue-queue: candidate #1001 recorded for kimi-staging-01.json (401 invalid_token, auto-disabled)'],
    [4, 'INFO', 'model-prices: catalog price table verified (14 models, 2 manual overrides)'],
    [2, 'INFO', 'gateway: POST /v1/messages model=claude-opus-4-1 status=200 cache_read=14200 latency=2310ms'],
    [1, 'DEBUG', 'sqlite-checkpoint: PASSIVE wal frames=24 checkpointed=24 duration=2ms'],
  ] as const;

  return entries.map(([minsAgo, level, msg]) => {
    const ts = new Date(now - minsAgo * 60_000).toISOString();
    return `${ts} [${level}] ${msg}`;
  });
}

function buildInitialErrorLogs(now: number) {
  return [
    {
      name: 'error-v1-responses-20261130-01.log',
      id: 'req_err_codex_429',
      modified: Math.floor((now - 18 * 60_000) / 1000),
      content: [
        '=== CPAMP Synthetic Request Error Trace ===',
        `Timestamp: ${minutesAgoIso(18, now)}`,
        'Request-ID: req_err_codex_429',
        'Endpoint: POST /v1/responses',
        'Model: gpt-5.3-codex',
        'Credential: openai-gateway-eu.json (auth_idx_codex_02)',
        'Upstream-Status: 429 Too Many Requests',
        'Response-Headers:',
        '  x-codex-primary-used-percent: 100',
        '  retry-after: 5640',
        'Error-Body:',
        '  {"error":{"code":"usage_limit_reached","message":"Synthetic 5-hour Codex window exhausted; credential moved to cooldown."}}',
      ].join('\n'),
    },
    {
      name: 'error-v1-chat-completions-20261130-02.log',
      id: 'req_err_kimi_401',
      modified: Math.floor((now - 42 * 60_000) / 1000),
      content: [
        '=== CPAMP Synthetic Request Error Trace ===',
        `Timestamp: ${minutesAgoIso(42, now)}`,
        'Request-ID: req_err_kimi_401',
        'Endpoint: POST /v1/chat/completions',
        'Model: kimi-k2-thinking',
        'Credential: kimi-staging-01.json (auth_idx_kimi_01)',
        'Upstream-Status: 401 Unauthorized',
        'Error-Body:',
        '  {"error":{"code":"invalid_authentication","message":"Synthetic OAuth refresh token expired; credential queued in Account Actions."}}',
      ].join('\n'),
    },
    {
      name: 'error-v1-messages-20261130-03.log',
      id: 'req_err_claude_529',
      modified: Math.floor((now - 3 * 3_600_000) / 1000),
      content: [
        '=== CPAMP Synthetic Request Error Trace ===',
        `Timestamp: ${hoursAgoIso(3, now)}`,
        'Request-ID: req_err_claude_529',
        'Endpoint: POST /v1/messages',
        'Model: claude-opus-4-1',
        'Credential: anthropic-prod-us.json (auth_idx_claude_01)',
        'Upstream-Status: 529 Overloaded',
        'Error-Body:',
        '  {"type":"error","error":{"type":"overloaded_error","message":"Synthetic upstream transient overload; automatic retry succeeded on Anthropic Staging EU."}}',
      ].join('\n'),
    },
  ].map((item) => ({
    ...item,
    size: item.content.length,
  }));
}

export const DEMO_PLUGIN_SANDBOX_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Quota Guard Sandbox Demo</title>
  <style>
    :root { color-scheme: light dark; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    body { margin: 0; padding: 20px; background: transparent; color: #0f172a; }
    @media (prefers-color-scheme: dark) { body { color: #e2e8f0; } .card { background: #1e293b !important; border-color: #334155 !important; } }
    .card { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 18px; margin-bottom: 14px; }
    .badge { display: inline-block; padding: 3px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; background: rgba(16,185,129,0.16); color: #10b981; }
    h2 { margin: 8px 0 6px; font-size: 17px; }
    p { margin: 0; font-size: 13px; opacity: 0.82; line-height: 1.55; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
    th, td { text-align: left; padding: 8px 6px; border-bottom: 1px solid rgba(148,163,184,0.22); }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">Opaque-Origin CSP Sandbox Active</span>
    <h2>Quota Guard &amp; Budget Alert (v1.4.2)</h2>
    <p>This plugin UI runs inside CPAMP v2's isolated single-origin iframe sandbox (<code>allow-scripts allow-forms</code>, no same-origin session access).</p>
    <table>
      <thead><tr><th>Credential</th><th>5h Window</th><th>7d Window</th><th>Guard State</th></tr></thead>
      <tbody>
        <tr><td>Anthropic Prod US</td><td>42%</td><td>38%</td><td>Healthy</td></tr>
        <tr><td>OpenAI Gateway US</td><td>61%</td><td>54%</td><td>Healthy</td></tr>
        <tr><td>OpenAI Gateway EU</td><td>100%</td><td>79%</td><td>Cooldown Rerouted</td></tr>
      </tbody>
    </table>
  </div>
</body>
</html>`;

const ACME_CLOUD_EXTENSION_MANIFEST = {
  schemaVersion: 1,
  ui: {
    nativeKit: true,
    shell: 'contained',
  },
  locales: {
    en: {
      name: 'Acme Cloud Provider',
      description:
        'Synthetic third-party cloud provider extension with OAuth device flow, quota polling, and account credits inspector.',
    },
    'zh-CN': {
      name: 'Acme Cloud 扩展',
      description:
        '合成第三方云服务提供商扩展，展示设备授权登录、通用配额查询与账户详情额度抽屉标签页。',
    },
  },
  providers: {
    'acme-cloud': {
      name: 'Acme Cloud',
      locales: {
        en: {
          name: 'Acme Cloud',
          description: 'Synthetic global cloud inference extension',
        },
        'zh-CN': {
          name: 'Acme Cloud',
          description: '合成全局云端推理扩展渠道',
        },
      },
      logo: '/v0/resource/plugins/acme-cloud/icon.svg',
      logoDark: '/v0/resource/plugins/acme-cloud/icon-dark.svg',
      oauth: {
        flow: 'device',
        region: 'Global',
        supportsCallback: false,
        description: {
          en: 'Authorize a synthetic Acme Cloud account via OAuth 2.0 device verification code.',
          'zh-CN': '通过 OAuth 2.0 设备验证码授权合成 Acme Cloud 演示账号。',
        },
      },
    },
  },
  drawerTabs: [
    {
      id: 'credits',
      target: 'account-detail',
      providers: ['acme-cloud'],
      label: {
        en: 'Credits & Limits',
        'zh-CN': '额度明细',
      },
      entry: '/v0/resource/plugins/acme-cloud/tabs/credits.html',
      order: 10,
    },
  ],
} as const;

const CPAMP_STORE_SOURCE_URL =
  'https://raw.githubusercontent.com/cpamp-hq/plugins-store/main/registry.json';
const CPA_OFFICIAL_STORE_SOURCE_URL = 'https://github.com/router-for-me/plugins';
const COMMUNITY_STORE_SOURCE_URL = 'https://plugins.example.invalid/registry.json';

const STORE_CATALOG = [
  {
    store_id: 'cpamp/cpamp-gateway-audit',
    source_id: 'cpamp',
    source_name: 'CPAMP Plugins Store',
    source_url: CPAMP_STORE_SOURCE_URL,
    is_cpamp: true,
    is_cpamp_repository: true,
    id: 'cpamp-gateway-audit',
    name: 'Gateway Audit Trail',
    version: '1.3.0',
    author: 'cpamp-hq',
    description:
      'Adds redacted request-audit export, host-bridge hooks, and an account-detail audit drawer tab.',
    repository: 'https://github.com/cpamp-hq/cpamp-plugin-gateway-audit',
    install_type: 'github-release',
    auth_required: false,
    auth_configured: false,
    logo: '',
    homepage: 'https://cpamp.seakee.dev/',
    license: 'MIT',
    tags: ['audit', 'observability', 'native-ui', 'host-bridge'],
    platforms: [
      { goos: 'linux', goarch: 'amd64' },
      { goos: 'linux', goarch: 'arm64' },
      { goos: 'darwin', goarch: 'arm64' },
    ],
    available_versions: ['1.3.0', '1.2.1'],
    cpamp_adaptation: {
      tier: 'native',
      capabilities: ['native-kit', 'host-bridge-v1', 'drawer-tabs', 'oauth-grid'],
      verified_version: '1.3.0',
      min_cpamp_version: '2.0.0-rc.2',
      min_cpa_version: '8.1.29',
      verified_at: '2026-12-21',
      notes: 'Verified against CPAMP v2 Release Candidate with CPA v8.1.29.',
    },
  },
  {
    store_id: 'cpamp/cpamp-cost-guardrails',
    source_id: 'cpamp',
    source_name: 'CPAMP Plugins Store',
    source_url: CPAMP_STORE_SOURCE_URL,
    is_cpamp: true,
    is_cpamp_repository: true,
    id: 'cpamp-cost-guardrails',
    name: 'Cost Guardrails',
    version: '0.8.2',
    author: 'cpamp-hq',
    description:
      'Applies per-workspace token and spend thresholds with proactive routing fallbacks and alert hooks.',
    repository: 'https://github.com/cpamp-hq/cpamp-plugin-cost-guardrails',
    install_type: 'github-release',
    auth_required: false,
    auth_configured: false,
    logo: '',
    homepage: 'https://cpamp.seakee.dev/',
    license: 'MIT',
    tags: ['cost', 'budget', 'routing'],
    platforms: [
      { goos: 'linux', goarch: 'amd64' },
      { goos: 'linux', goarch: 'arm64' },
    ],
    available_versions: ['0.8.2', '0.8.0'],
    cpamp_adaptation: {
      tier: 'compatible',
      capabilities: ['drawer-tabs'],
      verified_version: '0.8.2',
      min_cpamp_version: '2.0.0-rc.1',
      min_cpa_version: '8.1.29',
      verified_at: '2026-12-18',
    },
  },
  {
    store_id: 'cpamp/cpamp-retention-planner',
    source_id: 'cpamp',
    source_name: 'CPAMP Plugins Store',
    source_url: CPAMP_STORE_SOURCE_URL,
    is_cpamp: true,
    is_cpamp_repository: false,
    id: 'cpamp-retention-planner',
    name: 'Retention Planner',
    version: '0.6.1',
    author: 'ops-community',
    description:
      'Schedules SQLite archive and compaction windows with workspace-level retention previews.',
    repository: 'https://github.com/ops-community/cpamp-plugin-retention-planner',
    install_type: 'github-release',
    auth_required: false,
    auth_configured: false,
    logo: '',
    homepage: 'https://github.com/ops-community/cpamp-plugin-retention-planner',
    license: 'Apache-2.0',
    tags: ['retention', 'archive', 'sqlite'],
    platforms: [
      { goos: 'linux', goarch: 'amd64' },
      { goos: 'linux', goarch: 'arm64' },
    ],
    available_versions: ['0.6.1', '0.5.4'],
    cpamp_adaptation: {
      tier: 'compatible',
      capabilities: [],
      verified_version: '0.6.1',
      min_cpamp_version: '2.0.0-rc.1',
      min_cpa_version: '8.1.29',
      verified_at: '2026-12-17',
    },
  },
  {
    store_id: 'official/demo-quota-guard',
    source_id: 'official',
    source_name: 'official',
    source_url: CPA_OFFICIAL_STORE_SOURCE_URL,
    is_cpamp: false,
    is_cpamp_repository: false,
    id: 'demo-quota-guard',
    name: 'Quota Guard & Budget Alert',
    version: '1.4.3',
    author: 'router-for-me',
    description: 'Proactively reroutes traffic when 5h/7d credential windows cross warning thresholds.',
    repository: 'https://github.com/router-for-me/cpa-plugin-quota-guard',
    install_type: 'github-release',
    auth_required: false,
    auth_configured: false,
    logo: '',
    homepage: 'https://github.com/router-for-me/cpa-plugin-quota-guard',
    license: 'MIT',
    tags: ['quota', 'budget', 'routing'],
    platforms: [
      { goos: 'linux', goarch: 'amd64' },
      { goos: 'linux', goarch: 'arm64' },
    ],
    available_versions: ['1.4.3', '1.4.2', '1.4.0'],
  },
  {
    store_id: 'official/demo-prompt-audit',
    source_id: 'official',
    source_name: 'official',
    source_url: CPA_OFFICIAL_STORE_SOURCE_URL,
    is_cpamp: false,
    is_cpamp_repository: false,
    id: 'demo-prompt-audit',
    name: 'Redacted Header & Latency Inspector',
    version: '0.9.1',
    author: 'router-for-me',
    description: 'Captures privacy-safe upstream TTFT and cache-hit diagnostics per provider family.',
    repository: 'https://github.com/router-for-me/cpa-plugin-latency-inspector',
    install_type: 'github-release',
    auth_required: false,
    auth_configured: false,
    logo: '',
    homepage: 'https://github.com/router-for-me/cpa-plugin-latency-inspector',
    license: 'MIT',
    tags: ['latency', 'diagnostics', 'cache'],
    platforms: [
      { goos: 'linux', goarch: 'amd64' },
      { goos: 'linux', goarch: 'arm64' },
    ],
    available_versions: ['0.9.1'],
  },
  {
    store_id: 'official/demo-semantic-router',
    source_id: 'official',
    source_name: 'official',
    source_url: CPA_OFFICIAL_STORE_SOURCE_URL,
    is_cpamp: false,
    is_cpamp_repository: false,
    id: 'demo-semantic-router',
    name: 'Complexity-Aware Model Router',
    version: '1.1.0',
    author: 'router-for-me',
    description: 'Routes lightweight classification turns to Flash/Haiku while preserving flagship reasoning models.',
    repository: 'https://github.com/router-for-me/cpa-plugin-semantic-router',
    install_type: 'github-release',
    auth_required: false,
    auth_configured: false,
    logo: '',
    homepage: 'https://github.com/router-for-me/cpa-plugin-semantic-router',
    license: 'MIT',
    tags: ['routing', 'classification', 'models'],
    platforms: [
      { goos: 'linux', goarch: 'amd64' },
      { goos: 'linux', goarch: 'arm64' },
    ],
    available_versions: ['1.1.0', '1.0.3'],
  },
  {
    store_id: 'community/acme-cloud',
    source_id: 'community',
    source_name: 'community-registry',
    source_url: COMMUNITY_STORE_SOURCE_URL,
    is_cpamp: false,
    is_cpamp_repository: false,
    id: 'acme-cloud',
    name: 'Acme Cloud Provider',
    version: '2.1.0',
    author: 'acme-cloud-labs',
    description:
      'Synthetic third-party cloud provider plugin demonstrating manifest v1 OAuth device flow, quota polling, and account drawer tabs.',
    repository: 'https://github.com/acme-cloud-labs/cpa-plugin-acme-cloud',
    install_type: 'github-release',
    auth_required: false,
    auth_configured: false,
    logo: '/v0/resource/plugins/acme-cloud/icon.svg',
    homepage: 'https://acme-cloud.example.invalid/',
    license: 'Apache-2.0',
    tags: ['provider', 'oauth', 'quota', 'drawer-tab'],
    platforms: [
      { goos: 'linux', goarch: 'amd64' },
      { goos: 'linux', goarch: 'arm64' },
    ],
    available_versions: ['2.1.0', '2.0.4'],
  },
  {
    store_id: 'community/community-webhook-relay',
    source_id: 'community',
    source_name: 'community-registry',
    source_url: COMMUNITY_STORE_SOURCE_URL,
    is_cpamp: false,
    is_cpamp_repository: false,
    id: 'community-webhook-relay',
    name: 'Ops Webhook Notifier (Community)',
    version: '0.4.0',
    author: 'acme-ops-labs',
    description:
      'Sends synthetic alert payloads on credential exhaustion (demonstrates third-party install confirmation gate).',
    repository: 'https://github.com/acme-ops-labs/cpa-plugin-webhook-relay',
    install_type: 'github-release',
    auth_required: false,
    auth_configured: false,
    logo: '',
    homepage: 'https://github.com/acme-ops-labs/cpa-plugin-webhook-relay',
    license: 'MIT',
    tags: ['webhook', 'alerts', 'community'],
    platforms: [{ goos: 'linux', goarch: 'amd64' }],
    available_versions: ['0.4.0'],
  },
];

let state: SystemDemoState = createInitialSystemState();

export function resetSystemAndUpdatesState(): void {
  state = createInitialSystemState();
}

function buildTargetReleaseInfo(version = '2.0.0') {
  return {
    schema_version: 2 as const,
    release: {
      version,
      stage: 'ga',
      source_commit: '359e9f501',
    },
    content: {
      summary: {
        'zh-CN': 'v2.0.0 GA 合成演示版本：强化插件清单安全边界与 v8 配置热重载。',
        en: 'Synthetic v2.0.0 GA demo release: hardened plugin manifest boundaries and v8 hot reload.',
      },
      notes: {
        'zh-CN': '- 增强插件账户详情抽屉原生样式桥接\n- 优化 ConfigV8 增量同步与回滚提示',
        en: '- Enhanced native kit bridge for plugin account detail drawer tabs\n- Improved ConfigV8 incremental sync and rollback diagnostics',
      },
    },
    update: {
      breaking: false,
      migration_required: false,
      minimum_direct_upgrade_version: '2.0.0-rc.1',
      upgrade_guide_url: 'https://cpamp-docs.seakee.dev/',
    },
    distribution: {
      docker: {
        version_tag: version,
        images: ['seakee/cpamp', 'ghcr.io/cpamp-hq/cpamp'].flatMap((name) => [
          {
            role: 'slim' as const,
            name,
            tag: version,
            digest: `sha256:${sha256HexSync(version)}`,
            platforms: ['linux/amd64'],
          },
          {
            role: 'full' as const,
            name,
            tag: `${version}-full`,
            digest: `sha256:${sha256HexSync(`${version}-full`)}`,
            platforms: ['linux/amd64'],
          },
        ]),
      },
      native: {
        assets: [`cpamp-native-v2_${version}_linux_amd64.tar.gz`],
      },
      slot: {
        assets: [
          {
            name: `cpamp-slot_${version}_linux_amd64.tar.gz`,
            platform: 'linux/amd64',
            sha256: SLOT_B_SHA256,
            size: 28_450_816,
            min_base_epoch: 1,
            schema_generation: 1,
          },
        ],
      },
    },
    compatibility: {
      minimum_cpa_version: DEMO_CPA_VERSION,
    },
    supported_modes: ['new_managed', 'adopt_existing', 'connect_external'],
  };
}

function buildManagerUpdateStatus() {
  const su = state.selfUpdate;
  const targetVer = '2.0.0';
  const hasUpdate =
    su.updateCandidateDiscovered &&
    su.runningVersion !== targetVer &&
    su.channelPreference !== 'stable';
  const upToDate = su.runningVersion === targetVer;
  return {
    current_version: su.runningVersion,
    source_commit: '359e9f501',
    deployment_variant: 'docker-full' as const,
    base_image_version: DEMO_PRODUCT_VERSION,
    active_slot: su.activeSlot,
    channel_preference: su.channelPreference,
    channel: su.channelPreference === 'auto' ? 'stable' : su.channelPreference,
    automatic: false,
    state: hasUpdate
      ? ('update_available' as const)
      : upToDate
        ? ('up_to_date' as const)
        : su.channelPreference === 'stable'
          ? ('ahead_of_channel' as const)
          : ('up_to_date' as const),
    stale: false,
    last_success_at: minutesAgoIso(3),
    ...(hasUpdate ? { target: buildTargetReleaseInfo(targetVer), upgrade_action: 'direct' as const } : {}),
    self_update: {
      supported: true,
      state: 'committed',
      active_slot: su.activeSlot,
      base_version: DEMO_PRODUCT_VERSION,
      base_epoch: 1,
      running_version: su.runningVersion,
      rollback_available: su.rollbackAvailable,
      rollback_target_version: su.rollbackTargetVersion,
      rollback_same_schema: true,
      rollback_blocked_reason: su.rollbackAvailable ? '' : 'no_previous_slot',
      staged_slots: [...su.stagedSlots],
      prepare_operation: su.prepareOp ? cloneData(su.prepareOp) : null,
      last_failure_code: '',
      last_rolled_back_slot: su.lastRolledBackSlot,
      cdn_presets: ['https://ghfast.top/', 'https://gh-proxy.com/'],
    },
  };
}

function buildCpaUpdateStatus() {
  const cu = state.cpaUpdate;
  const isUpdated = cu.currentVersion === cu.targetVersion;
  return {
    mode: 'embedded' as const,
    state: isUpdated ? ('up_to_date' as const) : ('update_available' as const),
    current_version: cu.currentVersion,
    active_artifact_id: cu.activeArtifactId,
    target_version: cu.targetVersion,
    last_success_at: minutesAgoIso(4),
    stale: false,
    prepare_supported: true,
    activate_supported: true,
    actionable: !isUpdated,
    baseline: {
      pinned_version: DEMO_CPA_VERSION,
      pinned_artifact_id: PINNED_CPA_ARTIFACT_ID,
      bundled_available: true,
      adopt_baseline_available: cu.activeArtifactId !== PINNED_CPA_ARTIFACT_ID,
      baseline_upgrade_available: false,
    },
  };
}

function buildManagerConfigResponse() {
  return {
    config: cloneData(state.managerConfig),
    source: 'db' as const,
    cpaUsage: {
      usageStatisticsEnabled: true,
      redisUsageQueueRetentionSeconds: 86400,
      retentionSourceDefault: false,
    },
  };
}

export function createSystemAndUpdatesHandlers(): RequestHandler[] {
  return [
    // External GitHub update-index interception so zero external calls ever leave the browser
    http.get(
      'https://raw.githubusercontent.com/cpamp-hq/cpamp/update-channel/update-index.json',
      () =>
        jsonOk({
          schema_version: 2,
          generated_at: minutesAgoIso(10),
          channels: {
            v1: { version: '1.14.14' },
            stable: buildTargetReleaseInfo('2.0.0'),
          },
        })
    ),

    // Health & Status & Usage-Service Info
    http.get(cpampUrl('/health'), () =>
      jsonOk({ status: 'ok', service: 'cpamp', version: state.selfUpdate.runningVersion })
    ),
    http.get(cpampUrl('/status'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const now = nowMs();
      return jsonOk({
        service: 'cpamp',
        version: state.selfUpdate.runningVersion,
        startedAt: now - 6 * 3_600_000,
        collector: {
          collector: 'running',
          upstream: 'http://127.0.0.1:8317',
          mode: state.managerConfig.collector.collectorMode,
          transport: 'http_poll',
          queue: state.managerConfig.collector.queue,
          lastConsumedAt: now - 4_000,
          lastInsertedAt: now - 18_000,
          totalInserted: 14_820,
          totalSkipped: 0,
          deadLetters: 0,
        },
        database: {
          databaseBytes: 18_432_000,
          walBytes: 262_144,
          shmBytes: 32_768,
          totalBytes: 18_726_912,
          journalSizeLimitBytes: 67_108_864,
          checkpoint: {
            mode: 'PASSIVE',
            busy: 0,
            logFrames: 24,
            checkpointedFrames: 24,
            executedAtMs: now - 60_000,
            durationMs: 2,
          },
        },
        databaseMaintenance: {
          required: false,
          performanceDegraded: false,
          deferredIndexes: 0,
          offlineJobs: 0,
          reasons: [],
        },
      });
    }),
    http.get(cpampUrl('/usage-service/info'), () =>
      jsonOk({
        service: 'cpamp',
        mode: 'embedded',
        startedAt: nowMs() - 6 * 3_600_000,
        configured: true,
        adminReady: true,
        projectInitialized: true,
        setupRequired: false,
        migrationStatus: 'ready',
        dataKeyReady: true,
        hasHistoricalData: true,
      })
    ),

    // Manager Config (GET / PUT / PATCH)
    http.get(cpampUrl('/usage-service/config'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk(buildManagerConfigResponse());
    }),
    http.put(cpampUrl('/usage-service/config'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<{ config?: Partial<typeof state.managerConfig> }>(request);
      if (body.config) {
        if (body.config.collector) {
          state.managerConfig.collector = {
            ...state.managerConfig.collector,
            ...body.config.collector,
          };
        }
        if (body.config.retention) {
          state.managerConfig.retention = {
            ...state.managerConfig.retention,
            ...body.config.retention,
          };
        }
        if (body.config.codexInspection) {
          state.managerConfig.codexInspection = {
            ...state.managerConfig.codexInspection,
            ...body.config.codexInspection,
          };
        }
        state.managerConfig.updatedAtMs = nowMs();
      }
      return jsonOk(buildManagerConfigResponse());
    }),
    http.patch(cpampUrl('/usage-service/config'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<{
        enabled?: boolean;
        collector?: Partial<typeof state.managerConfig.collector>;
        retention?: Partial<typeof state.managerConfig.retention>;
      }>(request);
      if (typeof body.enabled === 'boolean') {
        state.managerConfig.collector.enabled = body.enabled;
      }
      if (body.collector) {
        state.managerConfig.collector = {
          ...state.managerConfig.collector,
          ...body.collector,
        };
      }
      if (body.retention) {
        state.managerConfig.retention = {
          ...state.managerConfig.retention,
          ...body.retention,
        };
      }
      state.managerConfig.updatedAtMs = nowMs();
      return jsonOk(buildManagerConfigResponse());
    }),

    // Account Processing Policy & Quota Cooldowns
    http.get(cpampUrl('/usage-service/account-processing-policy'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk(cloneData(state.accountPolicy));
    }),
    http.patch(cpampUrl('/usage-service/account-processing-policy'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const patch = await readJsonBody<{
        codexQuotaCooldownEnabled?: boolean;
        authIssueQueueEnabled?: boolean;
        authIssueAutoDisableEnabled?: boolean;
      }>(request);
      if (typeof patch.codexQuotaCooldownEnabled === 'boolean') {
        state.accountPolicy.codexQuotaCooldown.enabled = patch.codexQuotaCooldownEnabled;
      }
      if (typeof patch.authIssueQueueEnabled === 'boolean') {
        state.accountPolicy.authIssueQueue.enabled = patch.authIssueQueueEnabled;
        if (!patch.authIssueQueueEnabled) {
          state.accountPolicy.authIssueAutoDisable.enabled = false;
        }
      }
      if (typeof patch.authIssueAutoDisableEnabled === 'boolean') {
        state.accountPolicy.authIssueAutoDisable.enabled = patch.authIssueAutoDisableEnabled;
      }
      state.accountPolicy.updatedAtMs = nowMs();
      return jsonOk(cloneData(state.accountPolicy));
    }),
    http.put(cpampUrl('/usage-service/account-processing-policy'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const patch = await readJsonBody<Record<string, unknown>>(request);
      if (typeof patch.codexQuotaCooldownEnabled === 'boolean') {
        state.accountPolicy.codexQuotaCooldown.enabled = patch.codexQuotaCooldownEnabled;
      }
      if (typeof patch.authIssueQueueEnabled === 'boolean') {
        state.accountPolicy.authIssueQueue.enabled = patch.authIssueQueueEnabled;
      }
      if (typeof patch.authIssueAutoDisableEnabled === 'boolean') {
        state.accountPolicy.authIssueAutoDisable.enabled = patch.authIssueAutoDisableEnabled;
      }
      state.accountPolicy.updatedAtMs = nowMs();
      return jsonOk(cloneData(state.accountPolicy));
    }),
    http.get(cpampUrl('/usage-service/quota-cooldowns'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk({ items: cloneData(state.cooldowns) });
    }),
    http.post(cpampUrl('/usage-service/quota-cooldowns/recover'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<{ cooldownId?: number; authFileName?: string }>(request);
      state.cooldowns = state.cooldowns.filter(
        (c) => c.cooldownId !== body.cooldownId && c.authFileName !== body.authFileName
      );
      return jsonOk({ recovered: true });
    }),

    // Manager Self-Update (/usage-service/updates*)
    http.get(cpampUrl('/usage-service/updates'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const url = new URL(request.url);
      const ch = url.searchParams.get('channel');
      if (ch === 'stable' || ch === 'beta' || ch === 'rc' || ch === 'auto') {
        state.selfUpdate.channelPreference = ch;
      }
      const ref = request.referrer || request.headers.get('referer') || '';
      if (ref.includes('/system/updates')) {
        state.selfUpdate.updateCandidateDiscovered = true;
      }
      return jsonOk(buildManagerUpdateStatus());
    }),
    http.post(cpampUrl('/usage-service/updates/check'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      state.selfUpdate.updateCandidateDiscovered = true;
      return jsonOk({
        ...buildManagerUpdateStatus(),
        state: 'update_available',
        target: buildTargetReleaseInfo('2.0.0'),
        upgrade_action: 'direct',
      });
    }),
    http.put(cpampUrl('/usage-service/updates/channel'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<{ channel?: 'auto' | 'stable' | 'rc' | 'beta' }>(request);
      if (body.channel) {
        state.selfUpdate.channelPreference = body.channel;
      }
      return jsonOk(buildManagerUpdateStatus());
    }),
    http.post(cpampUrl('/usage-service/updates/notification'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk(null);
    }),
    http.post(cpampUrl('/usage-service/updates/slot/prepare'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<{ version?: string; target_version?: string }>(request);
      const targetVersion = body.version || body.target_version || '2.0.0';
      state.selfUpdate.prepareOp = {
        id: `slot_prep_${Date.now()}`,
        target_version: targetVersion,
        phase: 'succeeded',
        received_bytes: 28_450_816,
        total_bytes: 28_450_816,
        error_code: '',
      };
      if (!state.selfUpdate.stagedSlots.includes(targetVersion)) {
        state.selfUpdate.stagedSlots.push(targetVersion);
      }
      return jsonOk(buildManagerUpdateStatus().self_update);
    }),
    http.put(cpampUrl('/usage-service/updates/slot/prepare-upload'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const targetVersion =
        new URL(request.url).searchParams.get('version') || '2.0.0';
      state.selfUpdate.prepareOp = {
        id: `slot_upload_${Date.now()}`,
        target_version: targetVersion,
        phase: 'succeeded',
        received_bytes: 28_450_816,
        total_bytes: 28_450_816,
        error_code: '',
      };
      if (!state.selfUpdate.stagedSlots.includes(targetVersion)) {
        state.selfUpdate.stagedSlots.push(targetVersion);
      }
      return jsonOk(buildManagerUpdateStatus().self_update);
    }),
    http.post(cpampUrl('/usage-service/updates/slot/activate'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<{ version?: string; target_version?: string }>(request);
      const targetVersion = body.version || body.target_version || '2.0.0';
      const prevVersion = state.selfUpdate.runningVersion;
      state.selfUpdate.runningVersion = targetVersion;
      state.selfUpdate.activeSlot = state.selfUpdate.activeSlot === 'slot-a' ? 'slot-b' : 'slot-a';
      state.selfUpdate.rollbackAvailable = true;
      state.selfUpdate.rollbackTargetVersion = prevVersion;
      state.selfUpdate.stagedSlots = state.selfUpdate.stagedSlots.filter((v) => v !== targetVersion);
      return jsonOk({
        accepted: true,
        target_version: targetVersion,
        trial_timeout_seconds: 60,
        attempt_id: `attempt_${Date.now()}`,
      });
    }),
    http.post(cpampUrl('/usage-service/updates/slot/rollback'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const target = state.selfUpdate.rollbackTargetVersion || DEMO_PRODUCT_VERSION;
      state.selfUpdate.lastRolledBackSlot = state.selfUpdate.activeSlot;
      state.selfUpdate.activeSlot = state.selfUpdate.activeSlot === 'slot-b' ? 'slot-a' : 'slot-b';
      state.selfUpdate.runningVersion = target;
      state.selfUpdate.rollbackAvailable = false;
      state.selfUpdate.rollbackTargetVersion = '';
      return jsonOk({
        accepted: true,
        target_version: target,
        trial_timeout_seconds: 60,
        attempt_id: `rollback_${Date.now()}`,
      });
    }),

    // CPA Runtime Updates (/usage-service/runtime/updates*)
    http.get(cpampUrl('/usage-service/runtime/updates'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk(buildCpaUpdateStatus());
    }),
    http.post(cpampUrl('/usage-service/runtime/updates/check'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk(buildCpaUpdateStatus());
    }),
    http.post(cpampUrl('/usage-service/runtime/updates/prepare'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<{
        request_id?: string;
        target_version?: string;
        expected_active_artifact_id?: string;
      }>(request);
      const reqId = body.request_id || `cpa_prep_${Date.now()}`;
      const targetVersion = body.target_version || state.cpaUpdate.targetVersion;
      const nowIso = new Date().toISOString();
      state.cpaUpdate.preparedVersion = targetVersion;
      state.cpaUpdate.lastOp = {
        request_id: reqId,
        target_version: targetVersion,
        phase: 'prepare',
        runtime_operation_id: `rt_op_${Date.now()}`,
        state: 'succeeded',
        stage_phase: 'verified',
        received_bytes: 24_117_248,
        total_bytes: 24_117_248,
        created_at: nowIso,
        updated_at: nowIso,
        completed_at: nowIso,
      };
      return jsonOk({
        request_id: reqId,
        target_version: targetVersion,
        expected_active_artifact_id:
          body.expected_active_artifact_id || state.cpaUpdate.activeArtifactId,
        phase: 'prepare',
        runtime_operation_id: state.cpaUpdate.lastOp.runtime_operation_id,
        state: 'succeeded',
        already_applied: false,
      });
    }),
    http.post(cpampUrl('/usage-service/runtime/updates/prepare/upload'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const reqId = `cpa_upload_${Date.now()}`;
      const targetVersion = state.cpaUpdate.targetVersion;
      state.cpaUpdate.preparedVersion = targetVersion;
      return jsonOk({
        request_id: reqId,
        target_version: targetVersion,
        expected_active_artifact_id: state.cpaUpdate.activeArtifactId,
        phase: 'prepare',
        runtime_operation_id: `rt_op_${Date.now()}`,
        state: 'succeeded',
        already_applied: false,
      });
    }),
    http.post(cpampUrl('/usage-service/runtime/updates/activate'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<{
        request_id?: string;
        target_version?: string;
        expected_active_artifact_id?: string;
      }>(request);
      const reqId = body.request_id || `cpa_act_${Date.now()}`;
      const targetVersion = body.target_version || state.cpaUpdate.targetVersion;
      const expectedArtifact =
        body.expected_active_artifact_id || state.cpaUpdate.activeArtifactId;
      state.cpaUpdate.currentVersion = targetVersion;
      state.cpaUpdate.activeArtifactId = TARGET_CPA_ARTIFACT_ID;
      const nowIso = new Date().toISOString();
      state.cpaUpdate.lastOp = {
        request_id: reqId,
        target_version: targetVersion,
        phase: 'activate',
        runtime_operation_id: `rt_op_${Date.now()}`,
        state: 'succeeded',
        stage_phase: 'activated',
        received_bytes: 24_117_248,
        total_bytes: 24_117_248,
        created_at: nowIso,
        updated_at: nowIso,
        completed_at: nowIso,
      };
      return jsonOk({
        request_id: reqId,
        target_version: targetVersion,
        expected_active_artifact_id: expectedArtifact,
        phase: 'activate',
        runtime_operation_id: state.cpaUpdate.lastOp.runtime_operation_id,
        state: 'succeeded',
        already_applied: false,
      });
    }),
    http.post(cpampUrl('/usage-service/runtime/updates/adopt-baseline'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      state.cpaUpdate.currentVersion = DEMO_CPA_VERSION;
      state.cpaUpdate.activeArtifactId = PINNED_CPA_ARTIFACT_ID;
      return jsonOk({
        active_artifact_id: PINNED_CPA_ARTIFACT_ID,
        baseline: {
          pinned_version: DEMO_CPA_VERSION,
          pinned_artifact_id: PINNED_CPA_ARTIFACT_ID,
          bundled_available: true,
          adopt_baseline_available: false,
          baseline_upgrade_available: false,
        },
      });
    }),
    http.get(cpampUrl('/usage-service/runtime/updates/operations/:requestId'), ({ params, request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const requestId = String(params.requestId ?? '');
      if (state.cpaUpdate.lastOp && state.cpaUpdate.lastOp.request_id === requestId) {
        return jsonOk(state.cpaUpdate.lastOp);
      }
      return jsonOk({
        request_id: requestId,
        target_version: state.cpaUpdate.targetVersion,
        phase: 'prepare',
        runtime_operation_id: `rt_op_${requestId}`,
        state: 'succeeded',
      });
    }),
    http.get(cpampUrl('/v8/management/server/latest-version'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk(
        {
          'latest-version': `v${DEMO_CPA_VERSION}`,
          version: `v${DEMO_CPA_VERSION}`,
        },
        200,
        CPA_MANAGEMENT_HEADERS
      );
    }),
    http.get(cpampUrl('/v0/management/latest-version'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk(
        {
          'latest-version': `v${DEMO_CPA_VERSION}`,
          version: `v${DEMO_CPA_VERSION}`,
        },
        200,
        CPA_MANAGEMENT_HEADERS
      );
    }),

    // Plugins & Plugin Store & Sandboxed Plugin Resource (v8 + v0 aliases)
    ...[cpampUrl('/v8/management/plugins'), cpampUrl('/v0/management/plugins')].map((endpoint) =>
      http.get(endpoint, ({ request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        return jsonOk(
          {
            plugins_enabled: true,
            plugins_dir: '/data/cpa/plugins',
            plugins: state.plugins.map((p) => ({
              id: p.id,
              path: `/data/cpa/plugins/${p.id}.so`,
              configured: true,
              registered: p.enabled,
              enabled: p.enabled,
              effective_enabled: p.enabled,
              fused: p.fused ?? false,
              runtime_generation: p.runtime_generation ?? 1,
              artifact_sha256: p.artifact_sha256 ?? sha256HexSync(`${p.id}-plugin`),
              priority: p.priority ?? 50,
              supports_oauth: p.supports_oauth,
              ...(p.oauth_provider ? { oauth_provider: p.oauth_provider } : {}),
              ...(p.oauth_providers ? { oauth_providers: cloneData(p.oauth_providers) } : {}),
              ...(p.credential_provider ? { credential_provider: p.credential_provider } : {}),
              ...(p.credential_providers
                ? { credential_providers: cloneData(p.credential_providers) }
                : {}),
              ...(p.quota_provider ? { quota_provider: p.quota_provider } : {}),
              ...(p.oauth_provider_entries
                ? { oauth_provider_entries: cloneData(p.oauth_provider_entries) }
                : {}),
              ...(p.management_routes ? { management_routes: cloneData(p.management_routes) } : {}),
              metadata: cloneData(p.metadata),
              config_fields: cloneData(p.metadata.config_fields),
              menus: cloneData(p.menus),
            })),
          },
          200,
          CPA_MANAGEMENT_HEADERS
        );
      })
    ),
    http.get(
      cpampUrl('/v8/management/plugin-routes/:id/cpamp-ext/:extId/manifest'),
      ({ params, request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        const id = decodeURIComponent(String(params.id ?? ''));
        const extId = decodeURIComponent(String(params.extId ?? ''));
        const target = state.plugins.find((p) => p.id === id);
        if (!target || id !== 'acme-cloud' || extId !== 'acme-cloud') {
          return jsonError(404, 'manifest_not_found', `Extension manifest for ${id} not found`);
        }
        return jsonOk(ACME_CLOUD_EXTENSION_MANIFEST, 200, CPA_MANAGEMENT_HEADERS);
      }
    ),
    ...[
      cpampUrl('/v8/management/plugins/:id/quota'),
      cpampUrl('/v0/management/plugins/:id/quota'),
    ].map((endpoint) =>
      http.post(endpoint, async ({ params, request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        const id = decodeURIComponent(String(params.id ?? ''));
        const body = await readJsonBody<{ auth_index?: string }>(request);
        if (id !== 'acme-cloud') {
          return jsonError(404, 'quota_not_supported', `Plugin ${id} has no quota provider`);
        }
        const now = nowMs();
        const isSecond = body.auth_index === 'auth_idx_acme_02';
        return jsonOk(
          {
            subscription: {
              plan: isSecond ? 'standard' : 'enterprise',
              tierName: isSecond ? 'Acme Standard Sandbox' : 'Acme Enterprise Cloud',
              tierId: isSecond ? 'acme_standard_v2' : 'acme_enterprise_v2',
            },
            summary: [
              {
                key: 'credits_remaining',
                label: 'Credits Remaining',
                value: isSecond ? 46.2 : 184.5,
                format: 'currency',
                currency: 'USD',
              },
              {
                key: 'rpm_headroom',
                label: 'RPM Headroom',
                value: isSecond ? 450 : 1200,
                unit: 'req/min',
              },
            ],
            groups: [
              {
                id: 'acme_models',
                displayName: 'Acme Flagship Models',
                buckets: [
                  {
                    id: 'five_hour',
                    window: '5h Burst',
                    remainingFraction: isSecond ? 0.41 : 0.82,
                    resetTime: new Date(now + (isSecond ? 85 : 165) * 60_000).toISOString(),
                    description: 'Rolling 5-hour token burst window',
                  },
                  {
                    id: 'weekly',
                    window: '7d Monthly Quota',
                    remainingFraction: isSecond ? 0.56 : 0.91,
                    resetTime: new Date(now + 4 * 86_400_000).toISOString(),
                    description: 'Weekly compute allocation',
                  },
                ],
              },
            ],
          },
          200,
          CPA_MANAGEMENT_HEADERS
        );
      })
    ),
    http.patch(cpampUrl('/v0/management/plugins/:id/enabled'), async ({ params, request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const id = decodeURIComponent(String(params.id ?? ''));
      const body = await readJsonBody<{ enabled?: boolean }>(request);
      const target = state.plugins.find((p) => p.id === id);
      if (!target) {
        return jsonError(404, 'plugin_not_found', `Plugin ${id} not found`);
      }
      target.enabled = Boolean(body.enabled);
      return jsonOk({ id: target.id, enabled: target.enabled }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    ...[cpampUrl('/v8/management/plugins/:id'), cpampUrl('/v0/management/plugins/:id')].map(
      (endpoint) =>
        http.delete(endpoint, ({ params, request }) => {
          const denied = requireDemoAuth(request);
          if (denied) return denied;
          const id = decodeURIComponent(String(params.id ?? ''));
          const before = state.plugins.length;
          state.plugins = state.plugins.filter((p) => p.id !== id);
          if (state.plugins.length === before) {
            return jsonError(404, 'plugin_not_found', `Plugin ${id} not found`);
          }
          return jsonOk({ status: 'ok', id, deleted: true }, 200, CPA_MANAGEMENT_HEADERS);
        })
    ),
    http.get(cpampUrl('/v8/management/config/plugins/configs/:id'), ({ params, request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const id = decodeURIComponent(String(params.id ?? ''));
      const target = state.plugins.find((p) => p.id === id);
      if (!target) {
        return jsonError(404, 'plugin_not_found', `Plugin ${id} not found`);
      }
      return jsonOk(
        { ...cloneData(target.config), enabled: target.enabled },
        200,
        { ...CPA_MANAGEMENT_HEADERS, ETag: `"plugin-cfg-${id}-1"` }
      );
    }),
    http.put(cpampUrl('/v8/management/config/plugins/configs/:id'), async ({ params, request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const id = decodeURIComponent(String(params.id ?? ''));
      const target = state.plugins.find((p) => p.id === id);
      if (!target) {
        return jsonError(404, 'plugin_not_found', `Plugin ${id} not found`);
      }
      const body = await readJsonBody<Record<string, unknown>>(request);
      const nextCfg =
        body && typeof body.config === 'object' && body.config !== null
          ? (body.config as Record<string, unknown>)
          : body;
      if (typeof nextCfg.enabled === 'boolean') {
        target.enabled = nextCfg.enabled;
      }
      const { enabled: _enabled, ...rest } = nextCfg;
      target.config = { ...rest };
      return jsonOk(
        { ...cloneData(target.config), enabled: target.enabled },
        200,
        CPA_MANAGEMENT_HEADERS
      );
    }),
    http.patch(
      cpampUrl('/v8/management/config/plugins/configs/:id'),
      async ({ params, request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        const id = decodeURIComponent(String(params.id ?? ''));
        const target = state.plugins.find((p) => p.id === id);
        if (!target) {
          return jsonError(404, 'plugin_not_found', `Plugin ${id} not found`);
        }
        const patch = await readJsonBody<Record<string, unknown>>(request);
        if (typeof patch.enabled === 'boolean') {
          target.enabled = patch.enabled;
        }
        const { enabled: _enabled, ...rest } = patch;
        target.config = { ...target.config, ...rest };
        return jsonOk(
          { ...cloneData(target.config), enabled: target.enabled },
          200,
          CPA_MANAGEMENT_HEADERS
        );
      }
    ),
    http.get(cpampUrl('/v0/management/plugins/:id/config'), ({ params, request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const id = decodeURIComponent(String(params.id ?? ''));
      const target = state.plugins.find((p) => p.id === id);
      if (!target) {
        return jsonError(404, 'plugin_not_found', `Plugin ${id} not found`);
      }
      return jsonOk({ config: cloneData(target.config) }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.put(cpampUrl('/v0/management/plugins/:id/config'), async ({ params, request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const id = decodeURIComponent(String(params.id ?? ''));
      const target = state.plugins.find((p) => p.id === id);
      if (!target) {
        return jsonError(404, 'plugin_not_found', `Plugin ${id} not found`);
      }
      const body = await readJsonBody<Record<string, unknown>>(request);
      const nextCfg =
        body && typeof body.config === 'object' && body.config !== null
          ? (body.config as Record<string, unknown>)
          : body;
      target.config = { ...nextCfg };
      return jsonOk({ status: 'ok', config: cloneData(target.config) }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.patch(cpampUrl('/v0/management/plugins/:id/config'), async ({ params, request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const id = decodeURIComponent(String(params.id ?? ''));
      const target = state.plugins.find((p) => p.id === id);
      if (!target) {
        return jsonError(404, 'plugin_not_found', `Plugin ${id} not found`);
      }
      const patch = await readJsonBody<Record<string, unknown>>(request);
      target.config = { ...target.config, ...patch };
      return jsonOk({ status: 'ok', config: cloneData(target.config) }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    ...[cpampUrl('/v8/management/plugins/store'), cpampUrl('/v0/management/plugin-store')].map(
      (endpoint) =>
        http.get(endpoint, ({ request }) => {
          const denied = requireDemoAuth(request);
          if (denied) return denied;
          return jsonOk(
            {
              plugins_enabled: true,
              plugins_dir: '/data/cpa/plugins',
              sources: [
                {
                  id: 'cpamp',
                  name: 'CPAMP Plugins Store',
                  url: CPAMP_STORE_SOURCE_URL,
                  is_cpamp: true,
                },
                { id: 'official', name: 'official', url: CPA_OFFICIAL_STORE_SOURCE_URL },
                {
                  id: 'community',
                  name: 'community-registry',
                  url: COMMUNITY_STORE_SOURCE_URL,
                },
              ],
              source_errors: [],
              plugins: STORE_CATALOG.map((entry) => {
                const installed = state.plugins.find((p) => p.id === entry.id);
                const installedVersion = installed?.metadata.version ?? '';
                const updateAvailable =
                  Boolean(installed) && Boolean(installedVersion) && installedVersion !== entry.version;
                return {
                  ...entry,
                  installed: Boolean(installed),
                  installed_version: installedVersion,
                  path: installed ? `/data/cpa/plugins/${installed.id}.so` : '',
                  configured: Boolean(installed),
                  registered: installed?.enabled ?? false,
                  enabled: installed?.enabled ?? false,
                  effective_enabled: installed?.enabled ?? false,
                  update_available: updateAvailable,
                };
              }),
            },
            200,
            CPA_MANAGEMENT_HEADERS
          );
        })
    ),
    ...[
      cpampUrl('/v8/management/plugins/store/:id/install'),
      cpampUrl('/v0/management/plugin-store/:id/install'),
    ].map((endpoint) =>
      http.post(endpoint, async ({ params, request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        const id = decodeURIComponent(String(params.id ?? ''));
        const body = await readJsonBody<{ version?: string }>(request);
        const catalogItem = STORE_CATALOG.find((item) => item.id === id);
        if (!catalogItem) {
          return jsonError(404, 'plugin_not_found', `Store plugin ${id} not found`);
        }
        const version = body.version || catalogItem.version;
        const existing = state.plugins.find((p) => p.id === id);
        if (existing) {
          existing.metadata.version = version;
        } else {
          state.plugins.push({
            id: catalogItem.id,
            enabled: true,
            fused: false,
            runtime_generation: 1,
            artifact_sha256: sha256HexSync(`${catalogItem.id}-${version}`),
            priority: 40,
            supports_oauth: false,
            metadata: {
              name: catalogItem.name,
              version,
              author: catalogItem.author,
              github_repository: catalogItem.repository,
              config_fields: [],
            },
            menus: [],
            config: {},
          });
        }
        return jsonOk(
          {
            status: 'installed',
            source_id: catalogItem.source_id,
            source_name: catalogItem.source_name,
            source_url: catalogItem.source_url,
            id: catalogItem.id,
            version,
            install_type: catalogItem.install_type,
            path: `/data/cpa/plugins/${catalogItem.id}.so`,
            plugins_enabled: true,
            restart_required: false,
          },
          200,
          CPA_MANAGEMENT_HEADERS
        );
      })
    ),
    http.get('*/v0/resource/plugins/:pluginId/*', ({ request }) => {
      const url = new URL(request.url);
      if (url.pathname.endsWith('.svg')) {
        const isDark = url.pathname.endsWith('-dark.svg');
        const stroke = isDark ? '#7dd3fc' : '#4f46e5';
        return textOk(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`,
          'image/svg+xml; charset=utf-8'
        );
      }
      return textOk(DEMO_PLUGIN_SANDBOX_HTML, 'text/html; charset=utf-8');
    }),

    // Logs & Request Error Logs (v8 + v0 aliases)
    ...[cpampUrl('/v8/management/observability/logs'), cpampUrl('/v0/management/logs')].map(
      (endpoint) =>
        http.get(endpoint, ({ request }) => {
          const denied = requireDemoAuth(request);
          if (denied) return denied;
          const url = new URL(request.url);
          const after = Number(url.searchParams.get('after') ?? '0');
          const latestTs = Math.floor(nowMs() / 1000);
          const lines = after >= latestTs ? [] : state.logLines;
          return jsonOk(
            {
              lines,
              'line-count': state.logLines.length,
              'latest-timestamp': latestTs,
              latestAfter: latestTs,
              nextCursor: String(latestTs),
            },
            200,
            CPA_MANAGEMENT_HEADERS
          );
        })
    ),
    ...[cpampUrl('/v8/management/observability/logs'), cpampUrl('/v0/management/logs')].map(
      (endpoint) =>
        http.delete(endpoint, ({ request }) => {
          const denied = requireDemoAuth(request);
          if (denied) return denied;
          state.logLines = [];
          return jsonOk({ status: 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
        })
    ),
    ...[
      cpampUrl('/v8/management/observability/logs/errors'),
      cpampUrl('/v0/management/request-error-logs'),
    ].map((endpoint) =>
      http.get(endpoint, ({ request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        return jsonOk(
          {
            files: state.errorLogs.map(({ name, size, modified }) => ({ name, size, modified })),
          },
          200,
          CPA_MANAGEMENT_HEADERS
        );
      })
    ),
    ...[
      cpampUrl('/v8/management/observability/logs/errors/:filename'),
      cpampUrl('/v0/management/request-error-logs/:filename'),
    ].map((endpoint) =>
      http.get(endpoint, ({ params, request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        const filename = decodeURIComponent(String(params.filename ?? ''));
        const found = state.errorLogs.find((f) => f.name === filename);
        if (!found) {
          return jsonError(404, 'not_found', `Error log ${filename} not found`);
        }
        return textOk(found.content, 'text/plain; charset=utf-8', 200, CPA_MANAGEMENT_HEADERS);
      })
    ),
    ...[
      cpampUrl('/v8/management/observability/logs/requests/:id'),
      cpampUrl('/v0/management/request-log-by-id/:id'),
    ].map((endpoint) =>
      http.get(endpoint, ({ params, request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        const id = decodeURIComponent(String(params.id ?? ''));
        const fallbackTraces = buildInitialErrorLogs(nowMs());
        const found =
          state.errorLogs.find((f) => f.id === id) ?? fallbackTraces.find((f) => f.id === id);
        const body =
          found?.content ??
          `=== CPAMP Synthetic Request Log (${id}) ===\nStatus: 200 OK\nNote: Synthetic demo request trace.`;
        return textOk(body, 'text/plain; charset=utf-8', 200, CPA_MANAGEMENT_HEADERS);
      })
    ),
  ];
}
