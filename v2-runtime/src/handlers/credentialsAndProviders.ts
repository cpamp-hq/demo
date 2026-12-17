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
import { daysAgoIso, hoursAgoIso, isoAhead, minutesAgoIso, nowMs } from '../shared/time';
import { DEMO_CPA_VERSION } from '../shared/types';
import { CPA_MANAGEMENT_HEADERS } from './systemAndUpdates';

interface DemoCredentialRecord {
  id: string;
  name: string;
  runtime_id: string;
  auth_index: string;
  provider: string;
  type: string;
  email: string;
  account: string;
  label: string;
  account_id?: string;
  project_id?: string;
  plan_type: string;
  status: 'active' | 'disabled' | 'cooling' | string;
  disabled: boolean;
  unavailable: boolean;
  runtime_only: boolean;
  supports_quota?: boolean;
  quota_provider?: string;
  quota_plugin_id?: string;
  source: string;
  size: number;
  modtime: string;
  created_at: string;
  updated_at: string;
  last_refresh: string;
  expired?: string;
  priority: number;
  weight: number;
  note?: string;
  excluded_models: string[];
}

interface ProviderGroupRecord {
  id: string;
  name?: string;
  alias?: string;
  'api-key'?: string;
  keys?: Array<{
    'api-key': string;
    'proxy-url'?: string;
    headers?: Record<string, string>;
    weight?: number;
  }>;
  'api-key-entries'?: Array<{
    'api-key': string;
    'proxy-url'?: string;
    headers?: Record<string, string>;
  }>;
  'base-url'?: string;
  'proxy-url'?: string;
  prefix?: string;
  headers?: Record<string, string>;
  models?: Array<{
    name: string;
    alias?: string;
    'display-name'?: string;
    priority?: number;
  }>;
  'excluded-models'?: string[];
  priority?: number;
  weight?: number;
}

interface CodexInspectionRunRecord {
  run: {
    id: number;
    triggerType: string;
    status: string;
    startedAtMs: number;
    finishedAtMs: number;
    totalFiles: number;
    probeSetCount: number;
    sampledCount: number;
    disabledCount: number;
    enabledCount: number;
    deleteCount: number;
    disableCount: number;
    enableCount: number;
    reauthCount: number;
    keepCount: number;
    createdAtMs: number;
    updatedAtMs: number;
    active: boolean;
    cancellable: boolean;
  };
  results: Array<{
    id: number;
    runId: number;
    accountKey: string;
    fileName: string;
    displayAccount: string;
    runtimeId: string;
    accountSnapshot: string;
    authIndex: string;
    accountId: string;
    provider: string;
    disabled: boolean;
    status: string;
    state: string;
    action: string;
    actionReason: string;
    actionStatus: string;
    statusCode: number;
    usedPercent: number;
    isQuota: boolean;
    autoRecoverEligible: boolean;
    planType: string;
    quotaInventoryObserved: boolean;
    quotaWindows: Array<{
      id: string;
      labelKey: string;
      usedPercent: number;
      resetAtMs: number;
      resetAccuracy: 'exact';
      limitWindowSeconds: number;
    }>;
    createdAtMs: number;
  }>;
  logs: Array<{
    id: number;
    runId: number;
    level: string;
    message: string;
    createdAtMs: number;
  }>;
}

interface CredentialsAndProvidersState {
  credentials: DemoCredentialRecord[];
  oauthExcluded: Record<string, string[]>;
  oauthModelAlias: Record<string, Array<{ name: string; alias: string; 'display-name'?: string }>>;
  oauthSessions: Record<
    string,
    { provider: string; status: 'wait' | 'ok' | 'error'; createdAtMs: number }
  >;
  providerFamilies: Record<string, ProviderGroupRecord[]>;
  v8EtagCounter: number;
  v0Config: {
    debug: boolean;
    'proxy-url': string;
    'request-retry': number;
    'quota-exceeded': {
      'switch-project': boolean;
      'switch-preview-model': boolean;
    };
    'request-log': boolean;
    'logging-to-file': boolean;
    'logs-max-total-size-mb': number;
    'error-logs-max-files': number;
    'ws-auth': boolean;
    'force-model-prefix': boolean;
    routing: { strategy: string };
    plugins: { enabled: boolean };
    'usage-statistics-enabled': boolean;
    'api-keys': string[];
  };
  configYaml: string;
  inspectionRuns: CodexInspectionRunRecord[];
  nextInspectionRunId: number;
}

const DEMO_MODELS_CATALOG = [
  { id: 'claude-sonnet-4-5', owned_by: 'anthropic', display_name: 'Claude Sonnet 4.5', type: 'chat' },
  { id: 'claude-opus-4-1', owned_by: 'anthropic', display_name: 'Claude Opus 4.1', type: 'chat' },
  { id: 'claude-haiku-4-5', owned_by: 'anthropic', display_name: 'Claude Haiku 4.5', type: 'chat' },
  { id: 'gpt-5.4', owned_by: 'openai', display_name: 'GPT-5.4', type: 'responses' },
  { id: 'gpt-5.3-codex', owned_by: 'openai', display_name: 'GPT-5.3 Codex', type: 'responses' },
  { id: 'gemini-2.5-pro', owned_by: 'google', display_name: 'Gemini 2.5 Pro', type: 'chat' },
  { id: 'gemini-2.5-flash', owned_by: 'google', display_name: 'Gemini 2.5 Flash', type: 'chat' },
  { id: 'qwen3-coder-plus', owned_by: 'alibaba', display_name: 'Qwen3 Coder Plus', type: 'chat' },
  { id: 'deepseek-reasoner', owned_by: 'deepseek', display_name: 'DeepSeek R1 Reasoner', type: 'chat' },
  { id: 'kimi-k2-thinking', owned_by: 'moonshot', display_name: 'Kimi K2 Thinking', type: 'chat' },
  { id: 'acme-flagship-4', owned_by: 'acme-cloud', display_name: 'Acme Flagship 4', type: 'chat' },
  { id: 'acme-fast-lite', owned_by: 'acme-cloud', display_name: 'Acme Fast Lite', type: 'chat' },
];

function createInitialCredentialsAndProvidersState(): CredentialsAndProvidersState {
  const now = nowMs();
  const credentials: DemoCredentialRecord[] = [
    {
      id: 'claude-pro-demo-01.json',
      name: 'claude-pro-demo-01.json',
      runtime_id: 'claude-pro-demo-01.json',
      auth_index: 'auth_idx_claude_01',
      provider: 'claude',
      type: 'claude',
      email: 'demo-claude-pro-01@example.invalid',
      account: 'demo-claude-pro-01@example.invalid',
      label: 'Claude Pro #1',
      account_id: 'org_demo_claude_01',
      plan_type: 'pro',
      status: 'active',
      disabled: false,
      unavailable: false,
      runtime_only: false,
      source: 'file',
      size: 1842,
      modtime: minutesAgoIso(18, now),
      created_at: daysAgoIso(24, now),
      updated_at: minutesAgoIso(18, now),
      last_refresh: hoursAgoIso(3, now),
      expired: isoAhead(6 * 3_600_000, now),
      priority: 10,
      weight: 100,
      note: 'Primary interactive coding seat',
      excluded_models: [],
    },
    {
      id: 'claude-team-demo-02.json',
      name: 'claude-team-demo-02.json',
      runtime_id: 'claude-team-demo-02.json',
      auth_index: 'auth_idx_claude_02',
      provider: 'claude',
      type: 'claude',
      email: 'demo-claude-team-02@example.invalid',
      account: 'demo-claude-team-02@example.invalid',
      label: 'Claude Team #2',
      account_id: 'org_demo_claude_02',
      plan_type: 'team',
      status: 'active',
      disabled: false,
      unavailable: false,
      runtime_only: false,
      source: 'file',
      size: 1910,
      modtime: minutesAgoIso(9, now),
      created_at: daysAgoIso(19, now),
      updated_at: minutesAgoIso(9, now),
      last_refresh: hoursAgoIso(2, now),
      expired: isoAhead(7 * 3_600_000, now),
      priority: 10,
      weight: 120,
      note: 'Team pool overflow seat',
      excluded_models: [],
    },
    {
      id: 'codex-plus-demo-01.json',
      name: 'codex-plus-demo-01.json',
      runtime_id: 'codex-plus-demo-01.json',
      auth_index: 'auth_idx_codex_01',
      provider: 'codex',
      type: 'codex',
      email: 'demo-codex-01@example.invalid',
      account: 'demo-codex-01@example.invalid',
      label: 'Codex Plus #1',
      account_id: 'acct_demo_codex_01',
      plan_type: 'plus',
      status: 'active',
      disabled: false,
      unavailable: false,
      runtime_only: false,
      source: 'file',
      size: 2140,
      modtime: minutesAgoIso(14, now),
      created_at: daysAgoIso(31, now),
      updated_at: minutesAgoIso(14, now),
      last_refresh: hoursAgoIso(3, now),
      expired: isoAhead(18 * 3_600_000, now),
      priority: 10,
      weight: 100,
      excluded_models: [],
    },
    {
      id: 'codex-team-demo-02.json',
      name: 'codex-team-demo-02.json',
      runtime_id: 'codex-team-demo-02.json',
      auth_index: 'auth_idx_codex_02',
      provider: 'codex',
      type: 'codex',
      email: 'demo-codex-02@example.invalid',
      account: 'demo-codex-02@example.invalid',
      label: 'Codex Team #2',
      account_id: 'acct_demo_codex_02',
      plan_type: 'team',
      status: 'cooling',
      disabled: false,
      unavailable: false,
      runtime_only: false,
      source: 'file',
      size: 2196,
      modtime: minutesAgoIso(12, now),
      created_at: daysAgoIso(15, now),
      updated_at: minutesAgoIso(12, now),
      last_refresh: hoursAgoIso(2, now),
      expired: isoAhead(20 * 3_600_000, now),
      priority: 8,
      weight: 80,
      note: '5h window at 100%, auto-recover scheduled',
      excluded_models: [],
    },
    {
      id: 'gemini-cli-demo-01.json',
      name: 'gemini-cli-demo-01.json',
      runtime_id: 'gemini-cli-demo-01.json',
      auth_index: 'auth_idx_gemini_01',
      provider: 'gemini-cli',
      type: 'gemini-cli',
      email: 'demo-gemini-01@example.invalid',
      account: 'demo-gemini-01@example.invalid',
      label: 'Gemini CLI #1',
      project_id: 'acme-staging-ai-01',
      plan_type: 'code_assist',
      status: 'active',
      disabled: false,
      unavailable: false,
      runtime_only: false,
      source: 'file',
      size: 1680,
      modtime: minutesAgoIso(25, now),
      created_at: daysAgoIso(28, now),
      updated_at: minutesAgoIso(25, now),
      last_refresh: minutesAgoIso(25, now),
      expired: isoAhead(50 * 60_000, now),
      priority: 10,
      weight: 100,
      excluded_models: [],
    },
    {
      id: 'antigravity-demo-01.json',
      name: 'antigravity-demo-01.json',
      runtime_id: 'antigravity-demo-01.json',
      auth_index: 'auth_idx_ag_01',
      provider: 'antigravity',
      type: 'antigravity',
      email: 'demo-antigravity-01@example.invalid',
      account: 'demo-antigravity-01@example.invalid',
      label: 'Antigravity #1',
      project_id: 'acme-ag-sandbox-01',
      plan_type: 'pro',
      status: 'active',
      disabled: false,
      unavailable: false,
      runtime_only: false,
      source: 'file',
      size: 1750,
      modtime: minutesAgoIso(31, now),
      created_at: daysAgoIso(12, now),
      updated_at: minutesAgoIso(31, now),
      last_refresh: minutesAgoIso(31, now),
      expired: isoAhead(4 * 3_600_000, now),
      priority: 9,
      weight: 90,
      excluded_models: [],
    },
    {
      id: 'qwen-demo-01.json',
      name: 'qwen-demo-01.json',
      runtime_id: 'qwen-demo-01.json',
      auth_index: 'auth_idx_qwen_01',
      provider: 'qwen',
      type: 'qwen',
      email: 'demo-qwen-01@example.invalid',
      account: 'demo-qwen-01@example.invalid',
      label: 'Qwen Portal #1',
      account_id: 'qwen_demo_01',
      plan_type: 'free',
      status: 'active',
      disabled: false,
      unavailable: false,
      runtime_only: false,
      source: 'file',
      size: 1520,
      modtime: hoursAgoIso(2, now),
      created_at: daysAgoIso(10, now),
      updated_at: hoursAgoIso(2, now),
      last_refresh: hoursAgoIso(2, now),
      expired: isoAhead(12 * 3_600_000, now),
      priority: 6,
      weight: 60,
      excluded_models: [],
    },
    {
      id: 'kimi-demo-01.json',
      name: 'kimi-demo-01.json',
      runtime_id: 'kimi-demo-01.json',
      auth_index: 'auth_idx_kimi_01',
      provider: 'kimi',
      type: 'kimi',
      email: 'demo-kimi-01@example.invalid',
      account: 'demo-kimi-01@example.invalid',
      label: 'Kimi Staging #1',
      account_id: 'kimi_demo_01',
      plan_type: 'plus',
      status: 'disabled',
      disabled: true,
      unavailable: false,
      runtime_only: false,
      source: 'file',
      size: 1490,
      modtime: minutesAgoIso(42, now),
      created_at: daysAgoIso(9, now),
      updated_at: minutesAgoIso(42, now),
      last_refresh: hoursAgoIso(5, now),
      priority: 5,
      weight: 50,
      note: 'Auto-disabled after 401 refresh failure (pending reauth)',
      excluded_models: [],
    },
    {
      id: 'acme-cloud-demo-01.json',
      name: 'acme-cloud-demo-01.json',
      runtime_id: 'acme-cloud-demo-01.json',
      auth_index: 'auth_idx_acme_01',
      provider: 'acme-cloud',
      type: 'acme-cloud',
      email: 'demo-acme-01@example.invalid',
      account: 'demo-acme-01@example.invalid',
      label: 'Acme Cloud Team #1',
      account_id: 'acct_demo_acme_01',
      plan_type: 'team',
      status: 'active',
      disabled: false,
      unavailable: false,
      runtime_only: false,
      supports_quota: true,
      quota_provider: 'acme-cloud',
      quota_plugin_id: 'acme-cloud',
      source: 'plugin',
      size: 1640,
      modtime: minutesAgoIso(9, now),
      created_at: daysAgoIso(11, now),
      updated_at: minutesAgoIso(9, now),
      last_refresh: minutesAgoIso(45, now),
      expired: isoAhead(16 * 3_600_000, now),
      priority: 9,
      weight: 95,
      note: 'Synthetic Acme Cloud plugin provider seat (credits + drawer tab)',
      excluded_models: [],
    },
    {
      id: 'acme-cloud-demo-02.json',
      name: 'acme-cloud-demo-02.json',
      runtime_id: 'acme-cloud-demo-02.json',
      auth_index: 'auth_idx_acme_02',
      provider: 'acme-cloud',
      type: 'acme-cloud',
      email: 'demo-acme-02@example.invalid',
      account: 'demo-acme-02@example.invalid',
      label: 'Acme Cloud Sandbox #2',
      account_id: 'acct_demo_acme_02',
      plan_type: 'pro',
      status: 'active',
      disabled: false,
      unavailable: false,
      runtime_only: false,
      supports_quota: true,
      quota_provider: 'acme-cloud',
      quota_plugin_id: 'acme-cloud',
      source: 'plugin',
      size: 1590,
      modtime: minutesAgoIso(22, now),
      created_at: daysAgoIso(7, now),
      updated_at: minutesAgoIso(22, now),
      last_refresh: hoursAgoIso(2, now),
      expired: isoAhead(10 * 3_600_000, now),
      priority: 7,
      weight: 75,
      excluded_models: [],
    },
  ];

  const providerFamilies: Record<string, ProviderGroupRecord[]> = {
    claude: [
      {
        id: 'claude-grp-1',
        name: 'Anthropic Enterprise Direct',
        alias: 'Anthropic Enterprise Direct',
        'api-key': 'sk-ant-demo-0000000000000000000001a9',
        keys: [{ 'api-key': 'sk-ant-demo-0000000000000000000001a9' }],
        'base-url': 'https://api.anthropic.example.invalid',
        models: [
          { name: 'claude-sonnet-4-5', 'display-name': 'Claude Sonnet 4.5', priority: 10 },
          { name: 'claude-opus-4-1', 'display-name': 'Claude Opus 4.1', priority: 10 },
        ],
        priority: 10,
        weight: 100,
      },
    ],
    codex: [
      {
        id: 'codex-grp-1',
        name: 'OpenAI Responses Direct',
        alias: 'OpenAI Responses Direct',
        'api-key': 'sk-proj-demo-0000000000000000000002b8',
        keys: [{ 'api-key': 'sk-proj-demo-0000000000000000000002b8' }],
        'base-url': 'https://api.openai.example.invalid/v1',
        models: [
          { name: 'gpt-5.4', 'display-name': 'GPT-5.4', priority: 10 },
          { name: 'gpt-5.3-codex', 'display-name': 'GPT-5.3 Codex', priority: 10 },
        ],
        priority: 10,
        weight: 100,
      },
    ],
    gemini: [
      {
        id: 'gemini-grp-1',
        name: 'Google AI Studio Pool',
        alias: 'Google AI Studio Pool',
        'api-key': 'AIzaSyDemo000000000000000000000003c7',
        keys: [{ 'api-key': 'AIzaSyDemo000000000000000000000003c7' }],
        models: [
          { name: 'gemini-2.5-pro', 'display-name': 'Gemini 2.5 Pro', priority: 10 },
          { name: 'gemini-2.5-flash', 'display-name': 'Gemini 2.5 Flash', priority: 8 },
        ],
        priority: 9,
        weight: 90,
      },
    ],
    vertex: [
      {
        id: 'vertex-grp-1',
        name: 'GCP Vertex US-Central1',
        alias: 'GCP Vertex US-Central1',
        'api-key': 'ya29.demo_synthetic_vertex_token_04d6',
        keys: [{ 'api-key': 'ya29.demo_synthetic_vertex_token_04d6' }],
        'base-url': 'https://us-central1-aiplatform.example.invalid',
        prefix: 'vertex/',
        models: [{ name: 'claude-sonnet-4-5@20250929', alias: 'claude-sonnet-4-5' }],
        priority: 7,
        weight: 70,
      },
    ],
    'openai-compatibility': [
      {
        id: 'oai-compat-deepseek',
        name: 'DeepSeek Official Compat',
        'base-url': 'https://api.deepseek.example.invalid/v1',
        'api-key-entries': [
          { 'api-key': 'sk-deepseek-demo-00000000000005e5' },
        ],
        models: [
          { name: 'deepseek-reasoner', 'display-name': 'DeepSeek R1 Reasoner' },
          { name: 'deepseek-chat', 'display-name': 'DeepSeek V3 Chat' },
        ],
        priority: 8,
      },
      {
        id: 'oai-compat-dashscope',
        name: 'Alibaba Bailian Coding',
        'base-url': 'https://dashscope.example.invalid/compatible-mode/v1',
        'api-key-entries': [
          { 'api-key': 'sk-bailian-demo-00000000000006f4' },
        ],
        models: [{ name: 'qwen3-coder-plus', 'display-name': 'Qwen3 Coder Plus' }],
        priority: 8,
      },
    ],
    interactions: [],
    xai: [],
    meta: [],
  };

  const run1Started = now - 5 * 60_000;
  const run1Finished = run1Started + 4_200;

  return {
    credentials,
    oauthExcluded: {
      claude: ['claude-3-haiku-20240307'],
      codex: ['gpt-4o-mini-realtime-preview'],
    },
    oauthModelAlias: {
      claude: [{ name: 'claude-sonnet-4-5-20250929', alias: 'claude-sonnet-4-5', 'display-name': 'Claude Sonnet 4.5' }],
      codex: [{ name: 'codex-mini-latest', alias: 'gpt-5.3-codex', 'display-name': 'GPT-5.3 Codex' }],
    },
    oauthSessions: {},
    providerFamilies,
    v8EtagCounter: 1,
    v0Config: {
      debug: false,
      'proxy-url': '',
      'request-retry': 2,
      'quota-exceeded': {
        'switch-project': true,
        'switch-preview-model': true,
      },
      'request-log': true,
      'logging-to-file': true,
      'logs-max-total-size-mb': 128,
      'error-logs-max-files': 20,
      'ws-auth': true,
      'force-model-prefix': false,
      routing: { strategy: 'round-robin' },
      plugins: { enabled: true },
      'usage-statistics-enabled': true,
      'api-keys': ['cpamp_sk_demo_7f3a', 'cpamp_sk_demo_9c4b', 'cpamp_sk_demo_4d8e'],
    },
    configYaml: [
      '# CPAMP Embedded CPA v8 Configuration (Synthetic Demo)',
      'port: 8317',
      'auth-dir: /data/cpa/auth',
      'request-retry: 2',
      'request-log: true',
      'logging-to-file: true',
      'usage-statistics-enabled: true',
      'routing:',
      '  strategy: round-robin',
      'quota-exceeded:',
      '  switch-project: true',
      '  switch-preview-model: true',
    ].join('\n'),
    inspectionRuns: [
      {
        run: {
          id: 1,
          triggerType: 'scheduled',
          status: 'completed',
          startedAtMs: run1Started,
          finishedAtMs: run1Finished,
          totalFiles: 2,
          probeSetCount: 2,
          sampledCount: 2,
          disabledCount: 0,
          enabledCount: 2,
          deleteCount: 0,
          disableCount: 0,
          enableCount: 0,
          reauthCount: 0,
          keepCount: 2,
          createdAtMs: run1Started,
          updatedAtMs: run1Finished,
          active: false,
          cancellable: false,
        },
        results: [
          {
            id: 11,
            runId: 1,
            accountKey: 'codex:acct_demo_codex_01',
            fileName: 'codex-plus-demo-01.json',
            displayAccount: 'demo-codex-01@example.invalid',
            runtimeId: 'codex-plus-demo-01.json',
            accountSnapshot: 'demo-codex-01@example.invalid',
            authIndex: 'auth_idx_codex_01',
            accountId: 'acct_demo_codex_01',
            provider: 'codex',
            disabled: false,
            status: 'ok',
            state: 'healthy',
            action: 'keep',
            actionReason: 'Quota healthy (5h: 61%, 7d: 54%)',
            actionStatus: 'none',
            statusCode: 200,
            usedPercent: 61,
            isQuota: false,
            autoRecoverEligible: false,
            planType: 'plus',
            quotaInventoryObserved: true,
            quotaWindows: [
              {
                id: 'five-hour',
                labelKey: 'codex_quota.primary_window',
                usedPercent: 61,
                resetAtMs: now + 2 * 3_600_000,
                resetAccuracy: 'exact',
                limitWindowSeconds: 18_000,
              },
              {
                id: 'weekly',
                labelKey: 'codex_quota.secondary_window',
                usedPercent: 54,
                resetAtMs: now + 4 * 86_400_000,
                resetAccuracy: 'exact',
                limitWindowSeconds: 604_800,
              },
            ],
            createdAtMs: run1Finished,
          },
          {
            id: 12,
            runId: 1,
            accountKey: 'codex:acct_demo_codex_02',
            fileName: 'codex-team-demo-02.json',
            displayAccount: 'demo-codex-02@example.invalid',
            runtimeId: 'codex-team-demo-02.json',
            accountSnapshot: 'demo-codex-02@example.invalid',
            authIndex: 'auth_idx_codex_02',
            accountId: 'acct_demo_codex_02',
            provider: 'codex',
            disabled: false,
            status: 'quota_exhausted',
            state: 'cooldown',
            action: 'keep',
            actionReason: '5h window exhausted (100%), managed by quota cooldown worker',
            actionStatus: 'none',
            statusCode: 429,
            usedPercent: 100,
            isQuota: true,
            autoRecoverEligible: true,
            planType: 'team',
            quotaInventoryObserved: true,
            quotaWindows: [
              {
                id: 'five-hour',
                labelKey: 'codex_quota.primary_window',
                usedPercent: 100,
                resetAtMs: now + 94 * 60_000,
                resetAccuracy: 'exact',
                limitWindowSeconds: 18_000,
              },
              {
                id: 'weekly',
                labelKey: 'codex_quota.secondary_window',
                usedPercent: 79,
                resetAtMs: now + 3 * 86_400_000,
                resetAccuracy: 'exact',
                limitWindowSeconds: 604_800,
              },
            ],
            createdAtMs: run1Finished,
          },
        ],
        logs: [
          {
            id: 101,
            runId: 1,
            level: 'info',
            message: 'Sampled 2 Codex OAuth credentials (workers=4)',
            createdAtMs: run1Started + 400,
          },
          {
            id: 102,
            runId: 1,
            level: 'info',
            message: 'Inspection completed: 1 healthy, 1 cooling down (auto-recover armed)',
            createdAtMs: run1Finished,
          },
        ],
      },
    ],
    nextInspectionRunId: 2,
  };
}

let state: CredentialsAndProvidersState = createInitialCredentialsAndProvidersState();

export function resetCredentialsAndProvidersState(): void {
  state = createInitialCredentialsAndProvidersState();
}

function currentV8Etag(): string {
  return `"v8-demo-etag-${state.v8EtagCounter}"`;
}

function bumpV8Etag(): string {
  state.v8EtagCounter += 1;
  return currentV8Etag();
}

function buildQuotaWindowsForCredential(cred: DemoCredentialRecord, now: number) {
  const observedAt = now - 5 * 60_000;
  if (cred.provider === 'claude') {
    const isFirst = cred.auth_index === 'auth_idx_claude_01';
    const p5h = isFirst ? 42 : 28;
    const p7d = isFirst ? 38 : 21;
    return [
      {
        provider_window_id: 'five_hour',
        window_kind: 'five_hour',
        window_mode: 'rolling' as const,
        model_scope_kind: 'all' as const,
        source: 'response_header' as const,
        observed_at_ms: observedAt,
        boundary_accuracy: 'exact' as const,
        cycle_start_ms: now - 3 * 3_600_000,
        cycle_end_ms: now + 2 * 3_600_000,
        duration_seconds: 18_000,
        used_percent: p5h,
        remaining_percent: 100 - p5h,
        plan_type: cred.plan_type,
        stale: false,
      },
      {
        provider_window_id: 'weekly',
        window_kind: 'weekly',
        window_mode: 'rolling' as const,
        model_scope_kind: 'all' as const,
        source: 'response_header' as const,
        observed_at_ms: observedAt,
        boundary_accuracy: 'exact' as const,
        cycle_start_ms: now - 3 * 86_400_000,
        cycle_end_ms: now + 4 * 86_400_000,
        duration_seconds: 604_800,
        used_percent: p7d,
        remaining_percent: 100 - p7d,
        plan_type: cred.plan_type,
        stale: false,
      },
    ];
  }

  if (cred.provider === 'codex') {
    const isExhausted = cred.auth_index === 'auth_idx_codex_02';
    const p5h = isExhausted ? 100 : 61;
    const p7d = isExhausted ? 79 : 54;
    return [
      {
        provider_window_id: 'primary',
        window_kind: 'five_hour',
        window_mode: 'rolling' as const,
        model_scope_kind: 'all' as const,
        source: 'api_query' as const,
        observed_at_ms: observedAt,
        boundary_accuracy: 'exact' as const,
        cycle_start_ms: now - 200 * 60_000,
        cycle_end_ms: now + (isExhausted ? 94 * 60_000 : 120 * 60_000),
        duration_seconds: 18_000,
        used_percent: p5h,
        remaining_percent: 100 - p5h,
        plan_type: cred.plan_type,
        reset_credits_available: isExhausted ? 0 : 2,
        stale: false,
      },
      {
        provider_window_id: 'secondary',
        window_kind: 'weekly',
        window_mode: 'rolling' as const,
        model_scope_kind: 'all' as const,
        source: 'api_query' as const,
        observed_at_ms: observedAt,
        boundary_accuracy: 'exact' as const,
        cycle_start_ms: now - 4 * 86_400_000,
        cycle_end_ms: now + 3 * 86_400_000,
        duration_seconds: 604_800,
        used_percent: p7d,
        remaining_percent: 100 - p7d,
        plan_type: cred.plan_type,
        stale: false,
      },
    ];
  }

  if (cred.provider === 'acme-cloud') {
    const isSecond = cred.auth_index === 'auth_idx_acme_02';
    const p5h = isSecond ? 59 : 18;
    const p7d = isSecond ? 44 : 9;
    return [
      {
        provider_window_id: 'five_hour',
        window_kind: 'five_hour',
        window_mode: 'rolling' as const,
        model_scope_kind: 'all' as const,
        source: 'api_query' as const,
        observed_at_ms: observedAt,
        boundary_accuracy: 'exact' as const,
        cycle_start_ms: now - 120 * 60_000,
        cycle_end_ms: now + (isSecond ? 85 * 60_000 : 165 * 60_000),
        duration_seconds: 18_000,
        used_percent: p5h,
        remaining_percent: 100 - p5h,
        plan_type: cred.plan_type,
        stale: false,
      },
      {
        provider_window_id: 'weekly',
        window_kind: 'weekly',
        window_mode: 'rolling' as const,
        model_scope_kind: 'all' as const,
        source: 'api_query' as const,
        observed_at_ms: observedAt,
        boundary_accuracy: 'exact' as const,
        cycle_start_ms: now - 3 * 86_400_000,
        cycle_end_ms: now + 4 * 86_400_000,
        duration_seconds: 604_800,
        used_percent: p7d,
        remaining_percent: 100 - p7d,
        plan_type: cred.plan_type,
        stale: false,
      },
    ];
  }

  const defaultUsed = cred.disabled ? 96 : 34;
  return [
    {
      provider_window_id: 'daily',
      window_kind: 'rolling_24h',
      window_mode: 'rolling' as const,
      model_scope_kind: 'all' as const,
      source: 'api_query' as const,
      observed_at_ms: observedAt,
      boundary_accuracy: 'derived' as const,
      cycle_start_ms: now - 10 * 3_600_000,
      cycle_end_ms: now + 14 * 3_600_000,
      duration_seconds: 86_400,
      used_percent: defaultUsed,
      remaining_percent: 100 - defaultUsed,
      plan_type: cred.plan_type,
      stale: false,
    },
  ];
}

function buildV0MergedConfig() {
  return {
    ...cloneData(state.v0Config),
    'gemini-api-key': cloneData(state.providerFamilies.gemini ?? []),
    'claude-api-key': cloneData(state.providerFamilies.claude ?? []),
    'codex-api-key': cloneData(state.providerFamilies.codex ?? []),
    'vertex-api-key': cloneData(state.providerFamilies.vertex ?? []),
    'openai-compatibility': cloneData(state.providerFamilies['openai-compatibility'] ?? []),
    'xai-api-key': cloneData(state.providerFamilies.xai ?? []),
    'meta-api-key': cloneData(state.providerFamilies.meta ?? []),
    'interactions-api-key': cloneData(state.providerFamilies.interactions ?? []),
    'oauth-excluded-models': cloneData(state.oauthExcluded),
    'oauth-model-alias': cloneData(state.oauthModelAlias),
  };
}

function buildV8ConfigPayload() {
  return {
    observability: {
      logs: {
        debug: state.v0Config.debug,
        'request-log': state.v0Config['request-log'],
        'logging-to-file': state.v0Config['logging-to-file'],
        'logs-max-total-size-mb': state.v0Config['logs-max-total-size-mb'],
        'error-logs-max-files': state.v0Config['error-logs-max-files'],
      },
      usage: {
        'usage-statistics-enabled': state.v0Config['usage-statistics-enabled'],
      },
    },
    routing: {
      strategy: state.v0Config.routing.strategy,
      'force-model-prefix': state.v0Config['force-model-prefix'],
      retry: {
        'request-retry': state.v0Config['request-retry'],
      },
      'quota-exceeded': cloneData(state.v0Config['quota-exceeded']),
    },
    requests: {
      'proxy-url': state.v0Config['proxy-url'],
    },
    oauth: {
      providers: {
        aistudio: {
          'ws-auth': state.v0Config['ws-auth'],
        },
      },
      'excluded-models': cloneData(state.oauthExcluded),
      'model-alias': cloneData(state.oauthModelAlias),
    },
    access: {
      'api-keys': [...state.v0Config['api-keys']],
    },
    plugins: cloneData(state.v0Config.plugins),
    'api-keys': cloneData(state.providerFamilies),
  };
}

export function createCredentialsAndProvidersHandlers(): RequestHandler[] {
  const v0ProviderSections: Array<[string, string]> = [
    ['gemini-api-key', 'gemini'],
    ['claude-api-key', 'claude'],
    ['codex-api-key', 'codex'],
    ['vertex-api-key', 'vertex'],
    ['xai-api-key', 'xai'],
    ['meta-api-key', 'meta'],
    ['interactions-api-key', 'interactions'],
    ['openai-compatibility', 'openai-compatibility'],
  ];

  const v0ProviderHandlers: RequestHandler[] = v0ProviderSections.flatMap(([section, family]) => [
    http.get(cpampUrl(`/v0/management/${section}`), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk(
        { [section]: cloneData(state.providerFamilies[family] ?? []) },
        200,
        CPA_MANAGEMENT_HEADERS
      );
    }),
    http.put(cpampUrl(`/v0/management/${section}`), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<ProviderGroupRecord[] | Record<string, ProviderGroupRecord[]>>(request);
      const list = Array.isArray(body) ? body : (body[section] ?? []);
      state.providerFamilies[family] = cloneData(list);
      bumpV8Etag();
      return jsonOk({ status: 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.patch(cpampUrl(`/v0/management/${section}`), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<{ index?: number; value?: ProviderGroupRecord }>(request);
      const list = state.providerFamilies[family] ?? [];
      if (typeof body.index === 'number' && body.value && list[body.index]) {
        list[body.index] = cloneData(body.value);
      }
      bumpV8Etag();
      return jsonOk({ status: 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.delete(cpampUrl(`/v0/management/${section}`), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const url = new URL(request.url);
      const idx = url.searchParams.get('index');
      const apiKey = url.searchParams.get('api-key');
      const name = url.searchParams.get('name');
      const list = state.providerFamilies[family] ?? [];
      if (idx !== null) {
        const n = Number(idx);
        if (Number.isInteger(n) && n >= 0 && n < list.length) {
          list.splice(n, 1);
        }
      } else if (apiKey) {
        state.providerFamilies[family] = list.filter((item) => item['api-key'] !== apiKey);
      } else if (name) {
        state.providerFamilies[family] = list.filter((item) => item.name !== name);
      }
      bumpV8Etag();
      return jsonOk({ status: 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
    }),
  ]);

  return [
    // Credentials (CPA v8 + v0 auth-files)
    http.get(cpampUrl('/v8/management/credentials'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk(
        { files: cloneData(state.credentials) },
        200,
        { ...CPA_MANAGEMENT_HEADERS, ETag: currentV8Etag() }
      );
    }),
    http.get(cpampUrl('/v0/management/auth-files'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk({ files: cloneData(state.credentials) }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    ...[
      cpampUrl('/v8/management/credentials/status'),
      cpampUrl('/v0/management/auth-files/status'),
    ].map((endpoint) =>
      http.patch(endpoint, async ({ request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        const body = await readJsonBody<{ name?: string; disabled?: boolean }>(request);
        const name = String(body.name ?? '').trim();
        const target = state.credentials.find(
          (c) => c.name === name || c.id === name || c.runtime_id === name
        );
        if (!target) {
          return jsonError(404, 'not_found', `Credential ${name} not found`);
        }
        target.disabled = Boolean(body.disabled);
        target.status = target.disabled ? 'disabled' : 'active';
        target.updated_at = new Date().toISOString();
        return jsonOk({ status: 'ok', disabled: target.disabled }, 200, CPA_MANAGEMENT_HEADERS);
      })
    ),
    ...[
      cpampUrl('/v8/management/credentials/fields'),
      cpampUrl('/v0/management/auth-files/fields'),
    ].map((endpoint) =>
      http.patch(endpoint, async ({ request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        const body = await readJsonBody<{
          name?: string;
          auth_index?: string;
          note?: string;
          priority?: number;
          weight?: number;
        }>(request);
        const target = state.credentials.find(
          (c) => c.name === body.name || c.auth_index === body.auth_index
        );
        if (target) {
          if (typeof body.note === 'string') target.note = body.note;
          if (typeof body.priority === 'number') target.priority = body.priority;
          if (typeof body.weight === 'number') target.weight = body.weight;
          target.updated_at = new Date().toISOString();
        }
        return jsonOk({ status: 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
      })
    ),
    ...[cpampUrl('/v8/management/credentials'), cpampUrl('/v0/management/auth-files')].map(
      (endpoint) =>
        http.post(endpoint, ({ request }) => {
          const denied = requireDemoAuth(request);
          if (denied) return denied;
          const idx = state.credentials.length + 1;
          const filename = `uploaded-demo-${idx}.json`;
          const nowIso = new Date().toISOString();
          state.credentials.unshift({
            id: filename,
            name: filename,
            runtime_id: filename,
            auth_index: `auth_idx_upload_${idx}`,
            provider: 'codex',
            type: 'codex',
            email: `demo-uploaded-${idx}@example.invalid`,
            account: `demo-uploaded-${idx}@example.invalid`,
            label: `Uploaded Demo #${idx}`,
            account_id: `acct_demo_upload_${idx}`,
            plan_type: 'plus',
            status: 'active',
            disabled: false,
            unavailable: false,
            runtime_only: false,
            source: 'file',
            size: 1820,
            modtime: nowIso,
            created_at: nowIso,
            updated_at: nowIso,
            last_refresh: nowIso,
            priority: 10,
            weight: 100,
            excluded_models: [],
          });
          return jsonOk(
            { status: 'ok', uploaded: 1, files: [filename], failed: [] },
            200,
            CPA_MANAGEMENT_HEADERS
          );
        })
    ),
    ...[cpampUrl('/v8/management/credentials'), cpampUrl('/v0/management/auth-files')].map(
      (endpoint) =>
        http.delete(endpoint, ({ request }) => {
          const denied = requireDemoAuth(request);
          if (denied) return denied;
          const url = new URL(request.url);
          const name = url.searchParams.get('name');
          const all = url.searchParams.get('all') === 'true';
          if (all) {
            const deleted = state.credentials.map((c) => c.name);
            state.credentials = [];
            return jsonOk(
              { status: 'ok', deleted: deleted.length, files: deleted, failed: [] },
              200,
              CPA_MANAGEMENT_HEADERS
            );
          }
          if (name) {
            const before = state.credentials.length;
            state.credentials = state.credentials.filter((c) => c.name !== name && c.id !== name);
            return jsonOk(
              {
                status: 'ok',
                deleted: before - state.credentials.length,
                files: before !== state.credentials.length ? [name] : [],
                failed: [],
              },
              200,
              CPA_MANAGEMENT_HEADERS
            );
          }
          return jsonOk(
            { status: 'ok', deleted: 0, files: [], failed: [] },
            200,
            CPA_MANAGEMENT_HEADERS
          );
        })
    ),
    ...[
      cpampUrl('/v8/management/credentials/download'),
      cpampUrl('/v0/management/auth-files/download'),
    ].map((endpoint) =>
      http.get(endpoint, ({ request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        const url = new URL(request.url);
        const name = url.searchParams.get('name') ?? 'demo-credential.json';
        const target = state.credentials.find((c) => c.name === name);
        return jsonOk(
          {
            type: target?.provider ?? 'codex',
            email: target?.email ?? 'demo@example.invalid',
            synthetic_demo_only: true,
            token_redacted: 'SYNTHETIC_DEMO_CREDENTIAL_DO_NOT_USE',
          },
          200,
          CPA_MANAGEMENT_HEADERS
        );
      })
    ),
    ...[
      cpampUrl('/v8/management/credentials/models'),
      cpampUrl('/v0/management/auth-files/models'),
    ].map((endpoint) =>
      http.get(endpoint, ({ request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        return jsonOk({ models: DEMO_MODELS_CATALOG }, 200, CPA_MANAGEMENT_HEADERS);
      })
    ),
    ...[
      cpampUrl('/v8/management/routing/model-definitions/:channel'),
      cpampUrl('/v0/management/model-definitions/:channel'),
    ].map((endpoint) =>
      http.get(endpoint, ({ request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        return jsonOk({ models: DEMO_MODELS_CATALOG }, 200, CPA_MANAGEMENT_HEADERS);
      })
    ),
    ...[
      cpampUrl('/v8/management/routing/cooldown/reset'),
      cpampUrl('/v0/management/reset-quota'),
    ].map((endpoint) =>
      http.post(endpoint, async ({ request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        const body = await readJsonBody<{ auth_index?: string }>(request);
        const authIdx = String(body.auth_index ?? '');
        const target = state.credentials.find((c) => c.auth_index === authIdx);
        if (target && target.status === 'cooling') {
          target.status = 'active';
        }
        return jsonOk(
          { status: 'ok', auth_index: authIdx, models: ['gpt-5.3-codex'] },
          200,
          CPA_MANAGEMENT_HEADERS
        );
      })
    ),

    // OAuth Excluded Models & Model Alias (v8 + v0)
    http.get(cpampUrl('/v8/management/config/oauth/excluded-models'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk(cloneData(state.oauthExcluded), 200, {
        ...CPA_MANAGEMENT_HEADERS,
        ETag: currentV8Etag(),
      });
    }),
    http.put(cpampUrl('/v8/management/config/oauth/excluded-models'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<Record<string, string[]>>(request);
      state.oauthExcluded = cloneData(body);
      return jsonOk(cloneData(state.oauthExcluded), 200, {
        ...CPA_MANAGEMENT_HEADERS,
        ETag: bumpV8Etag(),
      });
    }),
    http.put(
      cpampUrl('/v8/management/config/oauth/excluded-models/:provider'),
      async ({ params, request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        const provider = decodeURIComponent(String(params.provider ?? ''));
        const body = await readJsonBody<string[] | { models?: string[] }>(request);
        if (provider) {
          state.oauthExcluded[provider] = Array.isArray(body)
            ? [...body]
            : Array.isArray(body.models)
              ? [...body.models]
              : [];
        }
        return jsonOk(state.oauthExcluded[provider] ?? [], 200, {
          ...CPA_MANAGEMENT_HEADERS,
          ETag: bumpV8Etag(),
        });
      }
    ),
    http.delete(
      cpampUrl('/v8/management/config/oauth/excluded-models/:provider'),
      ({ params, request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        const provider = decodeURIComponent(String(params.provider ?? ''));
        if (provider) delete state.oauthExcluded[provider];
        return jsonOk({ status: 'ok' }, 200, {
          ...CPA_MANAGEMENT_HEADERS,
          ETag: bumpV8Etag(),
        });
      }
    ),
    http.get(cpampUrl('/v0/management/oauth-excluded-models'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk({ 'oauth-excluded-models': cloneData(state.oauthExcluded) }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.patch(cpampUrl('/v0/management/oauth-excluded-models'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<{ provider?: string; models?: string[] }>(request);
      if (body.provider) {
        state.oauthExcluded[body.provider] = Array.isArray(body.models) ? [...body.models] : [];
      }
      return jsonOk({ status: 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.put(cpampUrl('/v0/management/oauth-excluded-models'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<Record<string, string[]>>(request);
      state.oauthExcluded = cloneData(body);
      return jsonOk({ status: 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.delete(cpampUrl('/v0/management/oauth-excluded-models'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const provider = new URL(request.url).searchParams.get('provider');
      if (provider) delete state.oauthExcluded[provider];
      return jsonOk({ status: 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.get(cpampUrl('/v8/management/config/oauth/model-alias'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk(cloneData(state.oauthModelAlias), 200, {
        ...CPA_MANAGEMENT_HEADERS,
        ETag: currentV8Etag(),
      });
    }),
    http.put(
      cpampUrl('/v8/management/config/oauth/model-alias/:channel'),
      async ({ params, request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        const ch = decodeURIComponent(String(params.channel ?? ''));
        const body = await readJsonBody<
          | Array<{ name: string; alias: string; 'display-name'?: string }>
          | { aliases?: Array<{ name: string; alias: string; 'display-name'?: string }> }
        >(request);
        const aliases = Array.isArray(body) ? body : (body.aliases ?? []);
        if (ch) {
          if (aliases.length === 0) {
            delete state.oauthModelAlias[ch];
          } else {
            state.oauthModelAlias[ch] = cloneData(aliases);
          }
        }
        return jsonOk(state.oauthModelAlias[ch] ?? [], 200, {
          ...CPA_MANAGEMENT_HEADERS,
          ETag: bumpV8Etag(),
        });
      }
    ),
    http.delete(
      cpampUrl('/v8/management/config/oauth/model-alias/:channel'),
      ({ params, request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        const ch = decodeURIComponent(String(params.channel ?? ''));
        if (ch) delete state.oauthModelAlias[ch];
        return jsonOk({ status: 'ok' }, 200, {
          ...CPA_MANAGEMENT_HEADERS,
          ETag: bumpV8Etag(),
        });
      }
    ),
    http.get(cpampUrl('/v0/management/oauth-model-alias'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk({ 'oauth-model-alias': cloneData(state.oauthModelAlias) }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.patch(cpampUrl('/v0/management/oauth-model-alias'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<{
        channel?: string;
        aliases?: Array<{ name: string; alias: string; 'display-name'?: string }>;
      }>(request);
      if (body.channel) {
        if (!body.aliases || body.aliases.length === 0) {
          delete state.oauthModelAlias[body.channel];
        } else {
          state.oauthModelAlias[body.channel] = cloneData(body.aliases);
        }
      }
      return jsonOk({ status: 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.delete(cpampUrl('/v0/management/oauth-model-alias'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const ch = new URL(request.url).searchParams.get('channel');
      if (ch) delete state.oauthModelAlias[ch];
      return jsonOk({ status: 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
    }),

    // Quota Snapshots & API-Call Proxy
    http.get(cpampUrl('/v0/management/quota-snapshots'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const now = nowMs();
      return jsonOk({
        generated_at_ms: now,
        items: state.credentials.map((cred) => ({
          row_key: cred.id,
          account_key: `${cred.provider}:${cred.account_id ?? cred.project_id ?? cred.email}`,
          provider: cred.provider,
          windows: buildQuotaWindowsForCredential(cred, now),
        })),
      });
    }),
    http.post(cpampUrl('/v0/management/quota-snapshots'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<{
        entries?: Array<{ row_key?: string; provider: string; windows?: unknown[] }>;
      }>(request);
      const now = nowMs();
      return jsonOk({
        observed_at_ms: now,
        items: (body.entries ?? []).map((entry, idx) => ({
          row_key: entry.row_key,
          account_key: `${entry.provider}:demo_${idx}`,
          provider: entry.provider,
          inserted_count: entry.windows?.length ?? 1,
        })),
      });
    }),
    http.post(cpampUrl('/v0/management/quota-snapshots/query'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<{
        accounts?: Array<{
          row_key: string;
          provider: string;
          account?: {
            auth_file_snapshot?: string;
            auth_index?: string;
            account_snapshot?: string;
          };
        }>;
      }>(request);
      const now = nowMs();
      const items = (body.accounts ?? []).map((reqAcc) => {
        const matched =
          state.credentials.find(
            (c) =>
              c.name === reqAcc.account?.auth_file_snapshot ||
              c.auth_index === reqAcc.account?.auth_index ||
              c.email === reqAcc.account?.account_snapshot
          ) ??
          state.credentials.find((c) => c.provider === reqAcc.provider) ??
          state.credentials[0];
        return {
          row_key: reqAcc.row_key,
          account_key: `${reqAcc.provider}:${matched?.account_id ?? matched?.email ?? reqAcc.row_key}`,
          provider: reqAcc.provider,
          windows: matched ? buildQuotaWindowsForCredential(matched, now) : [],
        };
      });
      return jsonOk({ generated_at_ms: now, items });
    }),
    ...[
      cpampUrl('/v8/management/requests/api-call'),
      cpampUrl('/v8/management/api-call'),
      cpampUrl('/v0/management/api-call'),
    ].map((endpoint) =>
      http.post(endpoint, async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const reqBody = await readJsonBody<{
        url?: string;
        auth_index?: string;
        authIndex?: string;
      }>(request);
      const targetUrl = String(reqBody.url ?? '');
      const authIndex = String(reqBody.authIndex ?? reqBody.auth_index ?? '');
      const now = nowMs();
      const dateHeader = new Date(now).toUTCString();
      const baseHeader = { 'content-type': ['application/json'], date: [dateHeader] };

      let payload: unknown;
      if (targetUrl.includes('/api/oauth/profile')) {
        const isTeam = authIndex === 'auth_idx_claude_02';
        payload = isTeam
          ? {
              account: { has_claude_pro: false, has_claude_max: false },
              organization: { organization_type: 'claude_team', subscription_status: 'active' },
            }
          : {
              account: { has_claude_pro: true, has_claude_max: false },
              organization: { organization_type: 'personal', subscription_status: 'active' },
            };
      } else if (targetUrl.includes('/api/oauth/usage')) {
        const isTeam = authIndex === 'auth_idx_claude_02';
        payload = {
          five_hour: {
            utilization: isTeam ? 84 : 42,
            resets_at: new Date(now + (isTeam ? 78 * 60_000 : 145 * 60_000)).toISOString(),
          },
          seven_day: {
            utilization: isTeam ? 68 : 38,
            resets_at: new Date(now + (isTeam ? 3 * 86_400_000 : 4 * 86_400_000)).toISOString(),
          },
          seven_day_sonnet: {
            utilization: isTeam ? 72 : 51,
            resets_at: new Date(now + 4 * 86_400_000).toISOString(),
          },
        };
      } else if (targetUrl.includes(':loadCodeAssist')) {
        payload = {
          paidTier: { id: 'g1-pro-tier', name: 'Google AI Pro' },
          currentTier: { id: 'g1-pro-tier', name: 'Google AI Pro' },
        };
      } else if (
        targetUrl.includes(':retrieveUserQuotaSummary') ||
        targetUrl.includes(':fetchAvailableModels')
      ) {
        payload = {
          models: {
            'claude-sonnet-4-6': {
              displayName: 'Claude Sonnet 4.6',
              quotaInfo: {
                remainingFraction: 0.64,
                resetTime: new Date(now + 135 * 60_000).toISOString(),
              },
            },
            'gemini-3-pro-high': {
              displayName: 'Gemini 3 Pro',
              quotaInfo: {
                remainingFraction: 0.78,
                resetTime: new Date(now + 190 * 60_000).toISOString(),
              },
            },
            'gemini-2.5-flash': {
              displayName: 'Gemini 2.5 Flash',
              quotaInfo: {
                remainingFraction: 0.88,
                resetTime: new Date(now + 220 * 60_000).toISOString(),
              },
            },
          },
        };
      } else if (targetUrl.includes('/coding/v1/usages')) {
        payload = {
          usage: {
            used: 312,
            limit: 400,
            resetTime: new Date(now + 2 * 86_400_000).toISOString(),
          },
          limits: [
            {
              window: { duration: 5, timeUnit: 'TIME_UNIT_HOUR' },
              detail: {
                used: 68,
                limit: 100,
                resetTime: new Date(now + 95 * 60_000).toISOString(),
              },
            },
          ],
        };
      } else if (targetUrl.includes('/rate-limit-reset-credits')) {
        const isExhausted = authIndex === 'auth_idx_codex_02';
        payload = {
          available_count: isExhausted ? 0 : 2,
          credits: isExhausted
            ? []
            : [
                {
                  id: 'rc_demo_01',
                  status: 'available',
                  expires_at: new Date(now + 14 * 86_400_000).toISOString(),
                },
                {
                  id: 'rc_demo_02',
                  status: 'available',
                  expires_at: new Date(now + 21 * 86_400_000).toISOString(),
                },
              ],
        };
      } else {
        const isExhausted = authIndex === 'auth_idx_codex_02';
        payload = {
          plan_type: isExhausted ? 'team' : 'plus',
          rate_limit: {
            allowed: !isExhausted,
            limit_reached: isExhausted,
            primary_window: {
              used_percent: isExhausted ? 100 : 61,
              limit_window_seconds: 18_000,
              reset_at: Math.floor((now + (isExhausted ? 94 * 60_000 : 120 * 60_000)) / 1000),
            },
            secondary_window: {
              used_percent: isExhausted ? 79 : 54,
              limit_window_seconds: 604_800,
              reset_at: Math.floor((now + (isExhausted ? 3 * 86_400_000 : 4 * 86_400_000)) / 1000),
            },
          },
          rate_limit_reset_credits: {
            available_count: isExhausted ? 0 : 2,
          },
        };
      }

      return jsonOk(
        {
          status_code: 200,
          header: baseHeader,
          body: JSON.stringify(payload),
        },
        200,
        CPA_MANAGEMENT_HEADERS
      );
    })),

    // Codex Inspection
    http.get(cpampUrl('/v0/management/codex-inspection/runs'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk({ items: state.inspectionRuns.map((r) => cloneData(r.run)) });
    }),
    http.get(cpampUrl('/v0/management/codex-inspection/runs/:id'), ({ params, request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const id = Number(params.id);
      const found = state.inspectionRuns.find((r) => r.run.id === id) ?? state.inspectionRuns[0];
      if (!found) {
        return jsonError(404, 'not_found', 'Inspection run not found');
      }
      return jsonOk(cloneData(found));
    }),
    http.post(cpampUrl('/v0/management/codex-inspection/run'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const now = nowMs();
      const id = state.nextInspectionRunId++;
      const template = cloneData(state.inspectionRuns[0]);
      template.run.id = id;
      template.run.triggerType = 'manual';
      template.run.startedAtMs = now - 850;
      template.run.finishedAtMs = now;
      template.run.createdAtMs = now - 850;
      template.run.updatedAtMs = now;
      template.results = template.results.map((res, idx) => ({
        ...res,
        id: id * 100 + idx + 1,
        runId: id,
        createdAtMs: now,
      }));
      template.logs = [
        {
          id: id * 100 + 1,
          runId: id,
          level: 'info',
          message: 'Manual synthetic Codex inspection completed across 2 credentials.',
          createdAtMs: now,
        },
      ];
      state.inspectionRuns.unshift(template);
      return jsonOk(cloneData(template));
    }),
    http.post(cpampUrl('/v0/management/codex-inspection/runs/:id/cancel'), ({ params, request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const id = Number(params.id);
      const found = state.inspectionRuns.find((r) => r.run.id === id) ?? state.inspectionRuns[0];
      return jsonOk(cloneData(found));
    }),
    http.post(cpampUrl('/v0/management/codex-inspection/runs/:id/actions'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<{ resultIds?: number[] }>(request);
      return jsonOk({
        outcomes: (body.resultIds ?? []).map((resultId) => ({
          resultId,
          fileName: 'codex-team-demo-02.json',
          displayAccount: 'demo-codex-02@example.invalid',
          action: 'keep',
          status: 'applied',
          success: true,
        })),
      });
    }),

    // OAuth & SIWC Simulation (v8 + v0)
    http.get(cpampUrl('/v8/management/oauth/auth-url'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const url = new URL(request.url);
      const provider = (url.searchParams.get('provider') ?? 'codex').trim() || 'codex';
      const stateToken = `demo_oauth_${provider}_${Date.now()}`;
      state.oauthSessions[stateToken] = { provider, status: 'ok', createdAtMs: nowMs() };
      const isDevice = provider === 'acme-cloud' || provider === 'qwen';
      return jsonOk(
        {
          status: 'ok',
          url: isDevice
            ? `https://auth.example.invalid/device?user_code=ACME-7K9P&state=${stateToken}&demo=1`
            : `https://auth.example.invalid/oauth/${provider}?state=${stateToken}&demo=1`,
          state: stateToken,
          ...(isDevice
            ? {
                user_code: 'ACME-7K9P',
                verification_uri: 'https://auth.example.invalid/device',
                verification_uri_complete: `https://auth.example.invalid/device?user_code=ACME-7K9P&state=${stateToken}&demo=1`,
                expires_in: 600,
                interval: 5,
              }
            : {}),
        },
        200,
        CPA_MANAGEMENT_HEADERS
      );
    }),
    http.post(cpampUrl('/v8/management/oauth/siwc/bind'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<{ name?: string }>(request);
      const stateToken = `demo_siwc_${Date.now()}`;
      state.oauthSessions[stateToken] = { provider: 'claude', status: 'ok', createdAtMs: nowMs() };
      return jsonOk(
        {
          status: 'ok',
          state: stateToken,
          url: `https://auth.example.invalid/siwc/authorize?state=${stateToken}&seat=${encodeURIComponent(body.name ?? 'demo')}`,
        },
        200,
        CPA_MANAGEMENT_HEADERS
      );
    }),
    http.get(cpampUrl('/v8/management/oauth/status'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const st = new URL(request.url).searchParams.get('state') ?? '';
      const sess = state.oauthSessions[st];
      return jsonOk({ status: sess?.status ?? 'ok', state: st }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.post(cpampUrl('/v8/management/oauth/callback'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk({ status: 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.delete(cpampUrl('/v8/management/oauth/session'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const st = new URL(request.url).searchParams.get('state') ?? '';
      delete state.oauthSessions[st];
      return jsonOk({ status: 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.get(cpampUrl('/v0/management/:providerAuthUrl'), ({ params, request }) => {
      const seg = String(params.providerAuthUrl ?? '');
      if (!seg.endsWith('-auth-url')) return;
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const provider = seg.slice(0, -'-auth-url'.length);
      const stateToken = `demo_oauth_${provider}_${Date.now()}`;
      state.oauthSessions[stateToken] = { provider, status: 'ok', createdAtMs: nowMs() };
      return jsonOk(
        {
          status: 'ok',
          url: `https://auth.example.invalid/oauth/${provider}?state=${stateToken}&demo=1`,
          state: stateToken,
        },
        200,
        CPA_MANAGEMENT_HEADERS
      );
    }),
    http.get(cpampUrl('/v0/management/get-auth-status'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const st = new URL(request.url).searchParams.get('state') ?? '';
      const sess = state.oauthSessions[st];
      return jsonOk({ status: sess?.status ?? 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.post(cpampUrl('/v0/management/oauth-callback'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk({ status: 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.delete(cpampUrl('/v0/management/oauth-session'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const st = new URL(request.url).searchParams.get('state') ?? '';
      delete state.oauthSessions[st];
      return jsonOk({ status: 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
    }),

    // AI Providers (CPA v8 + v0), Models & Config
    http.get(cpampUrl('/v8/management/config/api-keys'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk(
        cloneData(state.providerFamilies),
        200,
        { ...CPA_MANAGEMENT_HEADERS, ETag: currentV8Etag() }
      );
    }),
    http.get(cpampUrl('/v8/management/config/api-keys/:family'), ({ params, request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const family = String(params.family ?? '');
      const groups = state.providerFamilies[family];
      if (!groups) {
        return jsonError(404, 'not_found', `Unknown provider family: ${family}`);
      }
      return jsonOk(
        cloneData(groups),
        200,
        { ...CPA_MANAGEMENT_HEADERS, ETag: currentV8Etag() }
      );
    }),
    http.put(cpampUrl('/v8/management/config/api-keys/:family'), async ({ params, request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const family = String(params.family ?? '');
      const body = await readJsonBody<ProviderGroupRecord[] | { groups?: ProviderGroupRecord[] }>(request);
      const nextGroups = Array.isArray(body) ? body : (body.groups ?? []);
      state.providerFamilies[family] = nextGroups.map((g, idx) => ({
        ...g,
        id: g.id || `${family}-grp-${idx + 1}-${sha256HexSync(JSON.stringify(g)).slice(0, 6)}`,
      }));
      const nextEtag = bumpV8Etag();
      return jsonOk(
        cloneData(state.providerFamilies[family]),
        200,
        { ...CPA_MANAGEMENT_HEADERS, ETag: nextEtag }
      );
    }),
    ...v0ProviderHandlers,

    // Models & Refresh
    http.post(cpampUrl('/v8/management/models/refresh'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk(
        { status: 'ok', refreshed: DEMO_MODELS_CATALOG.length, data: DEMO_MODELS_CATALOG },
        200,
        CPA_MANAGEMENT_HEADERS
      );
    }),
    http.get(cpampUrl('/v1/models'), () =>
      jsonOk({
        object: 'list',
        data: DEMO_MODELS_CATALOG.map((m) => ({
          id: m.id,
          object: 'model',
          created: 1_760_000_000,
          owned_by: m.owned_by,
          display_name: m.display_name,
        })),
      })
    ),
    http.get(cpampUrl('/models'), () =>
      jsonOk({
        object: 'list',
        data: DEMO_MODELS_CATALOG.map((m) => ({
          id: m.id,
          object: 'model',
          created: 1_760_000_000,
          owned_by: m.owned_by,
          display_name: m.display_name,
        })),
      })
    ),

    // CPA v8 & v0 config, config.yaml & leaf settings
    http.get(cpampUrl('/v8/management/config'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk(buildV8ConfigPayload(), 200, {
        ...CPA_MANAGEMENT_HEADERS,
        ETag: currentV8Etag(),
      });
    }),
    http.get(cpampUrl('/v8/management/config.yaml'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return textOk(state.configYaml, 'application/yaml; charset=utf-8', 200, {
        ...CPA_MANAGEMENT_HEADERS,
        ETag: currentV8Etag(),
      });
    }),
    http.put(cpampUrl('/v8/management/config.yaml'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      state.configYaml = await request.text();
      return jsonOk({ status: 'ok' }, 200, {
        ...CPA_MANAGEMENT_HEADERS,
        ETag: bumpV8Etag(),
      });
    }),
    http.get(cpampUrl('/v8/management/config/access/api-keys'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk([...state.v0Config['api-keys']], 200, {
        ...CPA_MANAGEMENT_HEADERS,
        ETag: currentV8Etag(),
      });
    }),
    http.put(cpampUrl('/v8/management/config/access/api-keys'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const keys = await readJsonBody<string[]>(request);
      if (Array.isArray(keys)) state.v0Config['api-keys'] = [...keys];
      return jsonOk([...state.v0Config['api-keys']], 200, {
        ...CPA_MANAGEMENT_HEADERS,
        ETag: bumpV8Etag(),
      });
    }),
    http.put(cpampUrl('/v8/management/config/observability/logs/debug'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const val = await readJsonBody<boolean | { value?: boolean }>(request);
      state.v0Config.debug = typeof val === 'boolean' ? val : Boolean(val.value);
      return jsonOk(state.v0Config.debug, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.put(
      cpampUrl('/v8/management/config/observability/logs/request-log'),
      async ({ request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        const val = await readJsonBody<boolean | { value?: boolean }>(request);
        state.v0Config['request-log'] = typeof val === 'boolean' ? val : Boolean(val.value);
        return jsonOk(state.v0Config['request-log'], 200, CPA_MANAGEMENT_HEADERS);
      }
    ),
    http.put(
      cpampUrl('/v8/management/config/observability/logs/logging-to-file'),
      async ({ request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        const val = await readJsonBody<boolean | { value?: boolean }>(request);
        state.v0Config['logging-to-file'] = typeof val === 'boolean' ? val : Boolean(val.value);
        return jsonOk(state.v0Config['logging-to-file'], 200, CPA_MANAGEMENT_HEADERS);
      }
    ),
    http.get(
      cpampUrl('/v8/management/config/observability/logs/logs-max-total-size-mb'),
      ({ request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        return jsonOk(state.v0Config['logs-max-total-size-mb'], 200, CPA_MANAGEMENT_HEADERS);
      }
    ),
    http.put(
      cpampUrl('/v8/management/config/observability/logs/logs-max-total-size-mb'),
      async ({ request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        const val = await readJsonBody<number | { value?: number }>(request);
        const n = typeof val === 'number' ? val : Number(val.value);
        if (Number.isFinite(n)) state.v0Config['logs-max-total-size-mb'] = n;
        return jsonOk(state.v0Config['logs-max-total-size-mb'], 200, CPA_MANAGEMENT_HEADERS);
      }
    ),
    http.get(
      cpampUrl('/v8/management/config/observability/logs/error-logs-max-files'),
      ({ request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        return jsonOk(state.v0Config['error-logs-max-files'], 200, CPA_MANAGEMENT_HEADERS);
      }
    ),
    http.put(
      cpampUrl('/v8/management/config/observability/logs/error-logs-max-files'),
      async ({ request }) => {
        const denied = requireDemoAuth(request);
        if (denied) return denied;
        const val = await readJsonBody<number | { value?: number }>(request);
        const n = typeof val === 'number' ? val : Number(val.value);
        if (Number.isFinite(n)) state.v0Config['error-logs-max-files'] = n;
        return jsonOk(state.v0Config['error-logs-max-files'], 200, CPA_MANAGEMENT_HEADERS);
      }
    ),
    http.put(cpampUrl('/v8/management/config/requests/proxy-url'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const val = await readJsonBody<string | { value?: string }>(request);
      state.v0Config['proxy-url'] = typeof val === 'string' ? val : String(val.value ?? '');
      return jsonOk(state.v0Config['proxy-url'], 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.delete(cpampUrl('/v8/management/config/requests/proxy-url'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      state.v0Config['proxy-url'] = '';
      return jsonOk({ status: 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.put(cpampUrl('/v8/management/config/routing/retry/request-retry'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const val = await readJsonBody<number | { value?: number }>(request);
      const n = typeof val === 'number' ? val : Number(val.value);
      if (Number.isFinite(n)) state.v0Config['request-retry'] = n;
      return jsonOk(state.v0Config['request-retry'], 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.get(cpampUrl('/v8/management/config/routing/force-model-prefix'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk(state.v0Config['force-model-prefix'], 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.put(cpampUrl('/v8/management/config/routing/force-model-prefix'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const val = await readJsonBody<boolean | { value?: boolean }>(request);
      state.v0Config['force-model-prefix'] = typeof val === 'boolean' ? val : Boolean(val.value);
      return jsonOk(state.v0Config['force-model-prefix'], 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.get(cpampUrl('/v8/management/config/routing/strategy'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk(state.v0Config.routing.strategy, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.put(cpampUrl('/v8/management/config/routing/strategy'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const val = await readJsonBody<string | { value?: string }>(request);
      const nextStrategy = typeof val === 'string' ? val : String(val.value ?? '');
      if (nextStrategy) state.v0Config.routing.strategy = nextStrategy;
      return jsonOk(state.v0Config.routing.strategy, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.put(cpampUrl('/v8/management/config/oauth/providers/aistudio/ws-auth'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const val = await readJsonBody<boolean | { value?: boolean }>(request);
      state.v0Config['ws-auth'] = typeof val === 'boolean' ? val : Boolean(val.value);
      return jsonOk(state.v0Config['ws-auth'], 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.get(cpampUrl('/v8/management/observability/usage/api-keys'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk({ items: [], summary: {} }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.get(cpampUrl('/v0/management/config'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk(buildV0MergedConfig(), 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.get(cpampUrl('/v0/management/config.yaml'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return textOk(state.configYaml, 'application/yaml; charset=utf-8', 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.put(cpampUrl('/v0/management/config.yaml'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      state.configYaml = await request.text();
      return jsonOk({ status: 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.get(cpampUrl('/v0/management/api-keys'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk({ 'api-keys': [...state.v0Config['api-keys']] }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.put(cpampUrl('/v0/management/api-keys'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const keys = await readJsonBody<string[]>(request);
      if (Array.isArray(keys)) state.v0Config['api-keys'] = [...keys];
      return jsonOk({ status: 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.get(cpampUrl('/v0/management/routing/strategy'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk({ strategy: state.v0Config.routing.strategy }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.put(cpampUrl('/v0/management/routing/strategy'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<{ value?: string }>(request);
      if (body.value) state.v0Config.routing.strategy = body.value;
      return jsonOk({ status: 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.get(cpampUrl('/v0/management/logs-max-total-size-mb'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk({ value: state.v0Config['logs-max-total-size-mb'] }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.put(cpampUrl('/v0/management/logs-max-total-size-mb'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<{ value?: number }>(request);
      if (typeof body.value === 'number') state.v0Config['logs-max-total-size-mb'] = body.value;
      return jsonOk({ status: 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.get(cpampUrl('/v0/management/error-logs-max-files'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk({ value: state.v0Config['error-logs-max-files'] }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.put(cpampUrl('/v0/management/error-logs-max-files'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<{ value?: number }>(request);
      if (typeof body.value === 'number') state.v0Config['error-logs-max-files'] = body.value;
      return jsonOk({ status: 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.get(cpampUrl('/v0/management/force-model-prefix'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk({ value: state.v0Config['force-model-prefix'] }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.put(cpampUrl('/v0/management/force-model-prefix'), async ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      const body = await readJsonBody<{ value?: boolean }>(request);
      if (typeof body.value === 'boolean') state.v0Config['force-model-prefix'] = body.value;
      return jsonOk({ status: 'ok' }, 200, CPA_MANAGEMENT_HEADERS);
    }),
    http.post(cpampUrl('/v0/management/cpa-connection/validate'), ({ request }) => {
      const denied = requireDemoAuth(request);
      if (denied) return denied;
      return jsonOk({ valid: true, version: DEMO_CPA_VERSION });
    }),
  ];
}
