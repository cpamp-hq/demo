import {
  http,
  type DefaultBodyType,
  type HttpResponseResolver,
  type PathParams,
  type RequestHandler,
} from 'msw';
import {
  cloneData,
  cpampUrl,
  jsonError,
  jsonOk,
  noContent,
  readJsonBody,
  requireDemoAuth,
  sha256HexSync,
  textOk,
} from '../shared/http';
import {
  createSeededRng,
  formatLocalDate,
  nowMs,
  recentDateKeys,
  recentHourLabels,
} from '../shared/time';

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
const MINUTE_MS = 60_000;
const HEALTH_TIMELINE_BUCKET_MS = 10 * MINUTE_MS;
const HEALTH_TIMELINE_BUCKETS = 24 * 6;
const ROLLING_WINDOW_MINUTES = 30;
const ROLLING_WINDOW_MS = ROLLING_WINDOW_MINUTES * MINUTE_MS;


interface DemoTimelinePoint {
  bucket_ms: number;
  bucket_end_ms: number;
  label: string;
  calls: number;
  tokens: number;
  success: number;
  failure: number;
  input_tokens: number;
  output_tokens: number;
  cached_tokens: number;
  cache_read_tokens: number;
  cache_creation_tokens: number;
  cache_hit_rate: number;
  reasoning_tokens: number;
  total_tokens: number;
  cost: number;
  average_latency_ms: number | null;
  p95_latency_ms: number | null;
  p95_ttft_ms: number | null;
  success_rate: number;
  failure_rate: number;
}
export interface ModelPriceContextTier {
  thresholdTokens: number;
  prompt?: number;
  completion?: number;
  cache?: number;
  cacheRead?: number;
  cacheCreation?: number;
}

export interface ModelPriceServiceTier {
  mode: string;
  serviceTier: string;
  prompt?: number;
  completion?: number;
  cache?: number;
  cacheRead?: number;
  cacheCreation?: number;
  promptConfigured?: boolean;
  completionConfigured?: boolean;
}

export interface DemoModelPrice {
  prompt: number;
  completion: number;
  cache: number;
  cacheRead?: number;
  cacheCreation?: number;
  promptConfigured?: boolean;
  completionConfigured?: boolean;
  cacheReadConfigured?: boolean;
  cacheCreationConfigured?: boolean;
  source?: string;
  sourceModelId?: string;
  contextTiers?: ModelPriceContextTier[];
  serviceTiers?: ModelPriceServiceTier[];
  updatedAtMs?: number;
  syncedAtMs?: number;
}

export interface DemoApiKeyAlias {
  apiKeyHash: string;
  alias: string;
  updatedAtMs?: number;
  apiKeyId?: string;
  maskedPreview?: string;
  origin?: string;
  lifecycle?: string;
}

export interface DemoAccountActionCandidate {
  id: number;
  actionType: 'delete' | 'reauth' | 'review' | string;
  status: 'pending' | 'ignored' | 'resolved' | 'deleted' | 'disabled' | string;
  provider?: string;
  authFileName: string;
  authIndex?: string;
  accountSnapshot?: string;
  accountIdSnapshot?: string;
  authLabel?: string;
  reasonCode?: string;
  reason: string;
  autoDisableEligible?: boolean;
  autoDisabledAtMs?: number;
  evidence?: unknown;
  lastError?: string;
  firstSeenAtMs: number;
  lastSeenAtMs: number;
  hitCount: number;
  createdAtMs: number;
  updatedAtMs: number;
}

interface ResponseHeaderMetadata {
  quota?: {
    plan_type?: string;
    active_limit?: string;
    rate_limit_reached_type?: string;
    summary_window_kind?: string;
    summary_window_source?: string;
    reached_window_kind?: string;
    reached_window_source?: string;
    primary?: {
      used_percent?: number;
      reset_at_ms?: number;
      reset_after_seconds?: number;
      window_minutes?: number;
    };
    secondary?: {
      used_percent?: number;
      reset_at_ms?: number;
      reset_after_seconds?: number;
      window_minutes?: number;
    };
    recover_at_ms?: number;
    used_percent?: number;
  };
  errors?: {
    kind?: string;
    code?: string;
    authorization_error?: string;
    retry_after_seconds?: number;
    retry_after_recover_at_ms?: number;
    should_retry?: boolean;
  };
  trace?: {
    primary_trace_id?: string;
    openai_request_id?: string;
    request_id?: string;
    cf_ray?: string;
  };
  routing?: {
    server?: string;
    cf_cache_status?: string;
    served_by?: string;
  };
  response?: {
    content_type?: string;
    content_length?: number;
  };
  rate_limit?: {
    requests?: { limit?: number; remaining?: number };
    tokens?: { limit?: number; remaining?: number };
  };
  data_policy?: {
    retention_mode?: string;
    zero_retention?: boolean;
  };
}

interface DemoUsageEvent {
  id: number;
  request_id: string;
  event_hash: string;
  timestamp_ms: number;
  model: string;
  analytics_model: string;
  requested_model: string;
  resolved_model: string;
  endpoint: string;
  method: string;
  path: string;
  client_ip: string;
  x_forwarded_for?: string;
  user_agent: string;
  auth_index: string;
  source: string;
  source_hash: string;
  api_key_hash: string;
  account_snapshot: string;
  auth_label_snapshot: string;
  auth_file_snapshot: string;
  auth_provider_snapshot: string;
  auth_account_id_snapshot?: string;
  auth_project_id_snapshot?: string;
  reasoning_effort?: string;
  service_tier?: string;
  executor_type: string;
  input_tokens: number;
  output_tokens: number;
  cached_tokens: number;
  cache_read_tokens: number;
  cache_creation_tokens: number;
  reasoning_tokens: number;
  total_tokens: number;
  latency_ms: number | null;
  ttft_ms: number | null;
  failed: boolean;
  fail_status_code: number | null;
  fail_summary?: string;
  response_metadata?: ResponseHeaderMetadata;
  header_quota_recover_at_ms?: number | null;
  header_quota_used_percent?: number | null;
  header_quota_plan_type?: string;
  header_error_kind?: string;
  header_error_code?: string;
  header_trace_id?: string;
}

interface DemoArchiveProgressSummary {
  phase: string;
  current: number;
  total: number;
  unit?: string;
  updated_at_ms?: number;
}

interface DemoArchiveRunSummary {
  id: string;
  mode: string;
  status: string;
  resume_status?: string;
  requested_stage?: string;
  progress?: DemoArchiveProgressSummary;
  cutoff_timestamp_ms: number;
  target_event_id: number;
  event_count: number;
  estimated_bytes: number;
  last_archived_event_id: number;
  archived_event_count: number;
  archived_uncompressed_bytes: number;
  archived_compressed_bytes: number;
  last_deleted_event_id: number;
  deleted_event_count: number;
  created_at_ms: number;
  updated_at_ms: number;
  started_at_ms?: number;
  archived_at_ms?: number;
  verified_at_ms?: number;
  delete_started_at_ms?: number;
  completed_at_ms?: number;
  has_error: boolean;
}

interface DemoArchiveSegmentSummary {
  run_id: string;
  sequence: number;
  status: string;
  first_event_id: number;
  last_event_id: number;
  min_timestamp_ms: number;
  max_timestamp_ms: number;
  event_count: number;
  uncompressed_bytes: number;
  compressed_bytes: number;
  created_at_ms: number;
  verified_at_ms?: number;
}

interface DemoArchiveRecord {
  run: DemoArchiveRunSummary;
  segments: DemoArchiveSegmentSummary[];
}

interface DemoUsageImportResponse {
  format?: string;
  added: number;
  skipped: number;
  total: number;
  failed: number;
  unsupported?: number;
  warnings?: string[];
}

interface DemoUsageImportSession {
  id: string;
  filename: string;
  status: 'uploading' | 'ready' | 'processing' | 'completed' | 'failed' | 'cancelled';
  size_bytes: number;
  received_bytes: number;
  received_prefix_sha256: string;
  chunk_size_bytes: number;
  created_at_ms: number;
  updated_at_ms: number;
  expires_at_ms: number;
  retryable: boolean;
  has_error: boolean;
  error?: string;
  error_code?: string;
  result?: DemoUsageImportResponse;
  chunksText: string;
  resumeKey?: string;
}

interface DemoAnalyticsState {
  events: DemoUsageEvent[];
  nextEventId: number;
  modelPrices: Record<string, DemoModelPrice>;
  apiKeyAliases: DemoApiKeyAlias[];
  candidates: DemoAccountActionCandidate[];
  archives: DemoArchiveRecord[];
  importSessions: DemoUsageImportSession[];
  archivedEventCount: number;
  deletedEventCount: number;
  aggregateRebuiltAtMs: number;
  migrationUpdatedAtMs: number;
}

interface CredentialSeed {
  authFile: string;
  provider: string;
  authIndex: string;
  account: string;
  label: string;
  accountId?: string;
  projectId?: string;
  planType: string;
  endpoint: string;
  executorType: string;
  userAgent: string;
}

interface ApiKeySeed {
  apiKeyHash: string;
  alias: string;
  apiKeyId: string;
  maskedPreview: string;
  origin: string;
  lifecycle: string;
  weight: number;
}

const DEMO_API_KEYS: readonly ApiKeySeed[] = [
  {
    apiKeyHash: 'a101000000000000000000000000000000000000000000000000000000007f3a',
    alias: 'Production Gateway',
    apiKeyId: '1111111111111111111111111111a101',
    maskedPreview: 'cpamp_sk_…7f3a',
    origin: 'workspace',
    lifecycle: 'active',
    weight: 42,
  },
  {
    apiKeyHash: 'b202000000000000000000000000000000000000000000000000000000009c4b',
    alias: 'CI Eval Runner',
    apiKeyId: '2222222222222222222222222222b202',
    maskedPreview: 'cpamp_sk_…9c4b',
    origin: 'workspace',
    lifecycle: 'active',
    weight: 22,
  },
  {
    apiKeyHash: 'c303000000000000000000000000000000000000000000000000000000004d8e',
    alias: 'Engineering Workspace',
    apiKeyId: '3333333333333333333333333333c303',
    maskedPreview: 'cpamp_sk_…4d8e',
    origin: 'workspace',
    lifecycle: 'active',
    weight: 24,
  },
  {
    apiKeyHash: 'd404000000000000000000000000000000000000000000000000000000002b6c',
    alias: 'Staging Bot',
    apiKeyId: '4444444444444444444444444444d404',
    maskedPreview: 'sk-…2b6c',
    origin: 'installer',
    lifecycle: 'active',
    weight: 9,
  },
  {
    apiKeyHash: 'e50500000000000000000000000000000000000000000000000000000000a9e5',
    alias: 'Legacy Integration',
    apiKeyId: '5555555555555555555555555555e505',
    maskedPreview: '…a9e5',
    origin: 'adopted',
    lifecycle: 'superseded',
    weight: 3,
  },
];

const DEMO_CREDENTIALS: readonly CredentialSeed[] = [
  {
    authFile: 'anthropic-prod-us.json',
    provider: 'claude',
    authIndex: 'auth_idx_claude_01',
    account: 'ops-anthropic-us@example.invalid',
    label: 'Anthropic Prod US',
    accountId: 'org_anthropic_prod_01',
    planType: 'enterprise',
    endpoint: '/v1/messages',
    executorType: 'claude_oauth',
    userAgent: 'ClaudeCode/2.1.0',
  },
  {
    authFile: 'anthropic-staging-eu.json',
    provider: 'claude',
    authIndex: 'auth_idx_claude_02',
    account: 'ops-anthropic-eu@example.invalid',
    label: 'Anthropic Staging EU',
    accountId: 'org_anthropic_staging_02',
    planType: 'workspace',
    endpoint: '/v1/messages',
    executorType: 'claude_oauth',
    userAgent: 'ClaudeCode/2.1.0',
  },
  {
    authFile: 'openai-gateway-us.json',
    provider: 'codex',
    authIndex: 'auth_idx_codex_01',
    account: 'ops-openai-us@example.invalid',
    label: 'OpenAI Gateway US',
    accountId: 'acct_openai_gateway_01',
    planType: 'standard',
    endpoint: '/v1/responses',
    executorType: 'codex_oauth',
    userAgent: 'CodexCLI/0.9.4',
  },
  {
    authFile: 'openai-gateway-eu.json',
    provider: 'codex',
    authIndex: 'auth_idx_codex_02',
    account: 'ops-openai-eu@example.invalid',
    label: 'OpenAI Gateway EU',
    accountId: 'acct_openai_gateway_02',
    planType: 'standard',
    endpoint: '/v1/responses',
    executorType: 'codex_oauth',
    userAgent: 'CodexCLI/0.9.4',
  },
  {
    authFile: 'gemini-prod-us.json',
    provider: 'gemini-cli',
    authIndex: 'auth_idx_gemini_01',
    account: 'ops-gemini-us@example.invalid',
    label: 'Gemini Prod US',
    projectId: 'proj-gemini-prod-01',
    planType: 'cloud',
    endpoint: '/v1beta/models/generateContent',
    executorType: 'gemini_cli',
    userAgent: 'GeminiCLI/1.4.2',
  },
  {
    authFile: 'sandbox-eval-01.json',
    provider: 'antigravity',
    authIndex: 'auth_idx_ag_01',
    account: 'ops-sandbox-01@example.invalid',
    label: 'Sandbox Eval #1',
    projectId: 'proj-sandbox-eval-01',
    planType: 'standard',
    endpoint: '/v1internal/models:generateContent',
    executorType: 'antigravity_bridge',
    userAgent: 'Antigravity/1.12.0',
  },
  {
    authFile: 'qwen-api-cn.json',
    provider: 'qwen',
    authIndex: 'auth_idx_qwen_01',
    account: 'ops-qwen-cn@example.invalid',
    label: 'Qwen API CN',
    accountId: 'qwen_api_cn_01',
    planType: 'standard',
    endpoint: '/v1/chat/completions',
    executorType: 'qwen_oauth',
    userAgent: 'OpenAI-SDK-Node/4.85.0',
  },
  {
    authFile: 'kimi-staging-01.json',
    provider: 'kimi',
    authIndex: 'auth_idx_kimi_01',
    account: 'ops-kimi-staging@example.invalid',
    label: 'Kimi Staging #1',
    accountId: 'kimi_staging_01',
    planType: 'standard',
    endpoint: '/v1/chat/completions',
    executorType: 'kimi_oauth',
    userAgent: 'OpenAI-SDK-Node/4.85.0',
  },
  {
    authFile: 'acme-cloud-prod-01.json',
    provider: 'acme-cloud',
    authIndex: 'auth_idx_acme_01',
    account: 'ops-acme-prod@example.invalid',
    label: 'Acme Cloud Prod #1',
    accountId: 'acct_acme_cloud_prod_01',
    planType: 'enterprise',
    endpoint: '/v1/chat/completions',
    executorType: 'plugin_acme_cloud',
    userAgent: 'AcmeCloudSDK/2.1.0',
  },
  {
    authFile: 'acme-cloud-sandbox-02.json',
    provider: 'acme-cloud',
    authIndex: 'auth_idx_acme_02',
    account: 'ops-acme-sandbox@example.invalid',
    label: 'Acme Cloud Sandbox #2',
    accountId: 'acct_acme_cloud_sandbox_02',
    planType: 'standard',
    endpoint: '/v1/chat/completions',
    executorType: 'plugin_acme_cloud',
    userAgent: 'AcmeCloudSDK/2.1.0',
  },
];

interface ModelTrafficProfile {
  model: string;
  credIndices: number[];
  baseInput: number;
  baseOutput: number;
  cacheRatio: number;
  reasoningRatio: number;
  baseLatencyMs: number;
  baseTtftMs: number;
  weight: number;
}

const MODEL_TRAFFIC_PROFILES: readonly ModelTrafficProfile[] = [
  {
    model: 'claude-sonnet-4-5',
    credIndices: [0, 1],
    baseInput: 5_400,
    baseOutput: 720,
    cacheRatio: 0.58,
    reasoningRatio: 0.14,
    baseLatencyMs: 760,
    baseTtftMs: 185,
    weight: 26,
  },
  {
    model: 'claude-opus-4-1',
    credIndices: [0, 1],
    baseInput: 7_600,
    baseOutput: 1_050,
    cacheRatio: 0.52,
    reasoningRatio: 0.24,
    baseLatencyMs: 1_120,
    baseTtftMs: 275,
    weight: 10,
  },
  {
    model: 'claude-haiku-4-5',
    credIndices: [1],
    baseInput: 2_600,
    baseOutput: 380,
    cacheRatio: 0.44,
    reasoningRatio: 0,
    baseLatencyMs: 420,
    baseTtftMs: 115,
    weight: 10,
  },
  {
    model: 'gpt-5.4',
    credIndices: [2, 3],
    baseInput: 5_200,
    baseOutput: 780,
    cacheRatio: 0.48,
    reasoningRatio: 0.28,
    baseLatencyMs: 790,
    baseTtftMs: 190,
    weight: 20,
  },
  {
    model: 'gpt-5.3-codex',
    credIndices: [2, 3],
    baseInput: 6_800,
    baseOutput: 920,
    cacheRatio: 0.62,
    reasoningRatio: 0.32,
    baseLatencyMs: 860,
    baseTtftMs: 210,
    weight: 16,
  },
  {
    model: 'gemini-2.5-pro',
    credIndices: [4, 5],
    baseInput: 8_200,
    baseOutput: 860,
    cacheRatio: 0.41,
    reasoningRatio: 0.22,
    baseLatencyMs: 920,
    baseTtftMs: 230,
    weight: 11,
  },
  {
    model: 'gemini-2.5-flash',
    credIndices: [4, 5],
    baseInput: 3_400,
    baseOutput: 440,
    cacheRatio: 0.35,
    reasoningRatio: 0.08,
    baseLatencyMs: 460,
    baseTtftMs: 125,
    weight: 10,
  },
  {
    model: 'qwen3-coder-plus',
    credIndices: [6],
    baseInput: 4_200,
    baseOutput: 580,
    cacheRatio: 0.25,
    reasoningRatio: 0.1,
    baseLatencyMs: 660,
    baseTtftMs: 160,
    weight: 4,
  },
  {
    model: 'deepseek-reasoner',
    credIndices: [7],
    baseInput: 4_800,
    baseOutput: 740,
    cacheRatio: 0.3,
    reasoningRatio: 0.42,
    baseLatencyMs: 960,
    baseTtftMs: 240,
    weight: 4,
  },
  {
    model: 'acme-flagship-4',
    credIndices: [8, 9],
    baseInput: 4_600,
    baseOutput: 690,
    cacheRatio: 0.45,
    reasoningRatio: 0.18,
    baseLatencyMs: 680,
    baseTtftMs: 170,
    weight: 6,
  },
  {
    model: 'acme-fast-lite',
    credIndices: [8, 9],
    baseInput: 2_400,
    baseOutput: 350,
    cacheRatio: 0.3,
    reasoningRatio: 0,
    baseLatencyMs: 360,
    baseTtftMs: 95,
    weight: 5,
  },
];

function createDefaultModelPrices(baseMs: number): Record<string, DemoModelPrice> {
  const syncedAt = baseMs - 4 * HOUR_MS;
  const customUpdatedAt = baseMs - 2 * DAY_MS;

  return {
    'claude-sonnet-4-5': {
      prompt: 3,
      completion: 15,
      cache: 0.3,
      cacheRead: 0.3,
      cacheCreation: 3.75,
      promptConfigured: true,
      completionConfigured: true,
      cacheReadConfigured: true,
      cacheCreationConfigured: true,
      source: 'models.dev',
      sourceModelId: 'anthropic/claude-sonnet-4-5',
      contextTiers: [
        {
          thresholdTokens: 200_000,
          prompt: 6,
          completion: 22.5,
          cache: 0.6,
          cacheRead: 0.6,
          cacheCreation: 7.5,
        },
      ],
      updatedAtMs: syncedAt,
      syncedAtMs: syncedAt,
    },
    'claude-opus-4-1': {
      prompt: 15,
      completion: 75,
      cache: 1.5,
      cacheRead: 1.5,
      cacheCreation: 18.75,
      promptConfigured: true,
      completionConfigured: true,
      cacheReadConfigured: true,
      cacheCreationConfigured: true,
      source: 'models.dev',
      sourceModelId: 'anthropic/claude-opus-4-1',
      updatedAtMs: syncedAt,
      syncedAtMs: syncedAt,
    },
    'claude-haiku-4-5': {
      prompt: 1,
      completion: 5,
      cache: 0.1,
      cacheRead: 0.1,
      cacheCreation: 1.25,
      promptConfigured: true,
      completionConfigured: true,
      cacheReadConfigured: true,
      cacheCreationConfigured: true,
      source: 'models.dev',
      sourceModelId: 'anthropic/claude-haiku-4-5',
      updatedAtMs: syncedAt,
      syncedAtMs: syncedAt,
    },
    'gpt-5.4': {
      prompt: 2.5,
      completion: 15,
      cache: 0.25,
      cacheRead: 0.25,
      cacheCreation: 0,
      promptConfigured: true,
      completionConfigured: true,
      cacheReadConfigured: true,
      cacheCreationConfigured: false,
      source: 'models.dev',
      sourceModelId: 'openai/gpt-5.4',
      serviceTiers: [
        {
          mode: 'responses',
          serviceTier: 'priority',
          prompt: 5,
          completion: 30,
          cache: 0.5,
          cacheRead: 0.5,
          promptConfigured: true,
          completionConfigured: true,
        },
      ],
      updatedAtMs: syncedAt,
      syncedAtMs: syncedAt,
    },
    'gpt-5.3-codex': {
      prompt: 1.75,
      completion: 14,
      cache: 0.175,
      cacheRead: 0.175,
      cacheCreation: 0,
      promptConfigured: true,
      completionConfigured: true,
      cacheReadConfigured: true,
      cacheCreationConfigured: false,
      source: 'models.dev',
      sourceModelId: 'openai/gpt-5.3-codex',
      updatedAtMs: syncedAt,
      syncedAtMs: syncedAt,
    },
    'gpt-5': {
      prompt: 1.25,
      completion: 10,
      cache: 0.125,
      cacheRead: 0.125,
      cacheCreation: 0,
      promptConfigured: true,
      completionConfigured: true,
      cacheReadConfigured: true,
      cacheCreationConfigured: false,
      source: 'litellm',
      sourceModelId: 'gpt-5',
      updatedAtMs: syncedAt,
      syncedAtMs: syncedAt,
    },
    'gpt-5-mini': {
      prompt: 0.25,
      completion: 2,
      cache: 0.025,
      cacheRead: 0.025,
      cacheCreation: 0,
      promptConfigured: true,
      completionConfigured: true,
      cacheReadConfigured: true,
      cacheCreationConfigured: false,
      source: 'litellm',
      sourceModelId: 'gpt-5-mini',
      updatedAtMs: syncedAt,
      syncedAtMs: syncedAt,
    },
    'gemini-2.5-pro': {
      prompt: 1.25,
      completion: 10,
      cache: 0.125,
      cacheRead: 0.125,
      cacheCreation: 0,
      promptConfigured: true,
      completionConfigured: true,
      cacheReadConfigured: true,
      cacheCreationConfigured: false,
      source: 'models.dev',
      sourceModelId: 'google/gemini-2.5-pro',
      contextTiers: [
        {
          thresholdTokens: 200_000,
          prompt: 2.5,
          completion: 15,
          cache: 0.25,
          cacheRead: 0.25,
        },
      ],
      updatedAtMs: syncedAt,
      syncedAtMs: syncedAt,
    },
    'gemini-2.5-flash': {
      prompt: 0.3,
      completion: 2.5,
      cache: 0.03,
      cacheRead: 0.03,
      cacheCreation: 0,
      promptConfigured: true,
      completionConfigured: true,
      cacheReadConfigured: true,
      cacheCreationConfigured: false,
      source: 'models.dev',
      sourceModelId: 'google/gemini-2.5-flash',
      updatedAtMs: syncedAt,
      syncedAtMs: syncedAt,
    },
    'gemini-2.5-flash-lite': {
      prompt: 0.1,
      completion: 0.4,
      cache: 0.01,
      cacheRead: 0.01,
      cacheCreation: 0,
      promptConfigured: true,
      completionConfigured: true,
      cacheReadConfigured: true,
      cacheCreationConfigured: false,
      source: 'litellm',
      sourceModelId: 'gemini-2.5-flash-lite',
      updatedAtMs: syncedAt,
      syncedAtMs: syncedAt,
    },
    'deepseek-chat': {
      prompt: 0.27,
      completion: 1.1,
      cache: 0.07,
      cacheRead: 0.07,
      cacheCreation: 0,
      promptConfigured: true,
      completionConfigured: true,
      cacheReadConfigured: true,
      cacheCreationConfigured: false,
      source: 'openrouter',
      sourceModelId: 'deepseek/deepseek-chat',
      updatedAtMs: syncedAt,
      syncedAtMs: syncedAt,
    },
    'deepseek-reasoner': {
      prompt: 0.55,
      completion: 2.19,
      cache: 0.14,
      cacheRead: 0.14,
      cacheCreation: 0,
      promptConfigured: true,
      completionConfigured: true,
      cacheReadConfigured: true,
      cacheCreationConfigured: false,
      source: 'openrouter',
      sourceModelId: 'deepseek/deepseek-reasoner',
      updatedAtMs: syncedAt,
      syncedAtMs: syncedAt,
    },
    'qwen3-coder-plus': {
      prompt: 0.85,
      completion: 3.4,
      cache: 0.17,
      cacheRead: 0.17,
      cacheCreation: 0,
      promptConfigured: true,
      completionConfigured: true,
      cacheReadConfigured: true,
      cacheCreationConfigured: false,
      source: 'manual',
      sourceModelId: 'qwen/qwen3-coder-plus',
      updatedAtMs: customUpdatedAt,
    },
    'kimi-k2-thinking': {
      prompt: 0.6,
      completion: 2.5,
      cache: 0.15,
      cacheRead: 0.15,
      cacheCreation: 0,
      promptConfigured: true,
      completionConfigured: true,
      cacheReadConfigured: true,
      cacheCreationConfigured: false,
      source: 'manual',
      sourceModelId: 'moonshotai/kimi-k2-thinking',
      updatedAtMs: customUpdatedAt,
    },
    'acme-flagship-4': {
      prompt: 2.0,
      completion: 8.0,
      cache: 0.2,
      cacheRead: 0.2,
      cacheCreation: 0,
      promptConfigured: true,
      completionConfigured: true,
      cacheReadConfigured: true,
      cacheCreationConfigured: false,
      source: 'manual',
      sourceModelId: 'acme-cloud/acme-flagship-4',
      updatedAtMs: customUpdatedAt,
    },
    'acme-fast-lite': {
      prompt: 0.35,
      completion: 1.4,
      cache: 0.04,
      cacheRead: 0.04,
      cacheCreation: 0,
      promptConfigured: true,
      completionConfigured: true,
      cacheReadConfigured: true,
      cacheCreationConfigured: false,
      source: 'manual',
      sourceModelId: 'acme-cloud/acme-fast-lite',
      updatedAtMs: customUpdatedAt,
    },
  };
}

const SYNC_CATALOG_ADDITIONS: Record<string, DemoModelPrice> = {
  'qwen3-max': {
    prompt: 1.2,
    completion: 6,
    cache: 0.24,
    cacheRead: 0.24,
    cacheCreation: 0,
    promptConfigured: true,
    completionConfigured: true,
    cacheReadConfigured: true,
    cacheCreationConfigured: false,
    source: 'models.dev',
    sourceModelId: 'qwen/qwen3-max',
  },
  'gpt-5.4-mini': {
    prompt: 0.75,
    completion: 4.5,
    cache: 0.075,
    cacheRead: 0.075,
    cacheCreation: 0,
    promptConfigured: true,
    completionConfigured: true,
    cacheReadConfigured: true,
    cacheCreationConfigured: false,
    source: 'models.dev',
    sourceModelId: 'openai/gpt-5.4-mini',
  },
};

function computeEventCost(
  ev: Pick<
    DemoUsageEvent,
    | 'model'
    | 'resolved_model'
    | 'service_tier'
    | 'input_tokens'
    | 'output_tokens'
    | 'cached_tokens'
    | 'cache_read_tokens'
    | 'cache_creation_tokens'
  >,
  prices: Record<string, DemoModelPrice>
): number {
  const price = prices[ev.model] ?? prices[ev.resolved_model];
  if (!price) return 0;

  let promptRate = price.prompt;
  let completionRate = price.completion;
  let cacheRate = price.cache;
  let cacheReadRate = price.cacheRead ?? price.cache;
  let cacheCreationRate = price.cacheCreation ?? 0;

  if (ev.service_tier && Array.isArray(price.serviceTiers)) {
    const tier = price.serviceTiers.find(
      (item) => item.serviceTier.toLowerCase() === ev.service_tier?.toLowerCase()
    );
    if (tier) {
      if (typeof tier.prompt === 'number') promptRate = tier.prompt;
      if (typeof tier.completion === 'number') completionRate = tier.completion;
      if (typeof tier.cache === 'number') cacheRate = tier.cache;
      if (typeof tier.cacheRead === 'number') cacheReadRate = tier.cacheRead;
      if (typeof tier.cacheCreation === 'number') cacheCreationRate = tier.cacheCreation;
    }
  }

  if (Array.isArray(price.contextTiers) && price.contextTiers.length > 0) {
    const sortedTiers = [...price.contextTiers].sort(
      (a, b) => b.thresholdTokens - a.thresholdTokens
    );
    const matched = sortedTiers.find((tier) => ev.input_tokens > tier.thresholdTokens);
    if (matched) {
      if (typeof matched.prompt === 'number') promptRate = matched.prompt;
      if (typeof matched.completion === 'number') completionRate = matched.completion;
      if (typeof matched.cache === 'number') cacheRate = matched.cache;
      if (typeof matched.cacheRead === 'number') cacheReadRate = matched.cacheRead;
      if (typeof matched.cacheCreation === 'number') cacheCreationRate = matched.cacheCreation;
    }
  }

  const readTokens = ev.cached_tokens + ev.cache_read_tokens;
  const uncachedPromptTokens = Math.max(ev.input_tokens - readTokens - ev.cache_creation_tokens, 0);
  const totalCost =
    (uncachedPromptTokens / 1_000_000) * promptRate +
    (ev.cached_tokens / 1_000_000) * cacheRate +
    (ev.cache_read_tokens / 1_000_000) * cacheReadRate +
    (ev.cache_creation_tokens / 1_000_000) * cacheCreationRate +
    (ev.output_tokens / 1_000_000) * completionRate;

  return Number.isFinite(totalCost) ? totalCost : 0;
}

function pickWeightedIndex<T extends { weight: number }>(items: readonly T[], rng: () => number): number {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let target = rng() * total;
  for (let i = 0; i < items.length; i += 1) {
    target -= items[i].weight;
    if (target <= 0) return i;
  }
  return 0;
}

const DIURNAL_10M_CALLS = [
  5, 4, 4, 3, 4, 5, 6, 8, 10, 11, 13, 14,
  10, 11, 14, 16, 15, 14, 13, 12, 13, 11, 9, 7,
] as const;

function createSyntheticEvents(baseMs: number): DemoUsageEvent[] {
  const rng = createSeededRng(20261130);
  const offsetsMs: number[] = [];

  // Continuous diurnal curve across all 288 x 10m buckets of the last 48 hours
  // so Today's 24h traffic chart & 10m health matrix have organic waves with zero empty gaps,
  // and 24h period-over-period comparisons stay realistic (~+10%).
  for (let b = 0; b < 288; b += 1) {
    const bucketStartAgoMs = b * HEALTH_TIMELINE_BUCKET_MS;
    const sampleHour = new Date(baseMs - bucketStartAgoMs - 5 * MINUTE_MS).getHours();
    const baseCount = DIURNAL_10M_CALLS[sampleHour] ?? 8;
    const wave = Math.floor(rng() * 3) - 1;
    const prevDayFactor = b >= 144 ? 0.91 : 1;
    const count = Math.max(2, Math.round((baseCount + wave) * prevDayFactor));
    for (let k = 0; k < count; k += 1) {
      const jitterWithinBucketMs =
        b === 0
          ? Math.round((0.8 + ((k + rng() * 0.7) / count) * 8.8) * MINUTE_MS)
          : Math.round((0.3 + rng() * 9.4) * MINUTE_MS);
      offsetsMs.push(bucketStartAgoMs + jitterWithinBucketMs);
    }
  }

  // Historical events across days 2..29 ago
  for (let day = 2; day <= 29; day += 1) {
    const perDay = day <= 6 ? 24 : 10;
    for (let j = 0; j < perDay; j += 1) {
      const hourOffset = Math.floor(rng() * 23);
      const minOffset = Math.floor(rng() * 59);
      offsetsMs.push(day * DAY_MS + hourOffset * HOUR_MS + minOffset * MINUTE_MS);
    }
  }

  // 12 older events in days 31..35 ago so 30-day archive retention presets always find candidates
  for (let i = 0; i < 12; i += 1) {
    const day = 31 + (i % 5);
    const hourOffset = (i * 5) % 24;
    offsetsMs.push(day * DAY_MS + hourOffset * HOUR_MS);
  }

  // Sort oldest -> newest so IDs increase monotonically with time
  offsetsMs.sort((a, b) => b - a);

  const errorSpecs = [
    {
      status: 429,
      kind: 'rate_limit',
      code: 'rate_limit_error',
      summary: 'HTTP 429: Organization TPM rate limit reached; retry scheduled after backoff',
      usedPercent: 94,
    },
    {
      status: 429,
      kind: 'quota_exhausted',
      code: 'usage_limit_reached',
      summary: 'HTTP 429: Primary 5-hour quota window exhausted (resets in 42m)',
      usedPercent: 100,
    },
    {
      status: 502,
      kind: 'upstream_error',
      code: 'bad_gateway',
      summary: 'HTTP 502: Upstream gateway reset connection during streaming response',
      usedPercent: 61,
    },
    {
      status: 401,
      kind: 'auth_invalid',
      code: 'token_expired',
      summary: 'HTTP 401: OAuth refresh token expired or revoked by upstream',
      usedPercent: 18,
    },
    {
      status: 504,
      kind: 'timeout',
      code: 'gateway_timeout',
      summary: 'HTTP 504: Upstream model exceeded 60s time-to-first-token threshold',
      usedPercent: 48,
    },
  ];

  const events: DemoUsageEvent[] = [];
  const totalCount = offsetsMs.length;
  const recentFailOffsets = new Set([4, 38, 145, 310, 580, 890]);

  for (let idx = 0; idx < totalCount; idx += 1) {
    const id = idx + 1;
    const fromEnd = totalCount - idx;
    const timestampMs = baseMs - offsetsMs[idx];
    const isRecentWindow = offsetsMs[idx] <= 24 * HOUR_MS;

    // Pick model & credential; keep ~99.5% success rate with realistic isolated upstream errors
    let profileIndex = pickWeightedIndex(MODEL_TRAFFIC_PROFILES, rng);
    const isFailed = isRecentWindow
      ? recentFailOffsets.has(fromEnd)
      : idx % 149 === 7;

    if (fromEnd < 310 && profileIndex === 8) profileIndex = 0; // kimi disabled after 401 at -310
    if (fromEnd === 1) profileIndex = 4; // newest: OpenAI Gateway US
    if (fromEnd === 2) profileIndex = 0; // 2nd: Anthropic Prod US
    if (fromEnd === 3) profileIndex = 5; // 3rd: Sandbox Eval #1
    if (fromEnd === 4) profileIndex = 4; // 4th: gpt-5.3-codex 429 quota
    if (fromEnd === 5) profileIndex = 1; // 5th: Anthropic Staging EU
    if (fromEnd === 38) profileIndex = 1; // claude-opus-4-1 429 rate_limit
    if (fromEnd === 145) profileIndex = 5; // gemini-2.5-pro 502 upstream
    if (fromEnd === 310) profileIndex = 8; // kimi/deepseek 401 auth
    const profile = MODEL_TRAFFIC_PROFILES[profileIndex];
    const credIdx =
      idx === offsetsMs.length - 1
        ? 2
        : idx === offsetsMs.length - 2
          ? 0
          : idx === offsetsMs.length - 3
            ? 5
            : idx === offsetsMs.length - 4
              ? 3
              : idx === offsetsMs.length - 5
                ? 1
                : profile.credIndices[Math.floor(rng() * profile.credIndices.length)];
    const cred = DEMO_CREDENTIALS[credIdx];
    const apiKeySeed = DEMO_API_KEYS[pickWeightedIndex(DEMO_API_KEYS, rng)];

    const scale = 0.6 + rng() * 0.9;
    const rawInput = isFailed ? Math.round(1_200 + rng() * 1_800) : Math.round(profile.baseInput * scale);
    const outputTokens = isFailed ? 0 : Math.round(profile.baseOutput * scale);
    const reasoningTokens = isFailed
      ? 0
      : Math.round(outputTokens * profile.reasoningRatio * (0.7 + rng() * 0.6));

    const isClaude = cred.provider === 'claude';
    const rawCached = isFailed ? 0 : Math.round(rawInput * profile.cacheRatio * (0.7 + rng() * 0.5));
    const cacheReadTokens = isClaude ? Math.min(rawCached, Math.floor(rawInput * 0.85)) : 0;
    const cacheCreationTokens =
      isClaude && !isFailed && rng() > 0.55 ? Math.round(rawInput * 0.12) : 0;
    const cachedTokens = !isClaude ? Math.min(rawCached, Math.floor(rawInput * 0.85)) : 0;

    // Ensure input_tokens >= cached_tokens + cache_read_tokens + cache_creation_tokens
    const inputTokens = Math.max(
      rawInput,
      cachedTokens + cacheReadTokens + cacheCreationTokens + 250
    );
    const totalTokens = inputTokens + outputTokens + reasoningTokens;

    const latencyMs = Math.round(profile.baseLatencyMs * (0.65 + rng() * 0.85));
    const ttftMs = isFailed
      ? null
      : Math.min(latencyMs - 80, Math.round(profile.baseTtftMs * (0.7 + rng() * 0.7)));

    const errSpec = isFailed
      ? fromEnd === 4
        ? errorSpecs[1]
        : fromEnd === 38
          ? errorSpecs[0]
          : fromEnd === 145
            ? errorSpecs[2]
            : fromEnd === 310
              ? errorSpecs[3]
              : errorSpecs[idx % errorSpecs.length]
      : null;

    const traceSuffix = id.toString(16).padStart(4, '0');
    const traceId = `req_demo_${cred.provider.replace(/[^a-z0-9]/g, '')}_${traceSuffix}`;
    const quotaUsedPercent = errSpec
      ? errSpec.usedPercent
      : cred.provider === 'codex'
        ? Math.min(92, Math.round(28 + rng() * 54))
        : cred.provider === 'claude'
          ? Math.min(86, Math.round(18 + rng() * 58))
          : Math.min(72, Math.round(12 + rng() * 48));
    const quotaResetAt = timestampMs + (cred.provider === 'codex' ? 3 * HOUR_MS : 5 * HOUR_MS);

    const responseMetadata: ResponseHeaderMetadata | undefined =
      isRecentWindow || isFailed || rng() > 0.45
        ? {
            quota: {
              plan_type: cred.planType,
              active_limit: cred.provider === 'codex' ? 'primary_5h' : 'session_window',
              summary_window_kind: 'primary',
              summary_window_source: 'response_header',
              used_percent: quotaUsedPercent,
              recover_at_ms: errSpec?.status === 429 ? quotaResetAt : undefined,
              primary: {
                used_percent: quotaUsedPercent,
                reset_at_ms: quotaResetAt,
                reset_after_seconds: Math.round((quotaResetAt - timestampMs) / 1000),
                window_minutes: cred.provider === 'codex' ? 300 : 1440,
              },
              secondary:
                cred.provider === 'codex'
                  ? {
                      used_percent: Math.min(78, Math.round(quotaUsedPercent * 0.65)),
                      reset_at_ms: timestampMs + 5 * DAY_MS,
                      window_minutes: 10_080,
                    }
                  : undefined,
            },
            ...(errSpec
              ? {
                  errors: {
                    kind: errSpec.kind,
                    code: errSpec.code,
                    retry_after_seconds: errSpec.status === 429 ? 180 : 15,
                    retry_after_recover_at_ms:
                      errSpec.status === 429 ? timestampMs + 180_000 : timestampMs + 15_000,
                    should_retry: errSpec.status !== 401,
                  },
                }
              : {}),
            trace: {
              primary_trace_id: traceId,
              request_id: traceId,
              cf_ray: `8f${traceSuffix}01a-SJC`,
            },
            routing: {
              server: 'cpamp-edge/2.0',
              served_by: 'gateway-sjc-01',
              cf_cache_status: 'DYNAMIC',
            },
            rate_limit: {
              requests: {
                limit: 1200,
                remaining: errSpec?.status === 429 ? 0 : Math.max(12, 1180 - (id % 240)),
              },
              tokens: {
                limit: 400_000,
                remaining: errSpec?.status === 429 ? 0 : Math.max(8_000, 380_000 - (id % 90) * 3_500),
              },
            },
            data_policy: {
              retention_mode: 'zero_retention',
              zero_retention: true,
            },
          }
        : undefined;

    const serviceTier =
      profile.model === 'gpt-5.4' && id % 5 === 0 ? 'priority' : undefined;

    const eventHash = sha256HexSync(`demo-event:${id}:${cred.authFile}:${profile.model}:${timestampMs}`);

    events.push({
      id,
      request_id: traceId,
      event_hash: eventHash,
      timestamp_ms: timestampMs,
      model: profile.model,
      analytics_model: profile.model,
      requested_model: profile.model,
      resolved_model: profile.model,
      endpoint: cred.endpoint,
      method: 'POST',
      path: cred.endpoint,
      client_ip: `198.51.100.${10 + (id % 80)}`,
      user_agent: cred.userAgent,
      auth_index: cred.authIndex,
      source: cred.authFile,
      source_hash: sha256HexSync(cred.authFile),
      api_key_hash: apiKeySeed.apiKeyHash,
      account_snapshot: cred.account,
      auth_label_snapshot: cred.label,
      auth_file_snapshot: cred.authFile,
      auth_provider_snapshot: cred.provider,
      ...(cred.accountId ? { auth_account_id_snapshot: cred.accountId } : {}),
      ...(cred.projectId ? { auth_project_id_snapshot: cred.projectId } : {}),
      ...(reasoningTokens > 0 ? { reasoning_effort: 'high' } : {}),
      ...(serviceTier ? { service_tier: serviceTier } : {}),
      executor_type: cred.executorType,
      input_tokens: inputTokens,
      output_tokens: outputTokens,
      cached_tokens: cachedTokens,
      cache_read_tokens: cacheReadTokens,
      cache_creation_tokens: cacheCreationTokens,
      reasoning_tokens: reasoningTokens,
      total_tokens: totalTokens,
      latency_ms: latencyMs,
      ttft_ms: ttftMs,
      failed: isFailed,
      fail_status_code: errSpec ? errSpec.status : null,
      ...(errSpec ? { fail_summary: errSpec.summary } : {}),
      ...(responseMetadata ? { response_metadata: responseMetadata } : {}),
      header_quota_recover_at_ms: errSpec?.status === 429 ? quotaResetAt : null,
      header_quota_used_percent: quotaUsedPercent,
      header_quota_plan_type: cred.planType,
      ...(errSpec ? { header_error_kind: errSpec.kind, header_error_code: errSpec.code } : {}),
      header_trace_id: traceId,
    });
  }

  return events;
}

function createInitialCandidates(baseMs: number): DemoAccountActionCandidate[] {
  return [
    {
      id: 1001,
      actionType: 'reauth',
      status: 'pending',
      provider: 'kimi',
      authFileName: 'kimi-staging-01.json',
      authIndex: 'auth_idx_kimi_01',
      accountSnapshot: 'ops-kimi-staging@example.invalid',
      accountIdSnapshot: 'kimi_staging_01',
      authLabel: 'Kimi Staging #1',
      reasonCode: 'auth_token_expired',
      reason: 'Repeated 401 authentication failures: OAuth refresh token expired (5 consecutive errors)',
      autoDisableEligible: true,
      autoDisabledAtMs: baseMs - 45 * MINUTE_MS,
      lastError: 'HTTP 401: invalid_grant / OAuth refresh token expired',
      evidence: {
        statusCode: 401,
        consecutiveFailures: 5,
        windowMinutes: 15,
        headerErrorKind: 'auth_invalid',
        headerErrorCode: 'token_expired',
        headerTraceId: 'req_demo_kimi_00a1',
        model: 'deepseek-reasoner',
      },
      firstSeenAtMs: baseMs - 2 * HOUR_MS,
      lastSeenAtMs: baseMs - 45 * MINUTE_MS,
      hitCount: 5,
      createdAtMs: baseMs - 2 * HOUR_MS,
      updatedAtMs: baseMs - 45 * MINUTE_MS,
    },
    {
      id: 1002,
      actionType: 'delete',
      status: 'pending',
      provider: 'qwen',
      authFileName: 'qwen-api-cn.json',
      authIndex: 'auth_idx_qwen_01',
      accountSnapshot: 'ops-qwen-cn@example.invalid',
      accountIdSnapshot: 'qwen_api_cn_01',
      authLabel: 'Qwen API CN',
      reasonCode: 'account_suspended',
      reason: 'Repeated 403 permission_denied responses; credential auto-disabled by policy',
      autoDisableEligible: true,
      autoDisabledAtMs: baseMs - 3 * HOUR_MS,
      lastError: 'HTTP 403: workspace access suspended on upstream portal',
      evidence: {
        statusCode: 403,
        consecutiveFailures: 4,
        windowMinutes: 30,
        headerErrorKind: 'permission_denied',
        headerErrorCode: 'account_suspended',
        headerTraceId: 'req_demo_qwen_00b2',
        model: 'qwen3-coder-plus',
      },
      firstSeenAtMs: baseMs - 5 * HOUR_MS,
      lastSeenAtMs: baseMs - 3 * HOUR_MS,
      hitCount: 4,
      createdAtMs: baseMs - 5 * HOUR_MS,
      updatedAtMs: baseMs - 3 * HOUR_MS,
    },
    {
      id: 1003,
      actionType: 'review',
      status: 'pending',
      provider: 'codex',
      authFileName: 'openai-gateway-eu.json',
      authIndex: 'auth_idx_codex_02',
      accountSnapshot: 'ops-openai-eu@example.invalid',
      accountIdSnapshot: 'acct_openai_gateway_02',
      authLabel: 'OpenAI Gateway EU',
      reasonCode: 'quota_exhausted',
      reason: 'Primary 5-hour quota window hit 100% with repeated 429 usage_limit_reached rejections',
      autoDisableEligible: false,
      lastError: 'HTTP 429: usage_limit_reached (resets in 42m)',
      evidence: {
        statusCode: 429,
        consecutiveFailures: 3,
        windowMinutes: 20,
        headerErrorKind: 'quota_exhausted',
        headerErrorCode: 'usage_limit_reached',
        headerTraceId: 'req_demo_codex_00c3',
        headerQuotaUsedPercent: 100,
        model: 'gpt-5.3-codex',
      },
      firstSeenAtMs: baseMs - 90 * MINUTE_MS,
      lastSeenAtMs: baseMs - 14 * MINUTE_MS,
      hitCount: 7,
      createdAtMs: baseMs - 90 * MINUTE_MS,
      updatedAtMs: baseMs - 14 * MINUTE_MS,
    },
    {
      id: 1004,
      actionType: 'review',
      status: 'ignored',
      provider: 'antigravity',
      authFileName: 'sandbox-eval-01.json',
      authIndex: 'auth_idx_ag_01',
      accountSnapshot: 'ops-sandbox-01@example.invalid',
      authLabel: 'Sandbox Eval #1',
      reasonCode: 'upstream_transient_502',
      reason: 'Transient 502 bad_gateway burst during upstream edge rollout; stabilized automatically',
      autoDisableEligible: false,
      lastError: 'HTTP 502: bad_gateway upstream reset',
      evidence: {
        statusCode: 502,
        consecutiveFailures: 2,
        windowMinutes: 10,
        headerErrorKind: 'upstream_error',
        headerErrorCode: 'bad_gateway',
        headerTraceId: 'req_demo_antigravity_00d4',
        model: 'gemini-2.5-pro',
      },
      firstSeenAtMs: baseMs - 18 * HOUR_MS,
      lastSeenAtMs: baseMs - 17 * HOUR_MS,
      hitCount: 2,
      createdAtMs: baseMs - 18 * HOUR_MS,
      updatedAtMs: baseMs - 16 * HOUR_MS,
    },
    {
      id: 1005,
      actionType: 'review',
      status: 'disabled',
      provider: 'claude',
      authFileName: 'anthropic-prod-us.json',
      authIndex: 'auth_idx_claude_01',
      accountSnapshot: 'ops-anthropic-us@example.invalid',
      accountIdSnapshot: 'org_anthropic_prod_01',
      authLabel: 'Anthropic Prod US',
      reasonCode: 'rate_limit_spike',
      reason: 'Burst of 429 rate_limit_error events on claude-opus-4-1 temporarily disabled account slot',
      autoDisableEligible: true,
      autoDisabledAtMs: baseMs - 6 * HOUR_MS,
      lastError: 'HTTP 429: rate_limit_error: organization TPM limit exceeded',
      evidence: {
        statusCode: 429,
        consecutiveFailures: 4,
        windowMinutes: 15,
        headerErrorKind: 'rate_limit',
        headerErrorCode: 'rate_limit_error',
        headerTraceId: 'req_demo_claude_00e5',
        model: 'claude-opus-4-1',
      },
      firstSeenAtMs: baseMs - 7 * HOUR_MS,
      lastSeenAtMs: baseMs - 6 * HOUR_MS,
      hitCount: 4,
      createdAtMs: baseMs - 7 * HOUR_MS,
      updatedAtMs: baseMs - 6 * HOUR_MS,
    },
    {
      id: 1006,
      actionType: 'reauth',
      status: 'resolved',
      provider: 'gemini-cli',
      authFileName: 'gemini-prod-us.json',
      authIndex: 'auth_idx_gemini_01',
      accountSnapshot: 'ops-gemini-us@example.invalid',
      authLabel: 'Gemini Prod US',
      reasonCode: 'quota_window_cooldown',
      reason: 'Daily RPD quota cap cleared after scheduled midnight cycle reset',
      autoDisableEligible: false,
      lastError: 'HTTP 429: RESOURCE_EXHAUSTED on gemini-2.5-pro',
      evidence: {
        statusCode: 429,
        consecutiveFailures: 3,
        windowMinutes: 15,
        headerErrorKind: 'quota_exhausted',
        headerErrorCode: 'RESOURCE_EXHAUSTED',
        headerTraceId: 'req_demo_geminicli_00f6',
        model: 'gemini-2.5-pro',
      },
      firstSeenAtMs: baseMs - 2 * DAY_MS,
      lastSeenAtMs: baseMs - 1 * DAY_MS,
      hitCount: 3,
      createdAtMs: baseMs - 2 * DAY_MS,
      updatedAtMs: baseMs - 20 * HOUR_MS,
    },
  ];
}

function createInitialArchives(baseMs: number): DemoArchiveRecord[] {
  const run1Id = 'arc_demo_retention_001';
  const run1Created = baseMs - 18 * DAY_MS;
  const run2Id = 'arc_demo_manual_002';
  const run2Created = baseMs - 2 * DAY_MS;

  return [
    {
      run: {
        id: run1Id,
        mode: 'retention',
        status: 'completed',
        cutoff_timestamp_ms: baseMs - 36 * DAY_MS,
        target_event_id: 142,
        event_count: 142,
        estimated_bytes: 284_000,
        last_archived_event_id: 142,
        archived_event_count: 142,
        archived_uncompressed_bytes: 279_420,
        archived_compressed_bytes: 58_110,
        last_deleted_event_id: 142,
        deleted_event_count: 142,
        created_at_ms: run1Created,
        updated_at_ms: run1Created + 42_000,
        started_at_ms: run1Created + 1_200,
        archived_at_ms: run1Created + 18_400,
        verified_at_ms: run1Created + 24_900,
        delete_started_at_ms: run1Created + 27_000,
        completed_at_ms: run1Created + 42_000,
        has_error: false,
      },
      segments: [
        {
          run_id: run1Id,
          sequence: 1,
          status: 'verified',
          first_event_id: 1,
          last_event_id: 142,
          min_timestamp_ms: baseMs - 65 * DAY_MS,
          max_timestamp_ms: baseMs - 36 * DAY_MS,
          event_count: 142,
          uncompressed_bytes: 279_420,
          compressed_bytes: 58_110,
          created_at_ms: run1Created + 18_400,
          verified_at_ms: run1Created + 24_900,
        },
      ],
    },
    {
      run: {
        id: run2Id,
        mode: 'manual',
        status: 'verified',
        cutoff_timestamp_ms: baseMs - 30 * DAY_MS,
        target_event_id: 12,
        event_count: 12,
        estimated_bytes: 24_600,
        last_archived_event_id: 12,
        archived_event_count: 12,
        archived_uncompressed_bytes: 23_880,
        archived_compressed_bytes: 6_240,
        last_deleted_event_id: 0,
        deleted_event_count: 0,
        created_at_ms: run2Created,
        updated_at_ms: run2Created + 9_500,
        started_at_ms: run2Created + 800,
        archived_at_ms: run2Created + 6_200,
        verified_at_ms: run2Created + 9_500,
        has_error: false,
      },
      segments: [
        {
          run_id: run2Id,
          sequence: 1,
          status: 'verified',
          first_event_id: 1,
          last_event_id: 12,
          min_timestamp_ms: baseMs - 35 * DAY_MS,
          max_timestamp_ms: baseMs - 30 * DAY_MS,
          event_count: 12,
          uncompressed_bytes: 23_880,
          compressed_bytes: 6_240,
          created_at_ms: run2Created + 6_200,
          verified_at_ms: run2Created + 9_500,
        },
      ],
    },
  ];
}

function createInitialImportSessions(baseMs: number): DemoUsageImportSession[] {
  const created = baseMs - 5 * DAY_MS;
  return [
    {
      id: 'imp_demo_backfill_001',
      filename: 'cpamp-oct-staging-backfill.jsonl',
      status: 'completed',
      size_bytes: 148_240,
      received_bytes: 148_240,
      received_prefix_sha256: sha256HexSync('cpamp-oct-staging-backfill.jsonl'),
      chunk_size_bytes: 1_048_576,
      created_at_ms: created,
      updated_at_ms: created + 12_400,
      expires_at_ms: created + DAY_MS,
      retryable: false,
      has_error: false,
      result: {
        format: 'jsonl',
        added: 142,
        skipped: 4,
        total: 146,
        failed: 0,
        unsupported: 0,
        warnings: [],
      },
      chunksText: '',
    },
  ];
}

function createSeededState(): DemoAnalyticsState {
  const baseMs = nowMs();
  const events = createSyntheticEvents(baseMs);
  const nextEventId = (events[events.length - 1]?.id ?? 0) + 1;
  return {
    events,
    nextEventId,
    modelPrices: createDefaultModelPrices(baseMs),
    apiKeyAliases: DEMO_API_KEYS.map((key, idx) => ({
      apiKeyHash: key.apiKeyHash,
      alias: key.alias,
      updatedAtMs: baseMs - (idx + 1) * DAY_MS,
      apiKeyId: key.apiKeyId,
      maskedPreview: key.maskedPreview,
      origin: key.origin,
      lifecycle: key.lifecycle,
    })),
    candidates: createInitialCandidates(baseMs),
    archives: createInitialArchives(baseMs),
    importSessions: createInitialImportSessions(baseMs),
    archivedEventCount: 154,
    deletedEventCount: 142,
    aggregateRebuiltAtMs: baseMs - 15 * MINUTE_MS,
    migrationUpdatedAtMs: baseMs - 6 * HOUR_MS,
  };
}

let state: DemoAnalyticsState = createSeededState();

export function resetAnalyticsAndMonitoringState(): void {
  state = createSeededState();
}

function getAliasMap(): Map<string, DemoApiKeyAlias> {
  const map = new Map<string, DemoApiKeyAlias>();
  for (const item of state.apiKeyAliases) {
    map.set(item.apiKeyHash.toLowerCase(), item);
  }
  return map;
}

function ratio(part: number, total: number): number {
  return total > 0 ? part / total : 0;
}

function percentile(values: number[], p: number): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[idx];
}

function cacheHitTotalsForEvent(ev: DemoUsageEvent): { hitTokens: number; inputTokens: number } {
  return {
    hitTokens: Math.max(0, ev.cached_tokens) + Math.max(0, ev.cache_read_tokens),
    inputTokens: Math.max(0, ev.input_tokens),
  };
}

function buildCredentialId(ev: DemoUsageEvent): string {
  return `credential:${ev.auth_provider_snapshot}:${ev.auth_file_snapshot || ev.auth_index}`;
}

interface AnalyticsFiltersInput {
  models?: string[];
  providers?: string[];
  accounts?: string[];
  credential_ids?: string[];
  auth_files?: string[];
  auth_indices?: string[];
  api_key_hashes?: string[];
  source_hashes?: string[];
  project_ids?: string[];
  request_types?: string[];
  header_error_kinds?: string[];
  header_error_codes?: string[];
  header_quota_plans?: string[];
  header_trace_ids?: string[];
  include_failed?: boolean;
  failed_only?: boolean;
  min_latency_ms?: number;
  cache_status?: string;
}

function toLowerSet(values?: string[]): Set<string> | null {
  if (!Array.isArray(values) || values.length === 0) return null;
  const cleaned = values.map((v) => String(v).trim().toLowerCase()).filter(Boolean);
  return cleaned.length > 0 ? new Set(cleaned) : null;
}

function matchesEventFilters(
  ev: DemoUsageEvent,
  filters: AnalyticsFiltersInput | undefined,
  searchQuery?: string,
  searchApiKeyHash?: string
): boolean {
  if (filters) {
    const models = toLowerSet(filters.models);
    if (
      models &&
      !models.has(ev.model.toLowerCase()) &&
      !models.has(ev.analytics_model.toLowerCase()) &&
      !models.has(ev.resolved_model.toLowerCase())
    ) {
      return false;
    }

    const providers = toLowerSet(filters.providers);
    if (providers && !providers.has(ev.auth_provider_snapshot.toLowerCase())) {
      return false;
    }

    const accounts = toLowerSet(filters.accounts);
    if (accounts) {
      const accountCandidates = [
        ev.account_snapshot,
        ev.auth_label_snapshot,
        ev.source,
        `monitoring-account:${ev.auth_provider_snapshot}:${ev.account_snapshot || ev.auth_index}`,
      ].map((v) => v.toLowerCase());
      if (!accountCandidates.some((c) => accounts.has(c))) {
        return false;
      }
    }

    const credentialIds = toLowerSet(filters.credential_ids);
    if (credentialIds) {
      const credCandidates = [
        buildCredentialId(ev),
        ev.auth_file_snapshot,
        ev.auth_index,
      ].map((v) => v.toLowerCase());
      if (!credCandidates.some((c) => credentialIds.has(c))) {
        return false;
      }
    }

    const authFiles = toLowerSet(filters.auth_files);
    if (
      authFiles &&
      !authFiles.has(ev.auth_file_snapshot.toLowerCase()) &&
      !authFiles.has(ev.source.toLowerCase())
    ) {
      return false;
    }

    const authIndices = toLowerSet(filters.auth_indices);
    if (authIndices && !authIndices.has(ev.auth_index.toLowerCase())) {
      return false;
    }

    const apiKeyHashes = toLowerSet(filters.api_key_hashes);
    if (apiKeyHashes && !apiKeyHashes.has(ev.api_key_hash.toLowerCase())) {
      return false;
    }

    const sourceHashes = toLowerSet(filters.source_hashes);
    if (sourceHashes && !sourceHashes.has(ev.source_hash.toLowerCase())) {
      return false;
    }

    const projectIds = toLowerSet(filters.project_ids);
    if (projectIds && !projectIds.has((ev.auth_project_id_snapshot ?? '').toLowerCase())) {
      return false;
    }

    const requestTypes = toLowerSet(filters.request_types);
    if (requestTypes && !requestTypes.has(ev.endpoint.toLowerCase())) {
      return false;
    }

    const errorKinds = toLowerSet(filters.header_error_kinds);
    if (errorKinds && !errorKinds.has((ev.header_error_kind ?? '').toLowerCase())) {
      return false;
    }

    const errorCodes = toLowerSet(filters.header_error_codes);
    if (errorCodes && !errorCodes.has((ev.header_error_code ?? '').toLowerCase())) {
      return false;
    }

    const quotaPlans = toLowerSet(filters.header_quota_plans);
    if (quotaPlans && !quotaPlans.has((ev.header_quota_plan_type ?? '').toLowerCase())) {
      return false;
    }

    const traceIds = toLowerSet(filters.header_trace_ids);
    if (traceIds && !traceIds.has((ev.header_trace_id ?? '').toLowerCase())) {
      return false;
    }

    if (filters.failed_only === true && !ev.failed) {
      return false;
    }
    if (filters.include_failed === false && ev.failed) {
      return false;
    }

    if (typeof filters.min_latency_ms === 'number' && filters.min_latency_ms > 0) {
      if (ev.latency_ms === null || ev.latency_ms < filters.min_latency_ms) {
        return false;
      }
    }

    if (filters.cache_status === 'hit') {
      if (ev.cached_tokens + ev.cache_read_tokens <= 0) return false;
    } else if (filters.cache_status === 'miss') {
      if (ev.cached_tokens + ev.cache_read_tokens > 0) return false;
    }
  }

  const trimmedHashSearch = searchApiKeyHash?.trim().toLowerCase();
  if (trimmedHashSearch && !ev.api_key_hash.toLowerCase().includes(trimmedHashSearch)) {
    return false;
  }

  const q = searchQuery?.trim().toLowerCase();
  if (q) {
    const alias = getAliasMap().get(ev.api_key_hash.toLowerCase());
    const haystack = [
      ev.request_id,
      ev.event_hash,
      ev.model,
      ev.endpoint,
      ev.auth_index,
      ev.source,
      ev.account_snapshot,
      ev.auth_label_snapshot,
      ev.auth_file_snapshot,
      ev.auth_provider_snapshot,
      ev.auth_project_id_snapshot,
      ev.api_key_hash,
      alias?.alias,
      alias?.maskedPreview,
      ev.fail_summary,
      ev.header_error_kind,
      ev.header_error_code,
      ev.header_trace_id,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    if (!haystack.includes(q)) return false;
  }

  return true;
}

function getTimeZoneDateParts(
  timestampMs: number,
  timeZone?: string
): { year: number; month: number; day: number; hour: number; weekday: number } {
  const dt = new Date(timestampMs);
  if (timeZone) {
    try {
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        hourCycle: 'h23',
        weekday: 'short',
      });
      const parts = formatter.formatToParts(dt);
      const map: Record<string, string> = {};
      for (const p of parts) {
        map[p.type] = p.value;
      }
      const weekdayMap: Record<string, number> = {
        Sun: 0,
        Mon: 1,
        Tue: 2,
        Wed: 3,
        Thu: 4,
        Fri: 5,
        Sat: 6,
      };
      return {
        year: Number(map.year ?? dt.getUTCFullYear()),
        month: Number(map.month ?? dt.getUTCMonth() + 1),
        day: Number(map.day ?? dt.getUTCDate()),
        hour: Number(map.hour ?? dt.getUTCHours()) % 24,
        weekday: weekdayMap[map.weekday ?? ''] ?? dt.getUTCDay(),
      };
    } catch {
      // Fallback to UTC when timezone identifier is invalid
    }
  }
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
    hour: dt.getUTCHours(),
    weekday: dt.getUTCDay(),
  };
}

function formatBucketLabel(bucketMs: number, granularity: 'hour' | 'day', timeZone?: string): string {
  const p = getTimeZoneDateParts(bucketMs, timeZone);
  const mm = String(p.month).padStart(2, '0');
  const dd = String(p.day).padStart(2, '0');
  if (granularity === 'day') {
    return `${mm}-${dd}`;
  }
  const hh = String(p.hour).padStart(2, '0');
  return `${mm}-${dd} ${hh}:00`;
}

function buildTimelineBuckets(
  events: DemoUsageEvent[],
  fromMs: number,
  toMs: number,
  granularity: 'hour' | 'day',
  timeZone?: string
): DemoTimelinePoint[] {
  const stepMs = granularity === 'day' ? DAY_MS : HOUR_MS;
  const startAligned = Math.floor(fromMs / stepMs) * stepMs;
  const endAligned = Math.floor(Math.max(fromMs, toMs - 1) / stepMs) * stepMs;

  type BucketAcc = {
    bucket_ms: number;
    bucket_end_ms: number;
    label: string;
    calls: number;
    success: number;
    failure: number;
    input_tokens: number;
    output_tokens: number;
    cached_tokens: number;
    cache_read_tokens: number;
    cache_creation_tokens: number;
    reasoning_tokens: number;
    total_tokens: number;
    cost: number;
    latencies: number[];
    ttfts: number[];
    cacheHitTokens: number;
    cacheInputTokens: number;
  };

  const buckets = new Map<number, BucketAcc>();
  for (let b = startAligned; b <= endAligned; b += stepMs) {
    buckets.set(b, {
      bucket_ms: b,
      bucket_end_ms: b + stepMs,
      label: formatBucketLabel(b, granularity, timeZone),
      calls: 0,
      success: 0,
      failure: 0,
      input_tokens: 0,
      output_tokens: 0,
      cached_tokens: 0,
      cache_read_tokens: 0,
      cache_creation_tokens: 0,
      reasoning_tokens: 0,
      total_tokens: 0,
      cost: 0,
      latencies: [],
      ttfts: [],
      cacheHitTokens: 0,
      cacheInputTokens: 0,
    });
  }

  for (const ev of events) {
    const key = Math.floor(ev.timestamp_ms / stepMs) * stepMs;
    const acc = buckets.get(key);
    if (!acc) continue;
    acc.calls += 1;
    if (ev.failed) acc.failure += 1;
    else acc.success += 1;
    acc.input_tokens += ev.input_tokens;
    acc.output_tokens += ev.output_tokens;
    acc.cached_tokens += ev.cached_tokens;
    acc.cache_read_tokens += ev.cache_read_tokens;
    acc.cache_creation_tokens += ev.cache_creation_tokens;
    acc.reasoning_tokens += ev.reasoning_tokens;
    acc.total_tokens += ev.total_tokens;
    acc.cost += computeEventCost(ev, state.modelPrices);
    if (ev.latency_ms !== null) acc.latencies.push(ev.latency_ms);
    if (ev.ttft_ms !== null) acc.ttfts.push(ev.ttft_ms);
    const cacheTotals = cacheHitTotalsForEvent(ev);
    acc.cacheHitTokens += cacheTotals.hitTokens;
    acc.cacheInputTokens += cacheTotals.inputTokens;
  }

  return Array.from(buckets.values()).map((b) => {
    const avgLatency =
      b.latencies.length > 0
        ? b.latencies.reduce((s, v) => s + v, 0) / b.latencies.length
        : null;
    return {
      bucket_ms: b.bucket_ms,
      bucket_end_ms: b.bucket_end_ms,
      label: b.label,
      calls: b.calls,
      tokens: b.total_tokens,
      success: b.success,
      failure: b.failure,
      input_tokens: b.input_tokens,
      output_tokens: b.output_tokens,
      cached_tokens: b.cached_tokens,
      cache_read_tokens: b.cache_read_tokens,
      cache_creation_tokens: b.cache_creation_tokens,
      cache_hit_rate: Math.min(1, ratio(b.cacheHitTokens, b.cacheInputTokens)),
      reasoning_tokens: b.reasoning_tokens,
      total_tokens: b.total_tokens,
      cost: b.cost,
      average_latency_ms: avgLatency,
      p95_latency_ms: percentile(b.latencies, 95),
      p95_ttft_ms: percentile(b.ttfts, 95),
      success_rate: ratio(b.success, b.calls),
      failure_rate: ratio(b.failure, b.calls),
    };
  });
}

function buildModelStats(events: DemoUsageEvent[]) {
  const grouped = new Map<
    string,
    {
      model: string;
      calls: number;
      success_calls: number;
      failure_calls: number;
      input_tokens: number;
      output_tokens: number;
      cached_tokens: number;
      cache_read_tokens: number;
      cache_creation_tokens: number;
      cache_hit_tokens: number;
      cache_hit_input_tokens: number;
      total_tokens: number;
      cost: number;
      last_seen_ms: number;
    }
  >();

  for (const ev of events) {
    const existing = grouped.get(ev.model) ?? {
      model: ev.model,
      calls: 0,
      success_calls: 0,
      failure_calls: 0,
      input_tokens: 0,
      output_tokens: 0,
      cached_tokens: 0,
      cache_read_tokens: 0,
      cache_creation_tokens: 0,
      cache_hit_tokens: 0,
      cache_hit_input_tokens: 0,
      total_tokens: 0,
      cost: 0,
      last_seen_ms: 0,
    };
    existing.calls += 1;
    if (ev.failed) existing.failure_calls += 1;
    else existing.success_calls += 1;
    existing.input_tokens += ev.input_tokens;
    existing.output_tokens += ev.output_tokens;
    existing.cached_tokens += ev.cached_tokens;
    existing.cache_read_tokens += ev.cache_read_tokens;
    existing.cache_creation_tokens += ev.cache_creation_tokens;
    const cacheTotals = cacheHitTotalsForEvent(ev);
    existing.cache_hit_tokens += cacheTotals.hitTokens;
    existing.cache_hit_input_tokens += cacheTotals.inputTokens;
    existing.total_tokens += ev.total_tokens;
    existing.cost += computeEventCost(ev, state.modelPrices);
    existing.last_seen_ms = Math.max(existing.last_seen_ms, ev.timestamp_ms);
    grouped.set(ev.model, existing);
  }

  return Array.from(grouped.values())
    .map((row) => ({
      ...row,
      success_rate: ratio(row.success_calls, row.calls),
      cache_hit_rate: Math.min(1, ratio(row.cache_hit_tokens, row.cache_hit_input_tokens)),
    }))
    .sort((a, b) => b.calls - a.calls || b.cost - a.cost);
}

function buildSummaryForWindow(events: DemoUsageEvent[], fromMs: number, toMs: number, now: number) {
  let totalCalls = 0;
  let successCalls = 0;
  let failureCalls = 0;
  let inputTokens = 0;
  let outputTokens = 0;
  let cachedTokens = 0;
  let cacheReadTokens = 0;
  let cacheCreationTokens = 0;
  let reasoningTokens = 0;
  let totalTokens = 0;
  let totalCost = 0;
  let zeroTokenCalls = 0;
  let cacheHitTokens = 0;
  let cacheInputTokens = 0;
  const latencies: number[] = [];
  const ttfts: number[] = [];
  const zeroTokenModels = new Set<string>();

  for (const ev of events) {
    totalCalls += 1;
    if (ev.failed) failureCalls += 1;
    else successCalls += 1;
    inputTokens += ev.input_tokens;
    outputTokens += ev.output_tokens;
    cachedTokens += ev.cached_tokens;
    cacheReadTokens += ev.cache_read_tokens;
    cacheCreationTokens += ev.cache_creation_tokens;
    reasoningTokens += ev.reasoning_tokens;
    totalTokens += ev.total_tokens;
    totalCost += computeEventCost(ev, state.modelPrices);
    if (ev.total_tokens === 0) {
      zeroTokenCalls += 1;
      zeroTokenModels.add(ev.model);
    }
    if (ev.latency_ms !== null) latencies.push(ev.latency_ms);
    if (ev.ttft_ms !== null) ttfts.push(ev.ttft_ms);
    const cacheTotals = cacheHitTotalsForEvent(ev);
    cacheHitTokens += cacheTotals.hitTokens;
    cacheInputTokens += cacheTotals.inputTokens;
  }

  const rollingStart = now - ROLLING_WINDOW_MS;
  const rollingEvents = state.events.filter(
    (ev) => ev.timestamp_ms >= rollingStart && ev.timestamp_ms <= now
  );
  const rollingTokens = rollingEvents.reduce((sum, ev) => sum + ev.total_tokens, 0);

  const daysSpan = Math.max(1, (toMs - fromMs) / DAY_MS);
  const taskBuckets = buildTaskBuckets(events, 5, 500);
  const approxTasks = taskBuckets.length;
  const approxTaskFailures = taskBuckets.filter((b) => b.failure > 0).length;

  return {
    total_calls: totalCalls,
    success_calls: successCalls,
    failure_calls: failureCalls,
    success_rate: ratio(successCalls, totalCalls),
    input_tokens: inputTokens,
    output_tokens: outputTokens,
    cached_tokens: cachedTokens,
    cache_read_tokens: cacheReadTokens,
    cache_creation_tokens: cacheCreationTokens,
    cache_hit_rate: Math.min(1, ratio(cacheHitTokens, cacheInputTokens)),
    reasoning_tokens: reasoningTokens,
    total_tokens: totalTokens,
    total_cost: totalCost,
    average_cost_per_call: ratio(totalCost, totalCalls),
    average_latency_ms:
      latencies.length > 0 ? latencies.reduce((s, v) => s + v, 0) / latencies.length : null,
    p95_latency_ms: percentile(latencies, 95),
    p95_ttft_ms: percentile(ttfts, 95),
    zero_token_calls: zeroTokenCalls,
    rpm_30m: rollingEvents.length / ROLLING_WINDOW_MINUTES,
    tpm_30m: rollingTokens / ROLLING_WINDOW_MINUTES,
    avg_daily_requests: totalCalls / daysSpan,
    avg_daily_tokens: totalTokens / daysSpan,
    approx_tasks: approxTasks,
    approx_task_failures: approxTaskFailures,
    approx_task_success_rate: approxTasks > 0 ? (approxTasks - approxTaskFailures) / approxTasks : 1,
    zero_token_models: Array.from(zeroTokenModels),
  };
}

function buildTaskBuckets(events: DemoUsageEvent[], bucketMinutes = 5, limit = 100) {
  const spanMs = Math.max(1, bucketMinutes) * MINUTE_MS;
  const grouped = new Map<
    string,
    {
      bucket_key: string;
      total: number;
      success: number;
      failure: number;
      first_ms: number;
      last_ms: number;
      source: string;
      source_hash: string;
      auth_index: string;
      models: Set<string>;
      endpoints: Set<string>;
      input_tokens: number;
      output_tokens: number;
      cached_tokens: number;
      cache_read_tokens: number;
      cache_creation_tokens: number;
      total_tokens: number;
      latencies: number[];
    }
  >();

  for (const ev of events) {
    const bucketStart = Math.floor(ev.timestamp_ms / spanMs) * spanMs;
    const key = `${ev.auth_index}:${ev.api_key_hash.slice(0, 8)}:${bucketStart}`;
    const acc = grouped.get(key) ?? {
      bucket_key: key,
      total: 0,
      success: 0,
      failure: 0,
      first_ms: ev.timestamp_ms,
      last_ms: ev.timestamp_ms,
      source: ev.source,
      source_hash: ev.source_hash,
      auth_index: ev.auth_index,
      models: new Set<string>(),
      endpoints: new Set<string>(),
      input_tokens: 0,
      output_tokens: 0,
      cached_tokens: 0,
      cache_read_tokens: 0,
      cache_creation_tokens: 0,
      total_tokens: 0,
      latencies: [],
    };
    acc.total += 1;
    if (ev.failed) acc.failure += 1;
    else acc.success += 1;
    acc.first_ms = Math.min(acc.first_ms, ev.timestamp_ms);
    acc.last_ms = Math.max(acc.last_ms, ev.timestamp_ms);
    acc.models.add(ev.model);
    acc.endpoints.add(ev.endpoint);
    acc.input_tokens += ev.input_tokens;
    acc.output_tokens += ev.output_tokens;
    acc.cached_tokens += ev.cached_tokens;
    acc.cache_read_tokens += ev.cache_read_tokens;
    acc.cache_creation_tokens += ev.cache_creation_tokens;
    acc.total_tokens += ev.total_tokens;
    if (ev.latency_ms !== null) acc.latencies.push(ev.latency_ms);
    grouped.set(key, acc);
  }

  return Array.from(grouped.values())
    .sort((a, b) => b.last_ms - a.last_ms)
    .slice(0, limit)
    .map((b) => ({
      bucket_key: b.bucket_key,
      total: b.total,
      success: b.success,
      failure: b.failure,
      first_ms: b.first_ms,
      last_ms: b.last_ms,
      source: b.source,
      source_hash: b.source_hash,
      auth_index: b.auth_index,
      models: Array.from(b.models),
      endpoints: Array.from(b.endpoints),
      input_tokens: b.input_tokens,
      output_tokens: b.output_tokens,
      cached_tokens: b.cached_tokens,
      cache_read_tokens: b.cache_read_tokens,
      cache_creation_tokens: b.cache_creation_tokens,
      total_tokens: b.total_tokens,
      average_latency_ms:
        b.latencies.length > 0
          ? b.latencies.reduce((s, v) => s + v, 0) / b.latencies.length
          : null,
      max_latency_ms: b.latencies.length > 0 ? Math.max(...b.latencies) : null,
    }));
}

function buildChannelShare(events: DemoUsageEvent[]) {
  const grouped = new Map<
    string,
    {
      auth_index: string;
      source: string;
      account_snapshot: string;
      auth_label_snapshot: string;
      auth_provider_snapshot: string;
      calls: number;
      success: number;
      failure: number;
      tokens: number;
      cost: number;
      latencies: number[];
    }
  >();

  for (const ev of events) {
    const acc = grouped.get(ev.auth_index) ?? {
      auth_index: ev.auth_index,
      source: ev.source,
      account_snapshot: ev.account_snapshot,
      auth_label_snapshot: ev.auth_label_snapshot,
      auth_provider_snapshot: ev.auth_provider_snapshot,
      calls: 0,
      success: 0,
      failure: 0,
      tokens: 0,
      cost: 0,
      latencies: [],
    };
    acc.calls += 1;
    if (ev.failed) acc.failure += 1;
    else acc.success += 1;
    acc.tokens += ev.total_tokens;
    acc.cost += computeEventCost(ev, state.modelPrices);
    if (ev.latency_ms !== null) acc.latencies.push(ev.latency_ms);
    grouped.set(ev.auth_index, acc);
  }

  return Array.from(grouped.values())
    .map((c) => ({
      auth_index: c.auth_index,
      source: c.source,
      account_snapshot: c.account_snapshot,
      auth_label_snapshot: c.auth_label_snapshot,
      auth_provider_snapshot: c.auth_provider_snapshot,
      calls: c.calls,
      success: c.success,
      failure: c.failure,
      tokens: c.tokens,
      cost: c.cost,
      average_latency_ms:
        c.latencies.length > 0
          ? c.latencies.reduce((s, v) => s + v, 0) / c.latencies.length
          : null,
    }))
    .sort((a, b) => b.calls - a.calls);
}

function buildFailureSources(events: DemoUsageEvent[], limit = 20) {
  const grouped = new Map<
    string,
    {
      source: string;
      source_hash: string;
      auth_index: string;
      account_snapshot: string;
      auth_label_snapshot: string;
      auth_provider_snapshot: string;
      calls: number;
      failure: number;
      last_seen_ms: number;
      latencies: number[];
    }
  >();

  for (const ev of events) {
    const key = `${ev.source_hash}::${ev.auth_index}`;
    const acc = grouped.get(key) ?? {
      source: ev.source,
      source_hash: ev.source_hash,
      auth_index: ev.auth_index,
      account_snapshot: ev.account_snapshot,
      auth_label_snapshot: ev.auth_label_snapshot,
      auth_provider_snapshot: ev.auth_provider_snapshot,
      calls: 0,
      failure: 0,
      last_seen_ms: 0,
      latencies: [],
    };
    acc.calls += 1;
    if (ev.failed) {
      acc.failure += 1;
      acc.last_seen_ms = Math.max(acc.last_seen_ms, ev.timestamp_ms);
    }
    if (ev.latency_ms !== null) acc.latencies.push(ev.latency_ms);
    grouped.set(key, acc);
  }

  return Array.from(grouped.values())
    .filter((item) => item.failure > 0)
    .sort((a, b) => b.failure - a.failure || b.last_seen_ms - a.last_seen_ms)
    .slice(0, limit)
    .map((item) => ({
      source: item.source,
      source_hash: item.source_hash,
      auth_index: item.auth_index,
      account_snapshot: item.account_snapshot,
      auth_label_snapshot: item.auth_label_snapshot,
      auth_provider_snapshot: item.auth_provider_snapshot,
      calls: item.calls,
      failure: item.failure,
      last_seen_ms: item.last_seen_ms,
      average_latency_ms:
        item.latencies.length > 0
          ? item.latencies.reduce((s, v) => s + v, 0) / item.latencies.length
          : null,
    }));
}

function buildAccountStats(events: DemoUsageEvent[]) {
  const grouped = new Map<
    string,
    {
      id: string;
      account_snapshot: string;
      auth_label_snapshot: string;
      auth_provider_snapshot: string;
      auth_indices: Set<string>;
      sources: Set<string>;
      source_hashes: Set<string>;
      calls: number;
      success_calls: number;
      failure_calls: number;
      input_tokens: number;
      output_tokens: number;
      cached_tokens: number;
      cache_read_tokens: number;
      cache_creation_tokens: number;
      total_tokens: number;
      cost: number;
      latencies: number[];
      last_seen_ms: number;
      events: DemoUsageEvent[];
    }
  >();

  for (const ev of events) {
    const id = `monitoring-account:${ev.auth_provider_snapshot}:${ev.account_snapshot || ev.auth_index}`;
    const acc = grouped.get(id) ?? {
      id,
      account_snapshot: ev.account_snapshot,
      auth_label_snapshot: ev.auth_label_snapshot,
      auth_provider_snapshot: ev.auth_provider_snapshot,
      auth_indices: new Set<string>(),
      sources: new Set<string>(),
      source_hashes: new Set<string>(),
      calls: 0,
      success_calls: 0,
      failure_calls: 0,
      input_tokens: 0,
      output_tokens: 0,
      cached_tokens: 0,
      cache_read_tokens: 0,
      cache_creation_tokens: 0,
      total_tokens: 0,
      cost: 0,
      latencies: [],
      last_seen_ms: 0,
      events: [],
    };
    acc.auth_indices.add(ev.auth_index);
    acc.sources.add(ev.source);
    acc.source_hashes.add(ev.source_hash);
    acc.calls += 1;
    if (ev.failed) acc.failure_calls += 1;
    else acc.success_calls += 1;
    acc.input_tokens += ev.input_tokens;
    acc.output_tokens += ev.output_tokens;
    acc.cached_tokens += ev.cached_tokens;
    acc.cache_read_tokens += ev.cache_read_tokens;
    acc.cache_creation_tokens += ev.cache_creation_tokens;
    acc.total_tokens += ev.total_tokens;
    acc.cost += computeEventCost(ev, state.modelPrices);
    if (ev.latency_ms !== null) acc.latencies.push(ev.latency_ms);
    acc.last_seen_ms = Math.max(acc.last_seen_ms, ev.timestamp_ms);
    acc.events.push(ev);
    grouped.set(id, acc);
  }

  return Array.from(grouped.values())
    .map((acc) => ({
      id: acc.id,
      account_snapshot: acc.account_snapshot,
      auth_label_snapshot: acc.auth_label_snapshot,
      auth_provider_snapshot: acc.auth_provider_snapshot,
      auth_indices: Array.from(acc.auth_indices),
      sources: Array.from(acc.sources),
      source_hashes: Array.from(acc.source_hashes),
      calls: acc.calls,
      success_calls: acc.success_calls,
      failure_calls: acc.failure_calls,
      success_rate: ratio(acc.success_calls, acc.calls),
      input_tokens: acc.input_tokens,
      output_tokens: acc.output_tokens,
      cached_tokens: acc.cached_tokens,
      cache_read_tokens: acc.cache_read_tokens,
      cache_creation_tokens: acc.cache_creation_tokens,
      total_tokens: acc.total_tokens,
      cost: acc.cost,
      average_latency_ms:
        acc.latencies.length > 0
          ? acc.latencies.reduce((s, v) => s + v, 0) / acc.latencies.length
          : null,
      last_seen_ms: acc.last_seen_ms,
      models: buildModelStats(acc.events),
    }))
    .sort((a, b) => b.calls - a.calls || b.cost - a.cost);
}

function buildCredentialStats(events: DemoUsageEvent[]) {
  const grouped = new Map<
    string,
    {
      id: string;
      auth_file_snapshot: string;
      auth_index: string;
      source: string;
      source_hash: string;
      account_snapshot: string;
      auth_label_snapshot: string;
      auth_provider_snapshot: string;
      auth_account_id_snapshot?: string;
      auth_project_id_snapshot?: string;
      calls: number;
      success_calls: number;
      failure_calls: number;
      input_tokens: number;
      output_tokens: number;
      cached_tokens: number;
      cache_read_tokens: number;
      cache_creation_tokens: number;
      total_tokens: number;
      cost: number;
      latencies: number[];
      last_seen_ms: number;
      events: DemoUsageEvent[];
    }
  >();

  for (const ev of events) {
    const id = buildCredentialId(ev);
    const acc = grouped.get(id) ?? {
      id,
      auth_file_snapshot: ev.auth_file_snapshot,
      auth_index: ev.auth_index,
      source: ev.source,
      source_hash: ev.source_hash,
      account_snapshot: ev.account_snapshot,
      auth_label_snapshot: ev.auth_label_snapshot,
      auth_provider_snapshot: ev.auth_provider_snapshot,
      auth_account_id_snapshot: ev.auth_account_id_snapshot,
      auth_project_id_snapshot: ev.auth_project_id_snapshot,
      calls: 0,
      success_calls: 0,
      failure_calls: 0,
      input_tokens: 0,
      output_tokens: 0,
      cached_tokens: 0,
      cache_read_tokens: 0,
      cache_creation_tokens: 0,
      total_tokens: 0,
      cost: 0,
      latencies: [],
      last_seen_ms: 0,
      events: [],
    };
    acc.calls += 1;
    if (ev.failed) acc.failure_calls += 1;
    else acc.success_calls += 1;
    acc.input_tokens += ev.input_tokens;
    acc.output_tokens += ev.output_tokens;
    acc.cached_tokens += ev.cached_tokens;
    acc.cache_read_tokens += ev.cache_read_tokens;
    acc.cache_creation_tokens += ev.cache_creation_tokens;
    acc.total_tokens += ev.total_tokens;
    acc.cost += computeEventCost(ev, state.modelPrices);
    if (ev.latency_ms !== null) acc.latencies.push(ev.latency_ms);
    acc.last_seen_ms = Math.max(acc.last_seen_ms, ev.timestamp_ms);
    acc.events.push(ev);
    grouped.set(id, acc);
  }

  return Array.from(grouped.values())
    .map((acc) => ({
      id: acc.id,
      auth_file_snapshot: acc.auth_file_snapshot,
      auth_index: acc.auth_index,
      source: acc.source,
      source_hash: acc.source_hash,
      account_snapshot: acc.account_snapshot,
      auth_label_snapshot: acc.auth_label_snapshot,
      auth_provider_snapshot: acc.auth_provider_snapshot,
      ...(acc.auth_account_id_snapshot
        ? { auth_account_id_snapshot: acc.auth_account_id_snapshot }
        : {}),
      ...(acc.auth_project_id_snapshot
        ? { auth_project_id_snapshot: acc.auth_project_id_snapshot }
        : {}),
      calls: acc.calls,
      success_calls: acc.success_calls,
      failure_calls: acc.failure_calls,
      success_rate: ratio(acc.success_calls, acc.calls),
      input_tokens: acc.input_tokens,
      output_tokens: acc.output_tokens,
      cached_tokens: acc.cached_tokens,
      cache_read_tokens: acc.cache_read_tokens,
      cache_creation_tokens: acc.cache_creation_tokens,
      total_tokens: acc.total_tokens,
      cost: acc.cost,
      average_latency_ms:
        acc.latencies.length > 0
          ? acc.latencies.reduce((s, v) => s + v, 0) / acc.latencies.length
          : null,
      last_seen_ms: acc.last_seen_ms,
      models: buildModelStats(acc.events),
    }))
    .sort((a, b) => b.calls - a.calls || b.cost - a.cost);
}

function buildCredentialTimeline(
  events: DemoUsageEvent[],
  fromMs: number,
  toMs: number,
  granularity: 'hour' | 'day',
  timeZone?: string
) {
  const stepMs = granularity === 'day' ? DAY_MS : HOUR_MS;
  const startAligned = Math.floor(fromMs / stepMs) * stepMs;
  const endAligned = Math.floor(Math.max(fromMs, toMs - 1) / stepMs) * stepMs;
  const credentials = buildCredentialStats(events).slice(0, 6);
  const credIds = new Set(credentials.map((c) => c.id));
  const byCredAndBucket = new Map<string, DemoUsageEvent[]>();

  for (const ev of events) {
    const cid = buildCredentialId(ev);
    if (!credIds.has(cid)) continue;
    const b = Math.floor(ev.timestamp_ms / stepMs) * stepMs;
    const key = `${cid}::${b}`;
    const list = byCredAndBucket.get(key) ?? [];
    list.push(ev);
    byCredAndBucket.set(key, list);
  }

  const out: Array<Record<string, unknown>> = [];
  for (const cred of credentials) {
    for (let b = startAligned; b <= endAligned; b += stepMs) {
      const bucketEvents = byCredAndBucket.get(`${cred.id}::${b}`) ?? [];
      if (bucketEvents.length === 0) continue;
      let success = 0;
      let failure = 0;
      let input = 0;
      let output = 0;
      let cached = 0;
      let cacheRead = 0;
      let cacheCreation = 0;
      let reasoning = 0;
      let total = 0;
      let cost = 0;
      const latencies: number[] = [];
      for (const ev of bucketEvents) {
        if (ev.failed) failure += 1;
        else success += 1;
        input += ev.input_tokens;
        output += ev.output_tokens;
        cached += ev.cached_tokens;
        cacheRead += ev.cache_read_tokens;
        cacheCreation += ev.cache_creation_tokens;
        reasoning += ev.reasoning_tokens;
        total += ev.total_tokens;
        cost += computeEventCost(ev, state.modelPrices);
        if (ev.latency_ms !== null) latencies.push(ev.latency_ms);
      }
      out.push({
        id: cred.id,
        label: cred.auth_label_snapshot,
        auth_file_snapshot: cred.auth_file_snapshot,
        auth_index: cred.auth_index,
        source: cred.source,
        source_hash: cred.source_hash,
        account_snapshot: cred.account_snapshot,
        auth_label_snapshot: cred.auth_label_snapshot,
        auth_provider_snapshot: cred.auth_provider_snapshot,
        bucket_ms: b,
        bucket_label: formatBucketLabel(b, granularity, timeZone),
        calls: bucketEvents.length,
        tokens: total,
        success,
        failure,
        input_tokens: input,
        output_tokens: output,
        cached_tokens: cached,
        cache_read_tokens: cacheRead,
        cache_creation_tokens: cacheCreation,
        reasoning_tokens: reasoning,
        total_tokens: total,
        cost,
        average_latency_ms:
          latencies.length > 0
            ? latencies.reduce((s, v) => s + v, 0) / latencies.length
            : null,
        success_rate: ratio(success, bucketEvents.length),
        failure_rate: ratio(failure, bucketEvents.length),
      });
    }
  }
  return out;
}

function buildApiKeyStats(events: DemoUsageEvent[]) {
  const grouped = new Map<
    string,
    {
      api_key_hash: string;
      auth_indices: Set<string>;
      sources: Set<string>;
      source_hashes: Set<string>;
      calls: number;
      success_calls: number;
      failure_calls: number;
      input_tokens: number;
      output_tokens: number;
      cached_tokens: number;
      cache_read_tokens: number;
      cache_creation_tokens: number;
      total_tokens: number;
      cost: number;
      latencies: number[];
      last_seen_ms: number;
      events: DemoUsageEvent[];
    }
  >();

  for (const ev of events) {
    const hash = ev.api_key_hash;
    const acc = grouped.get(hash) ?? {
      api_key_hash: hash,
      auth_indices: new Set<string>(),
      sources: new Set<string>(),
      source_hashes: new Set<string>(),
      calls: 0,
      success_calls: 0,
      failure_calls: 0,
      input_tokens: 0,
      output_tokens: 0,
      cached_tokens: 0,
      cache_read_tokens: 0,
      cache_creation_tokens: 0,
      total_tokens: 0,
      cost: 0,
      latencies: [],
      last_seen_ms: 0,
      events: [],
    };
    acc.auth_indices.add(ev.auth_index);
    acc.sources.add(ev.source);
    acc.source_hashes.add(ev.source_hash);
    acc.calls += 1;
    if (ev.failed) acc.failure_calls += 1;
    else acc.success_calls += 1;
    acc.input_tokens += ev.input_tokens;
    acc.output_tokens += ev.output_tokens;
    acc.cached_tokens += ev.cached_tokens;
    acc.cache_read_tokens += ev.cache_read_tokens;
    acc.cache_creation_tokens += ev.cache_creation_tokens;
    acc.total_tokens += ev.total_tokens;
    acc.cost += computeEventCost(ev, state.modelPrices);
    if (ev.latency_ms !== null) acc.latencies.push(ev.latency_ms);
    acc.last_seen_ms = Math.max(acc.last_seen_ms, ev.timestamp_ms);
    acc.events.push(ev);
    grouped.set(hash, acc);
  }

  return Array.from(grouped.values())
    .map((acc) => {
      const contextsMap = new Map<string, DemoUsageEvent[]>();
      for (const ev of acc.events) {
        const ctxKey = `${ev.auth_index}::${ev.source_hash}`;
        const list = contextsMap.get(ctxKey) ?? [];
        list.push(ev);
        contextsMap.set(ctxKey, list);
      }

      const contexts = Array.from(contextsMap.entries()).map(([ctxId, ctxEvents]) => {
        const first = ctxEvents[0];
        let sCalls = 0;
        let fCalls = 0;
        let tokens = 0;
        let cost = 0;
        let lastSeen = 0;
        const lats: number[] = [];
        for (const ce of ctxEvents) {
          if (ce.failed) fCalls += 1;
          else sCalls += 1;
          tokens += ce.total_tokens;
          cost += computeEventCost(ce, state.modelPrices);
          lastSeen = Math.max(lastSeen, ce.timestamp_ms);
          if (ce.latency_ms !== null) lats.push(ce.latency_ms);
        }
        return {
          id: ctxId,
          account_snapshot: first.account_snapshot,
          auth_label_snapshot: first.auth_label_snapshot,
          auth_provider_snapshot: first.auth_provider_snapshot,
          auth_index: first.auth_index,
          source: first.source,
          source_hash: first.source_hash,
          calls: ctxEvents.length,
          success_calls: sCalls,
          failure_calls: fCalls,
          success_rate: ratio(sCalls, ctxEvents.length),
          failure_rate: ratio(fCalls, ctxEvents.length),
          total_tokens: tokens,
          cost,
          average_latency_ms:
            lats.length > 0 ? lats.reduce((s, v) => s + v, 0) / lats.length : null,
          last_seen_ms: lastSeen,
        };
      });

      const primary = acc.events[acc.events.length - 1];
      return {
        id: acc.api_key_hash,
        api_key_hash: acc.api_key_hash,
        account_snapshot: primary?.account_snapshot,
        auth_label_snapshot: primary?.auth_label_snapshot,
        auth_provider_snapshot: primary?.auth_provider_snapshot,
        auth_indices: Array.from(acc.auth_indices),
        sources: Array.from(acc.sources),
        source_hashes: Array.from(acc.source_hashes),
        calls: acc.calls,
        success_calls: acc.success_calls,
        failure_calls: acc.failure_calls,
        success_rate: ratio(acc.success_calls, acc.calls),
        input_tokens: acc.input_tokens,
        output_tokens: acc.output_tokens,
        cached_tokens: acc.cached_tokens,
        cache_read_tokens: acc.cache_read_tokens,
        cache_creation_tokens: acc.cache_creation_tokens,
        total_tokens: acc.total_tokens,
        cost: acc.cost,
        average_latency_ms:
          acc.latencies.length > 0
            ? acc.latencies.reduce((s, v) => s + v, 0) / acc.latencies.length
            : null,
        last_seen_ms: acc.last_seen_ms,
        models: buildModelStats(acc.events),
        contexts,
      };
    })
    .sort((a, b) => b.calls - a.calls || b.cost - a.cost);
}

function buildApiKeyTimeline(
  events: DemoUsageEvent[],
  fromMs: number,
  toMs: number,
  granularity: 'hour' | 'day',
  timeZone?: string
) {
  const stepMs = granularity === 'day' ? DAY_MS : HOUR_MS;
  const startAligned = Math.floor(fromMs / stepMs) * stepMs;
  const endAligned = Math.floor(Math.max(fromMs, toMs - 1) / stepMs) * stepMs;
  const byKeyAndBucket = new Map<string, DemoUsageEvent[]>();
  const keyHashes = new Set<string>();

  for (const ev of events) {
    keyHashes.add(ev.api_key_hash);
    const b = Math.floor(ev.timestamp_ms / stepMs) * stepMs;
    const mapKey = `${ev.api_key_hash}::${b}`;
    const list = byKeyAndBucket.get(mapKey) ?? [];
    list.push(ev);
    byKeyAndBucket.set(mapKey, list);
  }

  const out: Array<Record<string, unknown>> = [];
  for (const apiKeyHash of keyHashes) {
    for (let b = startAligned; b <= endAligned; b += stepMs) {
      const bucketEvents = byKeyAndBucket.get(`${apiKeyHash}::${b}`) ?? [];
      if (bucketEvents.length === 0) continue;
      let success = 0;
      let failure = 0;
      let input = 0;
      let output = 0;
      let cached = 0;
      let cacheRead = 0;
      let cacheCreation = 0;
      let reasoning = 0;
      let total = 0;
      let cost = 0;
      const latencies: number[] = [];
      for (const ev of bucketEvents) {
        if (ev.failed) failure += 1;
        else success += 1;
        input += ev.input_tokens;
        output += ev.output_tokens;
        cached += ev.cached_tokens;
        cacheRead += ev.cache_read_tokens;
        cacheCreation += ev.cache_creation_tokens;
        reasoning += ev.reasoning_tokens;
        total += ev.total_tokens;
        cost += computeEventCost(ev, state.modelPrices);
        if (ev.latency_ms !== null) latencies.push(ev.latency_ms);
      }
      out.push({
        api_key_hash: apiKeyHash,
        bucket_ms: b,
        bucket_label: formatBucketLabel(b, granularity, timeZone),
        calls: bucketEvents.length,
        tokens: total,
        success,
        failure,
        input_tokens: input,
        output_tokens: output,
        cached_tokens: cached,
        cache_read_tokens: cacheRead,
        cache_creation_tokens: cacheCreation,
        reasoning_tokens: reasoning,
        total_tokens: total,
        cost,
        average_latency_ms:
          latencies.length > 0
            ? latencies.reduce((s, v) => s + v, 0) / latencies.length
            : null,
        success_rate: ratio(success, bucketEvents.length),
        failure_rate: ratio(failure, bucketEvents.length),
      });
    }
  }
  return out;
}

function buildHeatmap(events: DemoUsageEvent[], timeZone?: string) {
  const aliases = getAliasMap();
  const cellEvents = new Map<string, DemoUsageEvent[]>();

  for (const ev of events) {
    const p = getTimeZoneDateParts(ev.timestamp_ms, timeZone);
    const key = `${p.weekday}:${p.hour}`;
    const list = cellEvents.get(key) ?? [];
    list.push(ev);
    cellEvents.set(key, list);
  }

  const buildContributors = (
    list: DemoUsageEvent[],
    totalCalls: number,
    keyFn: (ev: DemoUsageEvent) => { key: string; label?: string }
  ) => {
    const map = new Map<
      string,
      {
        key: string;
        label?: string;
        calls: number;
        success: number;
        failure: number;
        tokens: number;
        cost: number;
      }
    >();
    for (const ev of list) {
      const meta = keyFn(ev);
      const item = map.get(meta.key) ?? {
        key: meta.key,
        ...(meta.label ? { label: meta.label } : {}),
        calls: 0,
        success: 0,
        failure: 0,
        tokens: 0,
        cost: 0,
      };
      item.calls += 1;
      if (ev.failed) item.failure += 1;
      else item.success += 1;
      item.tokens += ev.total_tokens;
      item.cost += computeEventCost(ev, state.modelPrices);
      map.set(meta.key, item);
    }
    return Array.from(map.values())
      .sort((a, b) => b.calls - a.calls || b.cost - a.cost)
      .slice(0, 5)
      .map((item) => ({
        ...item,
        failure_rate: ratio(item.failure, item.calls),
        share: ratio(item.calls, totalCalls),
      }));
  };

  const out: Array<Record<string, unknown>> = [];
  for (let weekday = 0; weekday < 7; weekday += 1) {
    for (let hour = 0; hour < 24; hour += 1) {
      const list = cellEvents.get(`${weekday}:${hour}`) ?? [];
      if (list.length === 0) continue;
      let success = 0;
      let failure = 0;
      let tokens = 0;
      let cost = 0;
      for (const ev of list) {
        if (ev.failed) failure += 1;
        else success += 1;
        tokens += ev.total_tokens;
        cost += computeEventCost(ev, state.modelPrices);
      }
      out.push({
        weekday,
        hour,
        calls: list.length,
        success,
        failure,
        tokens,
        cost,
        failure_rate: ratio(failure, list.length),
        model_contributors: buildContributors(list, list.length, (ev) => ({
          key: ev.model,
          label: ev.model,
        })),
        api_key_contributors: buildContributors(list, list.length, (ev) => ({
          key: ev.api_key_hash,
          label: aliases.get(ev.api_key_hash)?.alias ?? ev.api_key_hash.slice(0, 8),
        })),
        provider_contributors: buildContributors(list, list.length, (ev) => ({
          key: ev.auth_provider_snapshot,
          label: ev.auth_provider_snapshot,
        })),
      });
    }
  }
  return out;
}

function buildAnomalyPoints(timeline: DemoTimelinePoint[]) {
  const active = timeline.filter((p) => p.calls > 0);
  if (active.length < 3) return [];

  const avgCalls = active.reduce((s, p) => s + p.calls, 0) / active.length;
  const avgCost = active.reduce((s, p) => s + (p.cost ?? 0), 0) / active.length;
  const out: Array<Record<string, unknown>> = [];

  for (let i = 1; i < active.length; i += 1) {
    const cur = active[i];
    const prev = active[i - 1];
    const metricKeys: string[] = [];
    const reqChange = avgCalls > 0 ? (cur.calls - avgCalls) / avgCalls : 0;
    const costChange = avgCost > 0 ? ((cur.cost ?? 0) - avgCost) / avgCost : 0;
    const prevTokensPerReq = prev.calls > 0 ? prev.total_tokens / prev.calls : 0;
    const curTokensPerReq = cur.calls > 0 ? cur.total_tokens / cur.calls : 0;
    const tprChange =
      prevTokensPerReq > 0 ? (curTokensPerReq - prevTokensPerReq) / prevTokensPerReq : 0;
    const cacheChange = (cur.cache_hit_rate ?? 0) - (prev.cache_hit_rate ?? 0);
    const failRateChange = (cur.failure_rate ?? 0) - (prev.failure_rate ?? 0);
    const latChange =
      prev.p95_latency_ms && cur.p95_latency_ms
        ? (cur.p95_latency_ms - prev.p95_latency_ms) / prev.p95_latency_ms
        : 0;

    if ((cur.failure_rate ?? 0) >= 0.25 && cur.failure > 0) metricKeys.push('failure_spike');
    if (reqChange >= 0.85 && cur.calls >= 3) metricKeys.push('request_spike');
    if (costChange >= 0.85 && (cur.cost ?? 0) > 0.05) metricKeys.push('cost_spike');
    if (latChange >= 0.75 && (cur.p95_latency_ms ?? 0) >= 4000) metricKeys.push('latency_spike');

    if (metricKeys.length === 0) continue;

    const severity =
      metricKeys.includes('failure_spike') && (cur.failure_rate ?? 0) >= 0.5
        ? 'high'
        : metricKeys.length >= 2
          ? 'medium'
          : 'low';

    out.push({
      bucket_ms: cur.bucket_ms,
      bucket_end_ms: cur.bucket_end_ms,
      label: cur.label,
      severity,
      metric_keys: metricKeys,
      calls: cur.calls,
      total_tokens: cur.total_tokens,
      cost: cur.cost,
      failure_rate: cur.failure_rate,
      request_change: reqChange,
      cost_change: costChange,
      tokens_per_request_change: tprChange,
      cache_hit_rate_change: cacheChange,
      failure_rate_change: failRateChange,
      latency_p95_change: latChange,
    });
  }

  return out.slice(-6);
}

function buildRecentFailureRow(ev: DemoUsageEvent, includeAliasMeta = false) {
  const alias = getAliasMap().get(ev.api_key_hash.toLowerCase());
  return {
    timestamp_ms: ev.timestamp_ms,
    model: ev.model,
    api_key_hash: ev.api_key_hash,
    source_hash: ev.source_hash,
    auth_index: ev.auth_index,
    ...(includeAliasMeta
      ? {
          auth_label: ev.auth_label_snapshot,
          account: ev.account_snapshot,
          channel: ev.auth_provider_snapshot,
          api_key_alias: alias?.alias,
          api_key_masked: alias?.maskedPreview,
          api_key_origin: alias?.origin,
        }
      : {}),
    source: ev.source,
    account_snapshot: ev.account_snapshot,
    auth_label_snapshot: ev.auth_label_snapshot,
    auth_provider_snapshot: ev.auth_provider_snapshot,
    ...(ev.auth_account_id_snapshot
      ? { auth_account_id_snapshot: ev.auth_account_id_snapshot }
      : {}),
    ...(ev.auth_project_id_snapshot
      ? { auth_project_id_snapshot: ev.auth_project_id_snapshot }
      : {}),
    endpoint: ev.endpoint,
    duration_ms: ev.latency_ms,
    fail_status_code: ev.fail_status_code,
    ...(ev.fail_summary ? { fail_summary: ev.fail_summary } : {}),
    ...(ev.response_metadata ? { response_metadata: ev.response_metadata } : {}),
    header_quota_recover_at_ms: ev.header_quota_recover_at_ms ?? null,
    header_quota_used_percent: ev.header_quota_used_percent ?? null,
    ...(ev.header_quota_plan_type ? { header_quota_plan_type: ev.header_quota_plan_type } : {}),
    ...(ev.header_error_kind ? { header_error_kind: ev.header_error_kind } : {}),
    ...(ev.header_error_code ? { header_error_code: ev.header_error_code } : {}),
    ...(ev.header_trace_id ? { header_trace_id: ev.header_trace_id } : {}),
  };
}

function paginateEvents(
  events: DemoUsageEvent[],
  limitInput?: number,
  beforeMs?: number | null,
  beforeId?: number | null
) {
  const limit = Math.min(Math.max(limitInput ?? 50, 1), 200);
  const newestFirst = [...events].sort(
    (a, b) => b.timestamp_ms - a.timestamp_ms || b.id - a.id
  );
  const filtered =
    typeof beforeMs === 'number' && beforeMs > 0
      ? newestFirst.filter((ev) => {
          if (ev.timestamp_ms < beforeMs) return true;
          if (ev.timestamp_ms === beforeMs && typeof beforeId === 'number' && beforeId > 0) {
            return ev.id < beforeId;
          }
          return false;
        })
      : newestFirst;

  const items = filtered.slice(0, limit).map((ev) => cloneData(ev));
  const hasMore = filtered.length > limit;
  const tail = items[items.length - 1];

  return {
    items,
    next_before_ms: tail ? tail.timestamp_ms : 0,
    next_before_id: tail ? tail.id : 0,
    has_more: hasMore,
    total_count: events.length,
  };
}

function buildFilterOptions(events: DemoUsageEvent[]) {
  const uniq = (vals: Array<string | undefined>) =>
    Array.from(new Set(vals.map((v) => v?.trim() ?? '').filter(Boolean))).sort();

  const accountStats = buildAccountStats(events);
  const apiKeyStats = buildApiKeyStats(events);
  const channelShare = buildChannelShare(events);
  const modelStats = buildModelStats(events);

  return {
    account_stats: accountStats,
    api_key_stats: apiKeyStats,
    channel_share: channelShare,
    model_stats: modelStats,
    models: uniq(events.map((e) => e.model)),
    api_key_hashes: uniq(events.map((e) => e.api_key_hash)),
    providers: uniq(events.map((e) => e.auth_provider_snapshot)),
    auth_files: uniq(events.map((e) => e.auth_file_snapshot)),
    accounts: uniq(events.map((e) => e.account_snapshot)),
    account_count: accountStats.length,
    api_key_count: apiKeyStats.length,
    project_ids: uniq(events.map((e) => e.auth_project_id_snapshot)),
    request_types: uniq(events.map((e) => e.endpoint)),
    header_error_kinds: uniq(events.map((e) => e.header_error_kind)),
    header_error_codes: uniq(events.map((e) => e.header_error_code)),
    header_quota_plans: uniq(events.map((e) => e.header_quota_plan_type)),
    header_trace_ids: uniq(events.map((e) => e.header_trace_id)),
  };
}

function buildMonitoringAnalyticsResponse(
  body: {
    from_ms?: number;
    to_ms?: number;
    now_ms?: number;
    time_zone?: string;
    search_query?: string;
    search_api_key_hash?: string;
    filters?: AnalyticsFiltersInput;
    include?: {
      summary?: boolean;
      summary_comparison?: boolean;
      timeline?: boolean;
      hourly_distribution?: boolean;
      model_share?: boolean;
      channel_share?: boolean;
      model_stats?: boolean;
      failure_sources?: boolean;
      account_stats?: boolean;
      credential_stats?: boolean;
      credential_timeline?: boolean;
      api_key_timeline?: boolean;
      api_key_stats?: boolean;
      filter_options?: boolean;
      filter_selectors?: boolean;
      heatmap?: boolean;
      anomaly_points?: boolean;
      task_buckets?: boolean;
      recent_failures?: number;
      events_page?: { limit?: number; before_ms?: number | null; before_id?: number | null };
      drilldown_preview?: { from_ms: number; to_ms: number; limit?: number };
      granularity?: string;
    };
  }
) {
  const currentNow = typeof body.now_ms === 'number' && body.now_ms > 0 ? body.now_ms : nowMs();
  const toMs = typeof body.to_ms === 'number' && body.to_ms > 0 ? body.to_ms : currentNow;
  const fromMs =
    typeof body.from_ms === 'number' && body.from_ms > 0 ? body.from_ms : toMs - 7 * DAY_MS;
  const spanMs = Math.max(HOUR_MS, toMs - fromMs);

  const requestedGranularity = body.include?.granularity;
  const granularity: 'hour' | 'day' =
    requestedGranularity === 'hour' || requestedGranularity === 'day'
      ? requestedGranularity
      : spanMs <= 48 * HOUR_MS
        ? 'hour'
        : 'day';

  const matchingBase = state.events.filter((ev) =>
    matchesEventFilters(ev, body.filters, body.search_query, body.search_api_key_hash)
  );
  const windowEvents = matchingBase.filter(
    (ev) => ev.timestamp_ms >= fromMs && ev.timestamp_ms <= toMs
  );

  const include =
    body.include && Object.keys(body.include).length > 0
      ? body.include
      : {
          summary: true,
          summary_comparison: true,
          timeline: true,
          hourly_distribution: true,
          model_share: true,
          channel_share: true,
          model_stats: true,
          failure_sources: true,
          account_stats: true,
          credential_stats: true,
          credential_timeline: true,
          api_key_timeline: true,
          api_key_stats: true,
          filter_options: true,
          heatmap: true,
          anomaly_points: true,
          task_buckets: true,
          recent_failures: 10,
          events_page: { limit: 50 },
        };

  const timeline =
    include.timeline || include.anomaly_points
      ? buildTimelineBuckets(windowEvents, fromMs, toMs, granularity, body.time_zone)
      : undefined;

  const modelStats =
    include.model_stats || include.model_share ? buildModelStats(windowEvents) : undefined;

  const prevFromMs = fromMs - spanMs;
  const prevToMs = fromMs;
  const prevEvents = include.summary_comparison
    ? matchingBase.filter((ev) => ev.timestamp_ms >= prevFromMs && ev.timestamp_ms < prevToMs)
    : [];

  const summaryComparison = include.summary_comparison
    ? {
        from_ms: prevFromMs,
        to_ms: prevToMs,
        total_calls: prevEvents.length,
        success_calls: prevEvents.filter((e) => !e.failed).length,
        failure_calls: prevEvents.filter((e) => e.failed).length,
        success_rate: ratio(
          prevEvents.filter((e) => !e.failed).length,
          prevEvents.length
        ),
        total_tokens: prevEvents.reduce((s, e) => s + e.total_tokens, 0),
        total_cost: prevEvents.reduce((s, e) => s + computeEventCost(e, state.modelPrices), 0),
      }
    : undefined;

  const hourlyDistribution = include.hourly_distribution
    ? Array.from({ length: 24 }, (_, hour) => {
        const hourEvents = windowEvents.filter(
          (ev) => getTimeZoneDateParts(ev.timestamp_ms, body.time_zone).hour === hour
        );
        return {
          hour,
          calls: hourEvents.length,
          tokens: hourEvents.reduce((s, e) => s + e.total_tokens, 0),
        };
      })
    : undefined;

  const recentFailuresLimit =
    typeof include.recent_failures === 'number' && include.recent_failures > 0
      ? include.recent_failures
      : 0;

  const drilldownEvents = include.drilldown_preview
    ? matchingBase.filter(
        (ev) =>
          ev.timestamp_ms >= include.drilldown_preview!.from_ms &&
          ev.timestamp_ms <= include.drilldown_preview!.to_ms
      )
    : [];

  const response: Record<string, unknown> = {
    generated_at_ms: currentNow,
    granularity,
    coverage: {
      scope: 'requested_range',
      mode: 'raw_events',
      raw_complete: true,
      core_aggregate_used: false,
      raw_event_count: windowEvents.length,
      raw_deleted_event_count: 0,
      min_deleted_timestamp_ms: 0,
      max_deleted_timestamp_ms: 0,
      comparison_raw_event_count: prevEvents.length,
      comparison_incomplete: false,
      incomplete: false,
      fidelity_limitations: [],
    },
  };

  if (include.summary) {
    response.summary = buildSummaryForWindow(windowEvents, fromMs, toMs, currentNow);
  }
  if (summaryComparison) {
    response.summary_comparison = summaryComparison;
  }
  if (include.timeline && timeline) {
    response.timeline = timeline;
  }
  if (hourlyDistribution) {
    response.hourly_distribution = hourlyDistribution;
  }
  if (include.heatmap) {
    response.heatmap = buildHeatmap(windowEvents, body.time_zone);
  }
  if (include.anomaly_points && timeline) {
    response.anomaly_points = buildAnomalyPoints(timeline);
  }
  if (include.model_share && modelStats) {
    response.model_share = modelStats.map((m) => ({
      model: m.model,
      calls: m.calls,
      tokens: m.total_tokens,
      cost: m.cost,
    }));
  }
  if (include.model_stats && modelStats) {
    response.model_stats = modelStats;
  }
  if (include.channel_share) {
    response.channel_share = buildChannelShare(windowEvents);
  }
  if (include.failure_sources) {
    response.failure_sources = buildFailureSources(windowEvents, 20);
  }
  if (include.account_stats) {
    response.account_stats = buildAccountStats(windowEvents);
  }
  if (include.credential_stats) {
    response.credential_stats = buildCredentialStats(windowEvents);
  }
  if (include.credential_timeline) {
    response.credential_timeline = buildCredentialTimeline(
      windowEvents,
      fromMs,
      toMs,
      granularity,
      body.time_zone
    );
  }
  if (include.api_key_timeline) {
    response.api_key_timeline = buildApiKeyTimeline(
      windowEvents,
      fromMs,
      toMs,
      granularity,
      body.time_zone
    );
  }
  if (include.api_key_stats) {
    response.api_key_stats = buildApiKeyStats(windowEvents);
  }
  if (include.filter_options || include.filter_selectors) {
    response.filter_options = buildFilterOptions(matchingBase);
  }
  if (include.task_buckets) {
    response.task_buckets = buildTaskBuckets(windowEvents, 5, 100);
  }
  if (recentFailuresLimit > 0) {
    response.recent_failures = [...windowEvents]
      .filter((e) => e.failed)
      .sort((a, b) => b.timestamp_ms - a.timestamp_ms)
      .slice(0, recentFailuresLimit)
      .map((e) => buildRecentFailureRow(e, false));
  }
  if (include.events_page) {
    response.events = paginateEvents(
      windowEvents,
      include.events_page.limit,
      include.events_page.before_ms,
      include.events_page.before_id
    );
  }
  if (include.drilldown_preview) {
    response.drilldown_preview = paginateEvents(
      drilldownEvents,
      include.drilldown_preview.limit ?? 50
    );
  }

  return response;
}

function buildDashboardSummary(url: URL) {
  const currentNowParam = Number(url.searchParams.get('now_ms'));
  const currentNow =
    Number.isFinite(currentNowParam) && currentNowParam > 0 ? currentNowParam : nowMs();

  const todayStartParam = Number(url.searchParams.get('today_start_ms'));
  const localMidnight = new Date(currentNow);
  localMidnight.setHours(0, 0, 0, 0);
  const todayStartMs =
    Number.isFinite(todayStartParam) && todayStartParam > 0
      ? todayStartParam
      : localMidnight.getTime();

  const topLimitParam = Number(url.searchParams.get('top_models'));
  const topLimit = Number.isFinite(topLimitParam) && topLimitParam > 0 ? topLimitParam : 5;

  const recentFailuresParam = Number(url.searchParams.get('recent_failures'));
  const recentFailuresLimit =
    Number.isFinite(recentFailuresParam) && recentFailuresParam > 0 ? recentFailuresParam : 8;

  const todayEvents = state.events.filter(
    (ev) => ev.timestamp_ms >= todayStartMs && ev.timestamp_ms <= currentNow
  );
  const rollingStartMs = currentNow - ROLLING_WINDOW_MS;
  const rollingEvents = state.events.filter(
    (ev) => ev.timestamp_ms >= rollingStartMs && ev.timestamp_ms <= currentNow
  );

  const todaySummary = buildSummaryForWindow(todayEvents, todayStartMs, currentNow, currentNow);
  const modelStats = buildModelStats(todayEvents);
  const topModels = modelStats.slice(0, topLimit).map((m) => ({
    model: m.model,
    calls: m.calls,
    tokens: m.total_tokens,
    cost: m.cost,
    success_rate: m.success_rate,
  }));

  const maxModelCost = modelStats.reduce((max, m) => Math.max(max, m.cost), 0);
  const modelCostRank = [...modelStats]
    .sort((a, b) => b.cost - a.cost || b.calls - a.calls)
    .slice(0, topLimit)
    .map((m) => ({
      model: m.model,
      calls: m.calls,
      tokens: m.total_tokens,
      cost: m.cost,
      success_rate: m.success_rate,
      cost_share: maxModelCost > 0 ? m.cost / maxModelCost : 0,
    }));

  // 24 hourly buckets anchored at todayStartMs
  const hourlyRaw = Array.from({ length: 24 }, (_, idx) => {
    const bucketMs = todayStartMs + idx * HOUR_MS;
    const bucketEvents = todayEvents.filter(
      (ev) => ev.timestamp_ms >= bucketMs && ev.timestamp_ms < bucketMs + HOUR_MS
    );
    const success = bucketEvents.filter((e) => !e.failed).length;
    const failure = bucketEvents.filter((e) => e.failed).length;
    const tokens = bucketEvents.reduce((s, e) => s + e.total_tokens, 0);
    return {
      bucket_ms: bucketMs,
      calls: bucketEvents.length,
      tokens,
      success,
      failure,
      failure_rate: ratio(failure, bucketEvents.length),
    };
  });

  const maxHourCalls = hourlyRaw.reduce((max, p) => Math.max(max, p.calls), 0);
  const maxHourTokens = hourlyRaw.reduce((max, p) => Math.max(max, p.tokens), 0);

  const trafficTimeline = hourlyRaw.map((p) => ({
    ...p,
    calls_share: ratio(p.calls, maxHourCalls),
    tokens_share: ratio(p.tokens, maxHourTokens),
  }));

  const hourlyActivity = trafficTimeline.map((p, hourIndex) => ({
    hour_index: hourIndex,
    bucket_ms: p.bucket_ms,
    calls: p.calls,
    tokens: p.tokens,
    intensity: Math.max(p.calls_share, p.tokens_share),
  }));

  // 144 x 10m health timeline buckets for today
  const healthRaw = Array.from({ length: HEALTH_TIMELINE_BUCKETS }, (_, idx) => {
    const bucketMs = todayStartMs + idx * HEALTH_TIMELINE_BUCKET_MS;
    const isFuture = bucketMs > currentNow;
    const bucketEvents = isFuture
      ? []
      : todayEvents.filter(
          (ev) =>
            ev.timestamp_ms >= bucketMs && ev.timestamp_ms < bucketMs + HEALTH_TIMELINE_BUCKET_MS
        );
    const success = bucketEvents.filter((e) => !e.failed).length;
    const failure = bucketEvents.filter((e) => e.failed).length;
    const tokens = bucketEvents.reduce((s, e) => s + e.total_tokens, 0);
    return {
      bucket_ms: bucketMs,
      calls: bucketEvents.length,
      tokens,
      success,
      failure,
      isFuture,
    };
  });

  const maxHealthCalls = healthRaw.reduce((max, p) => Math.max(max, p.calls), 0);
  const healthPoints = healthRaw.map((p) => {
    const failureRate = ratio(p.failure, p.calls);
    const tone = p.isFuture
      ? 'future'
      : p.calls === 0
        ? 'empty'
        : failureRate >= 0.1
          ? 'bad'
          : failureRate > 0
            ? 'warn'
            : 'good';
    return {
      bucket_ms: p.bucket_ms,
      calls: p.calls,
      tokens: p.tokens,
      success: p.success,
      failure: p.failure,
      success_rate: ratio(p.success, p.calls),
      failure_rate: failureRate,
      tone,
      intensity: ratio(p.calls, maxHealthCalls),
      future: p.isFuture,
    };
  });

  const healthTotalCalls = healthPoints.reduce((s, p) => s + p.calls, 0);
  const healthSuccessCalls = healthPoints.reduce((s, p) => s + p.success, 0);
  const healthFailureCalls = healthPoints.reduce((s, p) => s + p.failure, 0);

  const cachedTotal =
    todaySummary.cached_tokens +
    todaySummary.cache_read_tokens +
    todaySummary.cache_creation_tokens;
  const uncachedInput = Math.max(0, todaySummary.input_tokens - cachedTotal);
  const mixDenominator =
    uncachedInput + cachedTotal + todaySummary.output_tokens + todaySummary.reasoning_tokens;
  const tokenMix = [
    { key: 'input', tokens: uncachedInput, share: ratio(uncachedInput, mixDenominator) },
    { key: 'cached', tokens: cachedTotal, share: ratio(cachedTotal, mixDenominator) },
    {
      key: 'output',
      tokens: todaySummary.output_tokens,
      share: ratio(todaySummary.output_tokens, mixDenominator),
    },
    {
      key: 'reasoning',
      tokens: todaySummary.reasoning_tokens,
      share: ratio(todaySummary.reasoning_tokens, mixDenominator),
    },
  ];

  const channelHealth = buildChannelShare(todayEvents)
    .slice(0, 6)
    .map((c) => {
      const successRate = ratio(c.success, c.calls);
      const failureRate = ratio(c.failure, c.calls);
      const latency = c.average_latency_ms ?? 0;
      const tone =
        successRate < 0.85 || c.failure >= 5 || latency >= 30_000
          ? 'bad'
          : successRate < 0.95 || c.failure > 0 || latency >= 15_000
            ? 'warn'
            : 'good';
      return {
        auth_index: c.auth_index,
        auth_label: c.auth_label_snapshot,
        account: c.account_snapshot,
        channel: c.auth_provider_snapshot,
        source: c.source,
        account_snapshot: c.account_snapshot,
        auth_label_snapshot: c.auth_label_snapshot,
        auth_provider_snapshot: c.auth_provider_snapshot,
        calls: c.calls,
        failures: c.failure,
        failure_rate: failureRate,
        success_rate: successRate,
        tokens: c.tokens,
        cost: c.cost,
        average_latency_ms: c.average_latency_ms,
        tone,
      };
    });

  const failureSources = buildFailureSources(todayEvents, 5).map((f) => {
    const failureRate = ratio(f.failure, f.calls);
    const tone = failureRate >= 0.5 || f.failure >= 5 ? 'bad' : 'warn';
    return {
      source_hash: f.source_hash,
      auth_index: f.auth_index,
      auth_label: f.auth_label_snapshot,
      account: f.account_snapshot,
      channel: f.auth_provider_snapshot,
      source: f.source,
      account_snapshot: f.account_snapshot,
      auth_label_snapshot: f.auth_label_snapshot,
      auth_provider_snapshot: f.auth_provider_snapshot,
      calls: f.calls,
      failures: f.failure,
      failure_rate: failureRate,
      last_seen_ms: f.last_seen_ms,
      average_latency_ms: f.average_latency_ms,
      tone,
    };
  });

  const recentFailures = [...todayEvents]
    .filter((e) => e.failed)
    .sort((a, b) => b.timestamp_ms - a.timestamp_ms)
    .slice(0, recentFailuresLimit)
    .map((e) => buildRecentFailureRow(e, true));

  const rollingTokens = rollingEvents.reduce((s, e) => s + e.total_tokens, 0);

  return {
    generated_at_ms: currentNow,
    window: {
      today_start_ms: todayStartMs,
      now_ms: currentNow,
      rolling_30m_start_ms: rollingStartMs,
    },
    today: {
      total_calls: todaySummary.total_calls,
      success_calls: todaySummary.success_calls,
      failure_calls: todaySummary.failure_calls,
      success_rate: todaySummary.success_rate,
      input_tokens: todaySummary.input_tokens,
      output_tokens: todaySummary.output_tokens,
      cached_tokens: todaySummary.cached_tokens,
      cache_read_tokens: todaySummary.cache_read_tokens,
      cache_creation_tokens: todaySummary.cache_creation_tokens,
      reasoning_tokens: todaySummary.reasoning_tokens,
      total_tokens: todaySummary.total_tokens,
      total_cost: todaySummary.total_cost,
      average_latency_ms: todaySummary.average_latency_ms,
      zero_token_calls: todaySummary.zero_token_calls,
    },
    rolling_30m: {
      rpm: rollingEvents.length / ROLLING_WINDOW_MINUTES,
      tpm: rollingTokens / ROLLING_WINDOW_MINUTES,
      total_calls: rollingEvents.length,
      total_tokens: rollingTokens,
    },
    top_models_today: topModels,
    model_cost_rank: modelCostRank,
    traffic_timeline: trafficTimeline,
    hourly_activity: hourlyActivity,
    today_request_health_timeline: {
      from_ms: todayStartMs,
      to_ms: todayStartMs + DAY_MS,
      bucket_ms: HEALTH_TIMELINE_BUCKET_MS,
      success_calls: healthSuccessCalls,
      failure_calls: healthFailureCalls,
      total_calls: healthTotalCalls,
      success_rate: ratio(healthSuccessCalls, healthTotalCalls),
      points: healthPoints,
    },
    token_mix: tokenMix,
    channel_health: channelHealth,
    failure_sources: failureSources,
    recent_failures: recentFailures,
  };
}

function matchesAccountTarget(
  ev: DemoUsageEvent,
  target: {
    account_snapshot?: string;
    auth_label_snapshot?: string;
    auth_file_snapshot?: string;
    auth_provider_snapshot?: string;
    auth_account_id_snapshot?: string;
    auth_project_id_snapshot?: string;
    auth_index?: string;
    source?: string;
  }
): boolean {
  if (target.auth_index && ev.auth_index === target.auth_index) return true;
  if (target.auth_file_snapshot && ev.auth_file_snapshot === target.auth_file_snapshot) return true;
  if (target.source && ev.source === target.source) return true;
  if (
    target.auth_account_id_snapshot &&
    ev.auth_account_id_snapshot === target.auth_account_id_snapshot &&
    (!target.auth_provider_snapshot ||
      ev.auth_provider_snapshot === target.auth_provider_snapshot)
  ) {
    return true;
  }
  if (
    target.account_snapshot &&
    ev.account_snapshot === target.account_snapshot &&
    (!target.auth_provider_snapshot ||
      ev.auth_provider_snapshot === target.auth_provider_snapshot)
  ) {
    return true;
  }
  return false;
}

function filterEventsByUsageQueryParams(url: URL): {
  events: DemoUsageEvent[];
  fromMs: number;
  toMs: number;
  granularity: 'hour' | 'day';
} {
  const currentNow = nowMs();
  const rangeParam = (url.searchParams.get('range') ?? '').trim().toLowerCase();
  const daysParam = Number(url.searchParams.get('days'));
  const startParam = Number(url.searchParams.get('start') ?? url.searchParams.get('from_ms'));
  const endParam = Number(url.searchParams.get('end') ?? url.searchParams.get('to_ms'));
  const granParam = (url.searchParams.get('granularity') ?? '').trim().toLowerCase();
  const modelParam = (url.searchParams.get('model') ?? '').trim();
  const providerParam = (url.searchParams.get('provider') ?? '').trim();
  const apiKeyParam = (
    url.searchParams.get('apiKey') ??
    url.searchParams.get('api_key') ??
    url.searchParams.get('api_key_hash') ??
    ''
  ).trim();

  let toMs = Number.isFinite(endParam) && endParam > 0 ? endParam : currentNow;
  let fromMs: number;
  if (Number.isFinite(startParam) && startParam > 0) {
    fromMs = startParam;
  } else if (Number.isFinite(daysParam) && daysParam > 0) {
    fromMs = toMs - daysParam * DAY_MS;
  } else if (rangeParam === 'today') {
    const dt = new Date(currentNow);
    dt.setHours(0, 0, 0, 0);
    fromMs = dt.getTime();
  } else if (rangeParam === 'yesterday') {
    const dt = new Date(currentNow);
    dt.setHours(0, 0, 0, 0);
    toMs = dt.getTime();
    fromMs = toMs - DAY_MS;
  } else if (rangeParam === '24h') {
    fromMs = toMs - DAY_MS;
  } else if (rangeParam === '7d') {
    fromMs = toMs - 7 * DAY_MS;
  } else {
    fromMs = toMs - 30 * DAY_MS;
  }

  const filters: AnalyticsFiltersInput = {};
  if (modelParam) filters.models = [modelParam];
  if (providerParam) filters.providers = [providerParam];
  if (apiKeyParam) filters.api_key_hashes = [apiKeyParam];

  const events = state.events.filter(
    (ev) =>
      ev.timestamp_ms >= fromMs &&
      ev.timestamp_ms <= toMs &&
      matchesEventFilters(ev, filters)
  );

  const granularity: 'hour' | 'day' =
    granParam === 'hour' || granParam === 'day'
      ? granParam
      : toMs - fromMs <= 48 * HOUR_MS
        ? 'hour'
        : 'day';

  return { events, fromMs, toMs, granularity };
}

function buildCompatibleUsagePayload(
  events: DemoUsageEvent[],
  fromMs?: number,
  toMs?: number
) {
  const requestsByDay: Record<string, number> = {};
  const tokensByDay: Record<string, number> = {};
  const requestsByHour: Record<string, number> = {};
  const tokensByHour: Record<string, number> = {};
  const endAnchor = typeof toMs === 'number' && toMs > 0 ? toMs : nowMs();
  const spanDays =
    typeof fromMs === 'number' && fromMs > 0
      ? Math.max(1, Math.min(90, Math.ceil((endAnchor - fromMs) / DAY_MS)))
      : 30;
  for (const key of recentDateKeys(spanDays, endAnchor)) {
    requestsByDay[key] = 0;
    tokensByDay[key] = 0;
  }
  for (let h = 0; h < 24; h += 1) {
    const hh = String(h).padStart(2, '0');
    requestsByHour[hh] = 0;
    tokensByHour[hh] = 0;
  }

  const apis: Record<
    string,
    {
      total_requests: number;
      total_tokens: number;
      models: Record<
        string,
        {
          total_requests: number;
          total_tokens: number;
          details: Array<Record<string, unknown>>;
        }
      >;
    }
  > = {};

  let successCount = 0;
  let failureCount = 0;
  let totalTokens = 0;

  for (const ev of events) {
    if (ev.failed) failureCount += 1;
    else successCount += 1;
    totalTokens += ev.total_tokens;

    const dt = new Date(ev.timestamp_ms);
    const dayKey = formatLocalDate(dt);
    const hourKey = String(dt.getHours()).padStart(2, '0');

    requestsByDay[dayKey] = (requestsByDay[dayKey] ?? 0) + 1;
    tokensByDay[dayKey] = (tokensByDay[dayKey] ?? 0) + ev.total_tokens;
    requestsByHour[hourKey] = (requestsByHour[hourKey] ?? 0) + 1;
    tokensByHour[hourKey] = (tokensByHour[hourKey] ?? 0) + ev.total_tokens;

    const apiKey = ev.auth_provider_snapshot;
    const apiBucket = (apis[apiKey] ??= {
      total_requests: 0,
      total_tokens: 0,
      models: {},
    });
    apiBucket.total_requests += 1;
    apiBucket.total_tokens += ev.total_tokens;

    const modelBucket = (apiBucket.models[ev.model] ??= {
      total_requests: 0,
      total_tokens: 0,
      details: [],
    });
    modelBucket.total_requests += 1;
    modelBucket.total_tokens += ev.total_tokens;
    modelBucket.details.push({
      id: ev.id,
      timestamp: new Date(ev.timestamp_ms).toISOString(),
      timestamp_ms: ev.timestamp_ms,
      source: ev.source,
      source_hash: ev.source_hash,
      api_key_hash: ev.api_key_hash,
      auth_index: ev.auth_index,
      account_snapshot: ev.account_snapshot,
      auth_label_snapshot: ev.auth_label_snapshot,
      auth_file_snapshot: ev.auth_file_snapshot,
      auth_provider_snapshot: ev.auth_provider_snapshot,
      endpoint: ev.endpoint,
      failed: ev.failed,
      fail_status_code: ev.fail_status_code,
      fail_summary: ev.fail_summary,
      latency_ms: ev.latency_ms,
      ttft_ms: ev.ttft_ms,
      tokens: {
        input_tokens: ev.input_tokens,
        output_tokens: ev.output_tokens,
        reasoning_tokens: ev.reasoning_tokens,
        cached_tokens: ev.cached_tokens,
        cache_read_tokens: ev.cache_read_tokens,
        cache_creation_tokens: ev.cache_creation_tokens,
        total_tokens: ev.total_tokens,
      },
    });
  }

  return {
    failed_requests: failureCount,
    usage: {
      total_requests: events.length,
      success_count: successCount,
      failure_count: failureCount,
      total_tokens: totalTokens,
      requests_by_day: requestsByDay,
      tokens_by_day: tokensByDay,
      requests_by_hour: requestsByHour,
      tokens_by_hour: tokensByHour,
      apis,
    },
  };
}

function buildMaintenanceStatus() {
  const rawEventCount = state.events.length;
  const minTs = rawEventCount > 0 ? Math.min(...state.events.map((e) => e.timestamp_ms)) : 0;
  const maxTs = rawEventCount > 0 ? Math.max(...state.events.map((e) => e.timestamp_ms)) : 0;
  const latestEventId = rawEventCount > 0 ? Math.max(...state.events.map((e) => e.id)) : 0;
  const activeRecord = state.archives.find((a) =>
    ['previewed', 'archiving', 'verifying', 'deleting'].includes(a.run.status)
  );
  const totalBytes = Math.max(1_048_576, rawEventCount * 2_140 + 420_000);

  return {
    raw_event_count: rawEventCount,
    raw_min_timestamp_ms: minTs,
    raw_max_timestamp_ms: maxTs,
    raw_archived_event_count: state.archivedEventCount,
    raw_deleted_event_count: state.deletedEventCount,
    ...(activeRecord
      ? {
          active_run: cloneData(activeRecord.run),
          active_lock: {
            run_id: activeRecord.run.id,
            operation: activeRecord.run.status,
            acquired_at_ms: activeRecord.run.started_at_ms ?? activeRecord.run.created_at_ms,
            updated_at_ms: activeRecord.run.updated_at_ms,
          },
        }
      : {}),
    migration: {
      name: 'usage_cache_accounting_v2',
      status: 'completed',
      last_event_id: latestEventId,
      target_event_id: latestEventId,
      processed_rows: rawEventCount,
      changed_rows: Math.round(rawEventCount * 0.42),
      updated_at_ms: state.migrationUpdatedAtMs,
    },
    hourly_aggregate: {
      name: 'usage_hourly_rollup_v2',
      schema_version: 2,
      status: 'ready',
      coverage_event_id: latestEventId,
      target_event_id: latestEventId,
      updated_at_ms: state.aggregateRebuiltAtMs,
    },
    readiness: {
      migration_ready: true,
      hourly_aggregate_ready: true,
      archive_delete_enabled: true,
    },
    migration_coverage: {
      status: 'completed',
      watermark_event_id: latestEventId,
      target_event_id: latestEventId,
      complete: true,
    },
    hourly_aggregate_coverage: {
      status: 'ready',
      watermark_event_id: latestEventId,
      target_event_id: latestEventId,
      complete: true,
    },
    storage: {
      page_size: 4096,
      page_count: Math.ceil(totalBytes / 4096),
      freelist_count: Math.max(12, Math.floor(state.deletedEventCount / 4)),
      reclaimable_bytes: Math.max(49_152, state.deletedEventCount * 1_120),
      database_bytes: totalBytes,
      wal_bytes: 163_840,
      shm_bytes: 32_768,
      total_bytes: totalBytes + 196_608,
    },
    compact_requires_stopped_server: true,
  };
}

function toImportSessionSummary(session: DemoUsageImportSession) {
  return {
    id: session.id,
    filename: session.filename,
    status: session.status,
    size_bytes: session.size_bytes,
    received_bytes: session.received_bytes,
    received_prefix_sha256: session.received_prefix_sha256,
    chunk_size_bytes: session.chunk_size_bytes,
    created_at_ms: session.created_at_ms,
    updated_at_ms: session.updated_at_ms,
    expires_at_ms: session.expires_at_ms,
    retryable: session.retryable,
    has_error: session.has_error,
    ...(session.error ? { error: session.error } : {}),
    ...(session.error_code ? { error_code: session.error_code } : {}),
    ...(session.result ? { result: cloneData(session.result) } : {}),
  };
}

function importRawUsagePayload(rawText: string): DemoUsageImportResponse {
  const existingHashes = new Set(state.events.map((e) => e.event_hash));
  const baseNow = nowMs();
  let added = 0;
  let skipped = 0;
  let failed = 0;
  let format = 'jsonl';

  const trimmed = rawText.trim();
  if (!trimmed) {
    return { format: 'jsonl', added: 0, skipped: 0, total: 0, failed: 0, unsupported: 0, warnings: [] };
  }

  const pushImportedRecord = (record: Record<string, unknown>) => {
    const model = typeof record.model === 'string' && record.model.trim() ? record.model.trim() : 'claude-sonnet-4-5';
    const ts =
      typeof record.timestamp_ms === 'number' && record.timestamp_ms > 0
        ? record.timestamp_ms
        : typeof record.timestamp === 'string' && !Number.isNaN(Date.parse(record.timestamp))
          ? Date.parse(record.timestamp)
          : baseNow - added * 5_000;
    const hash =
      typeof record.event_hash === 'string' && record.event_hash.trim()
        ? record.event_hash.trim()
        : sha256HexSync(`imported:${model}:${ts}:${added}:${skipped}`);

    if (existingHashes.has(hash)) {
      skipped += 1;
      return;
    }
    existingHashes.add(hash);

    const cred = DEMO_CREDENTIALS[added % DEMO_CREDENTIALS.length];
    const apiKey = DEMO_API_KEYS[added % DEMO_API_KEYS.length];
    const tokensObj =
      record.tokens && typeof record.tokens === 'object'
        ? (record.tokens as Record<string, unknown>)
        : record;
    const inputTokens = Math.max(0, Number(tokensObj.input_tokens ?? 4_200) || 4_200);
    const outputTokens = Math.max(0, Number(tokensObj.output_tokens ?? 680) || 680);
    const cachedTokens = Math.max(0, Number(tokensObj.cached_tokens ?? 0) || 0);
    const cacheReadTokens = Math.max(0, Number(tokensObj.cache_read_tokens ?? 0) || 0);
    const cacheCreationTokens = Math.max(0, Number(tokensObj.cache_creation_tokens ?? 0) || 0);
    const reasoningTokens = Math.max(0, Number(tokensObj.reasoning_tokens ?? 0) || 0);
    const totalTokens = Math.max(
      inputTokens + outputTokens + reasoningTokens,
      Number(tokensObj.total_tokens ?? 0) || 0
    );

    const id = state.nextEventId;
    state.nextEventId += 1;
    const isErr = Boolean(record.failed);
    const event: DemoUsageEvent = {
      id,
      request_id:
        typeof record.request_id === 'string' && record.request_id.trim()
          ? record.request_id.trim()
          : `req_import_${id.toString(16).padStart(4, '0')}`,
      event_hash: hash,
      timestamp_ms: ts,
      model,
      analytics_model: model,
      requested_model: model,
      resolved_model: model,
      endpoint:
        typeof record.endpoint === 'string' && record.endpoint.trim()
          ? record.endpoint.trim()
          : cred.endpoint,
      method: 'POST',
      path: cred.endpoint,
      client_ip: '198.51.100.42',
      user_agent: cred.userAgent,
      auth_index:
        typeof record.auth_index === 'string' && record.auth_index.trim()
          ? record.auth_index.trim()
          : cred.authIndex,
      source:
        typeof record.source === 'string' && record.source.trim()
          ? record.source.trim()
          : cred.authFile,
      source_hash: sha256HexSync(cred.authFile),
      api_key_hash:
        typeof record.api_key_hash === 'string' && record.api_key_hash.trim()
          ? record.api_key_hash.trim()
          : apiKey.apiKeyHash,
      account_snapshot:
        typeof record.account_snapshot === 'string' && record.account_snapshot.trim()
          ? record.account_snapshot.trim()
          : cred.account,
      auth_label_snapshot: cred.label,
      auth_file_snapshot: cred.authFile,
      auth_provider_snapshot:
        typeof record.auth_provider_snapshot === 'string' && record.auth_provider_snapshot.trim()
          ? record.auth_provider_snapshot.trim()
          : cred.provider,
      executor_type: cred.executorType,
      input_tokens: inputTokens,
      output_tokens: outputTokens,
      cached_tokens: cachedTokens,
      cache_read_tokens: cacheReadTokens,
      cache_creation_tokens: cacheCreationTokens,
      reasoning_tokens: reasoningTokens,
      total_tokens: totalTokens,
      latency_ms: typeof record.latency_ms === 'number' ? record.latency_ms : 1_640,
      ttft_ms: isErr ? null : 360,
      failed: isErr,
      fail_status_code: isErr ? 502 : null,
      header_trace_id: `req_import_${id.toString(16).padStart(4, '0')}`,
    };

    state.events.push(event);
    added += 1;
  };

  if (trimmed.startsWith('{') && !trimmed.includes('\n')) {
    try {
      const parsed = JSON.parse(trimmed) as Record<string, unknown>;
      const usageObj =
        parsed.usage && typeof parsed.usage === 'object'
          ? (parsed.usage as Record<string, unknown>)
          : parsed;
      if (usageObj.apis && typeof usageObj.apis === 'object') {
        format = 'cpa-export';
        const apis = usageObj.apis as Record<string, Record<string, unknown>>;
        for (const [providerKey, providerBucket] of Object.entries(apis)) {
          const models =
            providerBucket?.models && typeof providerBucket.models === 'object'
              ? (providerBucket.models as Record<string, Record<string, unknown>>)
              : {};
          for (const [modelKey, modelBucket] of Object.entries(models)) {
            const details = Array.isArray(modelBucket?.details) ? modelBucket.details : [];
            for (const detail of details) {
              if (detail && typeof detail === 'object') {
                pushImportedRecord({
                  ...(detail as Record<string, unknown>),
                  model: modelKey,
                  auth_provider_snapshot: providerKey,
                });
              }
            }
          }
        }
      } else {
        pushImportedRecord(parsed);
      }
    } catch {
      failed += 1;
    }
  } else {
    const lines = trimmed.split(/\r?\n/);
    for (const line of lines) {
      const cleanLine = line.trim();
      if (!cleanLine) continue;
      try {
        const parsed = JSON.parse(cleanLine) as Record<string, unknown>;
        pushImportedRecord(parsed);
      } catch {
        failed += 1;
      }
    }
  }

  return {
    format,
    added,
    skipped,
    total: added + skipped + failed,
    failed,
    unsupported: 0,
    warnings: [],
  };
}

function buildApiKeyUsageMap() {
  const currentNow = nowMs();
  const bucketSpanMs = 10 * MINUTE_MS;
  const latestBucketStart = Math.floor(currentNow / bucketSpanMs) * bucketSpanMs;
  const bucketStarts = Array.from(
    { length: 20 },
    (_, i) => latestBucketStart - (19 - i) * bucketSpanMs
  );

  const result: Record<
    string,
    Record<
      string,
      {
        success: number;
        failed: number;
        recent_requests: Array<{
          time: string;
          bucket_start_ms: number;
          success: number;
          failed: number;
        }>;
      }
    >
  > = {};

  for (const cred of DEMO_CREDENTIALS) {
    const providerMap = (result[cred.provider] ??= {});
    const credEvents = state.events.filter((ev) => ev.auth_index === cred.authIndex);
    const successTotal = credEvents.filter((ev) => !ev.failed).length;
    const failedTotal = credEvents.filter((ev) => ev.failed).length;
    const recentBuckets = bucketStarts.map((bStart) => {
      const bEnd = bStart + bucketSpanMs;
      const inBucket = credEvents.filter(
        (ev) => ev.timestamp_ms >= bStart && ev.timestamp_ms < bEnd
      );
      const dtStart = new Date(bStart);
      const dtEnd = new Date(bEnd);
      const fmt = (d: Date) =>
        `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      return {
        time: `${fmt(dtStart)}-${fmt(dtEnd)}`,
        bucket_start_ms: bStart,
        success: inBucket.filter((e) => !e.failed).length,
        failed: inBucket.filter((e) => e.failed).length,
      };
    });

    const entry = {
      success: successTotal,
      failed: failedTotal,
      recent_requests: recentBuckets,
    };
    providerMap[cred.authIndex] = entry;
    providerMap[cred.authFile] = entry;
  }

  return result;
}

type ResolverFn = HttpResponseResolver<PathParams, DefaultBodyType, DefaultBodyType>;

function registerCpamp(
  method: 'get' | 'post' | 'put' | 'patch' | 'delete' | 'head',
  path: string,
  resolver: ResolverFn
): RequestHandler[] {
  const clean = path.startsWith('/') ? path : `/${path}`;
  const handlers: RequestHandler[] = [http[method](cpampUrl(clean), resolver)];
  if (!clean.endsWith('/') && !clean.includes('*')) {
    handlers.push(http[method](cpampUrl(`${clean}/`), resolver));
  }
  return handlers;
}

function withAuth(fn: ResolverFn): ResolverFn {
  return async (info) => {
    const unauthorized = requireDemoAuth(info.request);
    if (unauthorized) return unauthorized;
    return fn(info);
  };
}

export function createAnalyticsAndMonitoringHandlers(): RequestHandler[] {
  return [
    // =========================================================================
    // 1. Dashboard
    // =========================================================================
    ...registerCpamp(
      'get',
      '/v0/management/dashboard/summary',
      withAuth(({ request }) => {
        const url = new URL(request.url);
        return jsonOk(buildDashboardSummary(url));
      })
    ),

    // =========================================================================
    // 2. Monitoring Center
    // =========================================================================
    ...registerCpamp(
      'post',
      '/v0/management/monitoring/analytics',
      withAuth(async ({ request }) => {
        const body = await readJsonBody<Parameters<typeof buildMonitoringAnalyticsResponse>[0]>(
          request
        );
        return jsonOk(buildMonitoringAnalyticsResponse(body));
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/monitoring/overview',
      withAuth(({ request }) => {
        const url = new URL(request.url);
        const { events, fromMs, toMs, granularity } = filterEventsByUsageQueryParams(url);
        return jsonOk({
          generated_at_ms: nowMs(),
          granularity,
          summary: buildSummaryForWindow(events, fromMs, toMs, nowMs()),
          account_stats: buildAccountStats(events),
          api_key_stats: buildApiKeyStats(events),
          model_stats: buildModelStats(events),
        });
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/monitoring/summary',
      withAuth(({ request }) => {
        const url = new URL(request.url);
        const { events, fromMs, toMs, granularity } = filterEventsByUsageQueryParams(url);
        return jsonOk({
          generated_at_ms: nowMs(),
          granularity,
          summary: buildSummaryForWindow(events, fromMs, toMs, nowMs()),
        });
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/monitoring/events',
      withAuth(({ request }) => {
        const url = new URL(request.url);
        const { events } = filterEventsByUsageQueryParams(url);
        const status = (url.searchParams.get('status') ?? '').trim().toLowerCase();
        const failedOnly =
          url.searchParams.get('failed_only') === 'true' || status === 'failed' || status === 'error';
        const successOnly = status === 'success' || status === 'ok';
        const credential = (
          url.searchParams.get('credential') ??
          url.searchParams.get('auth_file') ??
          ''
        ).trim();
        const searchQuery = (
          url.searchParams.get('q') ??
          url.searchParams.get('search') ??
          url.searchParams.get('search_query') ??
          ''
        ).trim();
        const limitParam = Number(url.searchParams.get('limit'));
        const beforeMsParam = Number(url.searchParams.get('before_ms'));
        const beforeIdParam = Number(url.searchParams.get('before_id'));

        const filtered = events.filter((ev) => {
          if (failedOnly && !ev.failed) return false;
          if (successOnly && ev.failed) return false;
          if (
            credential &&
            ev.auth_file_snapshot !== credential &&
            ev.auth_index !== credential &&
            buildCredentialId(ev) !== credential
          ) {
            return false;
          }
          return matchesEventFilters(ev, undefined, searchQuery);
        });

        return jsonOk(
          paginateEvents(
            filtered,
            Number.isFinite(limitParam) && limitParam > 0 ? limitParam : 50,
            Number.isFinite(beforeMsParam) && beforeMsParam > 0 ? beforeMsParam : null,
            Number.isFinite(beforeIdParam) && beforeIdParam > 0 ? beforeIdParam : null
          )
        );
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/monitoring/events/:id',
      withAuth(({ params }) => {
        const rawId = typeof params.id === 'string' ? params.id.trim() : '';
        const numericId = Number(rawId);
        const found = state.events.find(
          (ev) =>
            (Number.isInteger(numericId) && numericId > 0 && ev.id === numericId) ||
            ev.event_hash === rawId ||
            ev.request_id === rawId
        );
        if (!found) {
          return jsonError(404, 'not_found', `Monitoring event ${rawId} not found`);
        }
        return jsonOk({
          item: {
            ...cloneData(found),
            estimated_cost_usd: computeEventCost(found, state.modelPrices),
          },
        });
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/monitoring/header-snapshots',
      withAuth(({ request }) => {
        const url = new URL(request.url);
        const currentNow = nowMs();
        const daysParam = Number(url.searchParams.get('days'));
        const days = Number.isFinite(daysParam) && daysParam > 0 ? Math.min(daysParam, 90) : 14;
        const limitParam = Number(url.searchParams.get('limit'));
        const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 500) : 200;
        const fromMs = currentNow - days * DAY_MS;

        const items = [...state.events]
          .filter((ev) => ev.timestamp_ms >= fromMs && ev.response_metadata)
          .sort((a, b) => b.timestamp_ms - a.timestamp_ms)
          .slice(0, limit)
          .map((ev) => ({
            event_hash: ev.event_hash,
            timestamp_ms: ev.timestamp_ms,
            model: ev.model,
            analytics_model: ev.analytics_model,
            requested_model: ev.requested_model,
            resolved_model: ev.resolved_model,
            auth_file_snapshot: ev.auth_file_snapshot,
            auth_index: ev.auth_index,
            account_snapshot: ev.account_snapshot,
            auth_label_snapshot: ev.auth_label_snapshot,
            auth_provider_snapshot: ev.auth_provider_snapshot,
            ...(ev.auth_account_id_snapshot
              ? { auth_account_id_snapshot: ev.auth_account_id_snapshot }
              : {}),
            ...(ev.auth_project_id_snapshot
              ? { auth_project_id_snapshot: ev.auth_project_id_snapshot }
              : {}),
            source: ev.source,
            source_hash: ev.source_hash,
            response_metadata: cloneData(ev.response_metadata),
            header_quota_recover_at_ms: ev.header_quota_recover_at_ms ?? null,
            header_quota_used_percent: ev.header_quota_used_percent ?? null,
            ...(ev.header_quota_plan_type ? { header_quota_plan_type: ev.header_quota_plan_type } : {}),
            ...(ev.header_error_kind ? { header_error_kind: ev.header_error_kind } : {}),
            ...(ev.header_error_code ? { header_error_code: ev.header_error_code } : {}),
            ...(ev.header_trace_id ? { header_trace_id: ev.header_trace_id } : {}),
          }));

        return jsonOk({
          generated_at_ms: currentNow,
          from_ms: fromMs,
          to_ms: currentNow,
          items,
        });
      })
    ),

    ...registerCpamp(
      'post',
      '/v0/management/monitoring/account-history',
      withAuth(async ({ request }) => {
        const body = await readJsonBody<{
          accounts?: Array<{
            row_key: string;
            account_key?: string;
            account_snapshot?: string;
            auth_label_snapshot?: string;
            auth_file_snapshot?: string;
            auth_provider_snapshot?: string;
            auth_account_id_snapshot?: string;
            auth_project_id_snapshot?: string;
            auth_index?: string;
            source?: string;
          }>;
        }>(request);

        const currentNow = nowMs();
        const latestId = state.events[state.events.length - 1]?.id ?? 0;
        const bucketSpanMs = 5 * MINUTE_MS;
        const bucketCount = 12;
        const endAligned = Math.floor(currentNow / bucketSpanMs) * bucketSpanMs;
        const firstBucketStart = endAligned - (bucketCount - 1) * bucketSpanMs;

        const items = (body.accounts ?? []).map((target) => {
          const matchedEvents = state.events
            .filter((ev) => matchesAccountTarget(ev, target))
            .sort((a, b) => a.timestamp_ms - b.timestamp_ms);

          const successCalls = matchedEvents.filter((e) => !e.failed).length;
          const failureCalls = matchedEvents.filter((e) => e.failed).length;
          const totalTokens = matchedEvents.reduce((s, e) => s + e.total_tokens, 0);
          const totalCost = matchedEvents.reduce(
            (s, e) => s + computeEventCost(e, state.modelPrices),
            0
          );

          const recentBuckets = Array.from({ length: bucketCount }, (_, i) => {
            const bStart = firstBucketStart + i * bucketSpanMs;
            const inBucket = matchedEvents.filter(
              (e) => e.timestamp_ms >= bStart && e.timestamp_ms < bStart + bucketSpanMs
            );
            const dt = new Date(bStart);
            return {
              time: `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`,
              bucket_start_ms: bStart,
              success: inBucket.filter((e) => !e.failed).length,
              failed: inBucket.filter((e) => e.failed).length,
            };
          });

          const recentRequests = [...matchedEvents]
            .slice(-8)
            .reverse()
            .map((e) => ({
              timestamp_ms: e.timestamp_ms,
              failed: e.failed,
              fail_status_code: e.fail_status_code,
              ...(e.fail_summary ? { fail_summary: e.fail_summary } : {}),
              ...(e.header_error_kind ? { header_error_kind: e.header_error_kind } : {}),
              ...(e.header_error_code ? { header_error_code: e.header_error_code } : {}),
              ...(e.header_trace_id ? { header_trace_id: e.header_trace_id } : {}),
            }));

          const matched = matchedEvents.length > 0;
          return {
            row_key: target.row_key,
            account_key: target.account_key || target.auth_index || target.row_key,
            generated_at_ms: currentNow,
            matched,
            total_requests: matchedEvents.length,
            success_calls: successCalls,
            failure_calls: failureCalls,
            total_tokens: totalTokens,
            total_cost: matched ? totalCost : null,
            success_rate: matched ? ratio(successCalls, matchedEvents.length) : null,
            first_seen_ms: matched ? matchedEvents[0].timestamp_ms : null,
            last_seen_ms: matched ? matchedEvents[matchedEvents.length - 1].timestamp_ms : null,
            latest_request: recentRequests[0] ?? null,
            recent_requests: recentRequests,
            recent_buckets: recentBuckets,
            sync_status: matched ? 'ready' : 'empty',
          };
        });

        return jsonOk({
          generated_at_ms: currentNow,
          checkpoint: {
            last_event_id: latestId,
            latest_id: latestId,
            pending: false,
            processed: 0,
          },
          items,
        });
      })
    ),

    ...registerCpamp(
      'post',
      '/v0/management/monitoring/account-window-usage',
      withAuth(async ({ request }) => {
        const body = await readJsonBody<{
          windows?: Array<{
            request_key?: string;
            row_key: string;
            window_key?: string;
            provider_window_id?: string;
            period?: 'current' | 'previous' | 'previous_equal_range';
            from_ms: number;
            to_ms: number;
            model_scope?: { kind: string; key?: string; models?: string[]; complete?: boolean };
            account_snapshot?: string;
            auth_label_snapshot?: string;
            auth_file_snapshot?: string;
            auth_provider_snapshot?: string;
            auth_account_id_snapshot?: string;
            auth_project_id_snapshot?: string;
            auth_index?: string;
            source?: string;
          }>;
        }>(request);

        const currentNow = nowMs();
        const items = (body.windows ?? []).map((win) => {
          const scopeModels =
            win.model_scope?.kind === 'models' && Array.isArray(win.model_scope.models)
              ? new Set(win.model_scope.models.map((m) => m.toLowerCase()))
              : null;

          const matchedEvents = state.events.filter((ev) => {
            if (ev.timestamp_ms < win.from_ms || ev.timestamp_ms > win.to_ms) return false;
            if (!matchesAccountTarget(ev, win)) return false;
            if (scopeModels && !scopeModels.has(ev.model.toLowerCase())) return false;
            return true;
          });

          const successCalls = matchedEvents.filter((e) => !e.failed).length;
          const failureCalls = matchedEvents.filter((e) => e.failed).length;
          const totalTokens = matchedEvents.reduce((s, e) => s + e.total_tokens, 0);
          const totalCost = matchedEvents.reduce(
            (s, e) => s + computeEventCost(e, state.modelPrices),
            0
          );
          const matched = matchedEvents.length > 0;

          return {
            ...(win.request_key ? { request_key: win.request_key } : {}),
            row_key: win.row_key,
            ...(win.window_key ? { window_key: win.window_key } : {}),
            ...(win.provider_window_id ? { provider_window_id: win.provider_window_id } : {}),
            ...(win.period ? { period: win.period } : {}),
            from_ms: win.from_ms,
            to_ms: win.to_ms,
            matched,
            total_requests: matchedEvents.length,
            success_calls: successCalls,
            failure_calls: failureCalls,
            total_tokens: totalTokens,
            total_cost: totalCost,
            success_rate: matched ? ratio(successCalls, matchedEvents.length) : null,
            last_seen_ms: matched ? matchedEvents[matchedEvents.length - 1].timestamp_ms : null,
            sync_status: matched ? 'ready' : 'empty',
            scope_match_status: matched ? 'complete' : 'unmatched',
          };
        });

        return jsonOk({
          generated_at_ms: currentNow,
          items,
        });
      })
    ),

    // =========================================================================
    // 3. Account Action Candidates
    // =========================================================================
    ...registerCpamp(
      'get',
      '/v0/management/account-action-candidates',
      withAuth(({ request }) => {
        const url = new URL(request.url);
        const statusParam = (url.searchParams.get('status') ?? 'pending').trim().toLowerCase();
        const providerParam = (url.searchParams.get('provider') ?? '').trim().toLowerCase();
        const actionTypeParam = (url.searchParams.get('action_type') ?? '').trim().toLowerCase();
        const limitParam = Number(url.searchParams.get('limit'));
        const offsetParam = Number(url.searchParams.get('offset'));

        const limit = Number.isFinite(limitParam) && limitParam > 0 ? limitParam : 100;
        const offset = Number.isFinite(offsetParam) && offsetParam >= 0 ? offsetParam : 0;

        const filtered = state.candidates.filter((c) => {
          if (statusParam && statusParam !== 'all' && c.status.toLowerCase() !== statusParam) {
            return false;
          }
          if (providerParam && (c.provider ?? '').toLowerCase() !== providerParam) {
            return false;
          }
          if (actionTypeParam && c.actionType.toLowerCase() !== actionTypeParam) {
            return false;
          }
          return true;
        });

        const pendingCount = state.candidates.filter((c) => c.status === 'pending').length;
        return jsonOk({
          items: cloneData(filtered.slice(offset, offset + limit)),
          pendingCount,
          total: filtered.length,
        });
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/account-action-candidates/summary',
      withAuth(() => {
        const pendingCount = state.candidates.filter((c) => c.status === 'pending').length;
        const ignoredCount = state.candidates.filter((c) => c.status === 'ignored').length;
        const resolvedCount = state.candidates.filter((c) => c.status === 'resolved').length;
        const deletedCount = state.candidates.filter((c) => c.status === 'deleted').length;
        const disabledCount = state.candidates.filter(
          (c) => c.status === 'disabled' || Boolean(c.autoDisabledAtMs)
        ).length;

        return jsonOk({
          total: state.candidates.length,
          pendingCount,
          pending_count: pendingCount,
          ignoredCount,
          resolvedCount,
          deletedCount,
          disabledCount,
        });
      })
    ),

    ...registerCpamp(
      'post',
      '/v0/management/account-action-candidates/batch',
      withAuth(async ({ request }) => {
        const body = await readJsonBody<{
          ids?: number[];
          action?: 'ignore' | 'resolve' | 'enable' | 'disable' | 'restore' | 'delete';
        }>(request);

        const ids = Array.isArray(body.ids) ? new Set(body.ids.map(Number)) : new Set<number>();
        const action = body.action ?? 'resolve';
        const ts = nowMs();
        const updated: DemoAccountActionCandidate[] = [];

        for (const candidate of state.candidates) {
          if (!ids.has(candidate.id)) continue;
          if (action === 'ignore') candidate.status = 'ignored';
          else if (action === 'resolve') candidate.status = 'resolved';
          else if (action === 'enable') {
            candidate.status = 'resolved';
            delete candidate.autoDisabledAtMs;
          } else if (action === 'disable') {
            candidate.status = 'disabled';
            candidate.autoDisabledAtMs = ts;
          } else if (action === 'restore') {
            candidate.status = 'pending';
            delete candidate.autoDisabledAtMs;
          } else if (action === 'delete') {
            candidate.status = 'deleted';
          }
          candidate.updatedAtMs = ts;
          updated.push(cloneData(candidate));
        }

        const pendingCount = state.candidates.filter((c) => c.status === 'pending').length;
        return jsonOk({ items: updated, pendingCount });
      })
    ),

    ...registerCpamp(
      'post',
      '/v0/management/account-action-candidates/:id/:action',
      withAuth(({ params }) => {
        const id = Number(typeof params.id === 'string' ? params.id : '');
        const action = typeof params.action === 'string' ? params.action.trim().toLowerCase() : '';
        const candidate = state.candidates.find((c) => c.id === id);
        if (!candidate) {
          return jsonError(404, 'not_found', `Account action candidate ${id} not found`);
        }

        const ts = nowMs();
        switch (action) {
          case 'ignore':
            candidate.status = 'ignored';
            break;
          case 'resolve':
            candidate.status = 'resolved';
            break;
          case 'enable':
            candidate.status = 'resolved';
            delete candidate.autoDisabledAtMs;
            break;
          case 'disable':
            candidate.status = 'disabled';
            candidate.autoDisabledAtMs = ts;
            break;
          case 'restore':
            candidate.status = 'pending';
            delete candidate.autoDisabledAtMs;
            break;
          default:
            return jsonError(405, 'method_not_allowed', `Unsupported candidate action: ${action}`);
        }
        candidate.updatedAtMs = ts;
        return jsonOk({ item: cloneData(candidate) });
      })
    ),

    ...registerCpamp(
      'patch',
      '/v0/management/account-action-candidates/:id',
      withAuth(async ({ params, request }) => {
        const id = Number(typeof params.id === 'string' ? params.id : '');
        const candidate = state.candidates.find((c) => c.id === id);
        if (!candidate) {
          return jsonError(404, 'not_found', `Account action candidate ${id} not found`);
        }
        const body = await readJsonBody<{
          status?: string;
          reason?: string;
          autoDisabledAtMs?: number | null;
        }>(request);

        if (typeof body.status === 'string' && body.status.trim()) {
          candidate.status = body.status.trim();
        }
        if (typeof body.reason === 'string' && body.reason.trim()) {
          candidate.reason = body.reason.trim();
        }
        if (body.autoDisabledAtMs === null) {
          delete candidate.autoDisabledAtMs;
        } else if (typeof body.autoDisabledAtMs === 'number') {
          candidate.autoDisabledAtMs = body.autoDisabledAtMs;
        }
        candidate.updatedAtMs = nowMs();
        return jsonOk({ item: cloneData(candidate) });
      })
    ),

    ...registerCpamp(
      'delete',
      '/v0/management/account-action-candidates/:id/auth-file',
      withAuth(({ params }) => {
        const id = Number(typeof params.id === 'string' ? params.id : '');
        const candidate = state.candidates.find((c) => c.id === id);
        if (!candidate) {
          return jsonError(404, 'not_found', `Account action candidate ${id} not found`);
        }
        candidate.status = 'deleted';
        candidate.updatedAtMs = nowMs();
        return jsonOk({ item: cloneData(candidate) });
      })
    ),

    // =========================================================================
    // 4. Usage Analytics, Compatible Usage, Maintenance, Archives & Transfer
    // =========================================================================
    ...registerCpamp(
      'get',
      '/v0/management/usage',
      withAuth(({ request }) => {
        const url = new URL(request.url);
        const hasFilters = [
          'range',
          'days',
          'start',
          'end',
          'from_ms',
          'to_ms',
          'model',
          'provider',
          'apiKey',
          'api_key',
          'api_key_hash',
        ].some((param) => url.searchParams.has(param));
        const filtered = hasFilters ? filterEventsByUsageQueryParams(url) : null;
        return jsonOk(
          buildCompatibleUsagePayload(
            filtered ? filtered.events : state.events,
            filtered?.fromMs,
            filtered?.toMs
          )
        );
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/usage/overview',
      withAuth(({ request }) => {
        const url = new URL(request.url);
        const { events, fromMs, toMs, granularity } = filterEventsByUsageQueryParams(url);
        const currentNow = nowMs();
        const span = Math.max(HOUR_MS, toMs - fromMs);
        const prevEvents = state.events.filter(
          (e) => e.timestamp_ms >= fromMs - span && e.timestamp_ms < fromMs
        );
        return jsonOk({
          generated_at_ms: currentNow,
          granularity,
          summary: buildSummaryForWindow(events, fromMs, toMs, currentNow),
          summary_comparison: {
            from_ms: fromMs - span,
            to_ms: fromMs,
            total_calls: prevEvents.length,
            success_calls: prevEvents.filter((e) => !e.failed).length,
            failure_calls: prevEvents.filter((e) => e.failed).length,
            success_rate: ratio(prevEvents.filter((e) => !e.failed).length, prevEvents.length),
            total_tokens: prevEvents.reduce((s, e) => s + e.total_tokens, 0),
            total_cost: prevEvents.reduce(
              (s, e) => s + computeEventCost(e, state.modelPrices),
              0
            ),
          },
        });
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/usage/trends',
      withAuth(({ request }) => {
        const url = new URL(request.url);
        const { events, fromMs, toMs, granularity } = filterEventsByUsageQueryParams(url);
        const spanDays = Math.max(1, Math.min(90, Math.ceil((toMs - fromMs) / DAY_MS)));
        return jsonOk({
          generated_at_ms: nowMs(),
          granularity,
          date_keys: recentDateKeys(spanDays, toMs),
          hour_labels: recentHourLabels(24, toMs),
          timeline: buildTimelineBuckets(events, fromMs, toMs, granularity),
          hourly_distribution: Array.from({ length: 24 }, (_, hour) => {
            const list = events.filter((e) => new Date(e.timestamp_ms).getUTCHours() === hour);
            return {
              hour,
              calls: list.length,
              tokens: list.reduce((s, e) => s + e.total_tokens, 0),
            };
          }),
        });
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/usage/by-model',
      withAuth(({ request }) => {
        const url = new URL(request.url);
        const { events } = filterEventsByUsageQueryParams(url);
        const stats = buildModelStats(events);
        return jsonOk({
          items: stats,
          share: stats.map((m) => ({
            model: m.model,
            calls: m.calls,
            tokens: m.total_tokens,
            cost: m.cost,
          })),
        });
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/usage/by-api-key',
      withAuth(({ request }) => {
        const url = new URL(request.url);
        const { events, fromMs, toMs, granularity } = filterEventsByUsageQueryParams(url);
        return jsonOk({
          items: buildApiKeyStats(events),
          timeline: buildApiKeyTimeline(events, fromMs, toMs, granularity),
        });
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/usage/by-credential',
      withAuth(({ request }) => {
        const url = new URL(request.url);
        const { events, fromMs, toMs, granularity } = filterEventsByUsageQueryParams(url);
        return jsonOk({
          items: buildCredentialStats(events),
          account_stats: buildAccountStats(events),
          timeline: buildCredentialTimeline(events, fromMs, toMs, granularity),
        });
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/usage/heatmap',
      withAuth(({ request }) => {
        const url = new URL(request.url);
        const { events } = filterEventsByUsageQueryParams(url);
        return jsonOk({ items: buildHeatmap(events) });
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/usage/filters',
      withAuth(({ request }) => {
        const url = new URL(request.url);
        const { events } = filterEventsByUsageQueryParams(url);
        return jsonOk(buildFilterOptions(events));
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/usage/export',
      withAuth(() => {
        const lines = state.events.map((ev) =>
          JSON.stringify({
            version: 1,
            record_type: 'event',
            id: ev.id,
            request_id: ev.request_id,
            event_hash: ev.event_hash,
            timestamp_ms: ev.timestamp_ms,
            model: ev.model,
            endpoint: ev.endpoint,
            auth_index: ev.auth_index,
            source: ev.source,
            source_hash: ev.source_hash,
            api_key_hash: ev.api_key_hash,
            account_snapshot: ev.account_snapshot,
            auth_provider_snapshot: ev.auth_provider_snapshot,
            input_tokens: ev.input_tokens,
            output_tokens: ev.output_tokens,
            cached_tokens: ev.cached_tokens,
            cache_read_tokens: ev.cache_read_tokens,
            cache_creation_tokens: ev.cache_creation_tokens,
            reasoning_tokens: ev.reasoning_tokens,
            total_tokens: ev.total_tokens,
            latency_ms: ev.latency_ms,
            ttft_ms: ev.ttft_ms,
            failed: ev.failed,
            fail_status_code: ev.fail_status_code,
          })
        );
        return textOk(`${lines.join('\n')}\n`, 'application/x-ndjson', 200, {
          'Content-Disposition': 'attachment; filename="usage-events.jsonl"',
        });
      })
    ),

    ...registerCpamp(
      'post',
      '/v0/management/usage/import',
      withAuth(async ({ request }) => {
        const raw = await request.text();
        return jsonOk(importRawUsagePayload(raw));
      })
    ),

    ...registerCpamp(
      'head',
      '/v0/management/usage/maintenance',
      withAuth(() => noContent())
    ),

    ...registerCpamp(
      'get',
      '/v0/management/usage/maintenance',
      withAuth(() => jsonOk(buildMaintenanceStatus()))
    ),

    ...registerCpamp(
      'post',
      '/v0/management/usage/maintenance/rebuild',
      withAuth(() => {
        state.aggregateRebuiltAtMs = nowMs();
        return jsonOk(buildMaintenanceStatus());
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/usage/archives',
      withAuth(({ request }) => {
        const url = new URL(request.url);
        const statusFilter = (url.searchParams.get('status') ?? '').trim().toLowerCase();
        const modeFilter = (url.searchParams.get('mode') ?? '').trim().toLowerCase();
        const limitParam = Number(url.searchParams.get('limit'));
        const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 100) : 20;

        const statusCounts: Record<string, number> = {};
        for (const rec of state.archives) {
          statusCounts[rec.run.status] = (statusCounts[rec.run.status] ?? 0) + 1;
        }

        const filtered = state.archives
          .filter((rec) => {
            if (statusFilter && statusFilter !== 'all' && rec.run.status !== statusFilter) {
              return false;
            }
            if (modeFilter && modeFilter !== 'all' && rec.run.mode !== modeFilter) {
              return false;
            }
            return true;
          })
          .sort((a, b) => b.run.created_at_ms - a.run.created_at_ms);

        return jsonOk({
          runs: cloneData(filtered.slice(0, limit).map((r) => r.run)),
          total: filtered.length,
          status_counts: statusCounts,
        });
      })
    ),

    ...registerCpamp(
      'post',
      '/v0/management/usage/archives/preview',
      withAuth(async ({ request }) => {
        const body = await readJsonBody<{ cutoff_timestamp_ms?: number }>(request);
        const cutoff =
          typeof body.cutoff_timestamp_ms === 'number' && body.cutoff_timestamp_ms > 0
            ? body.cutoff_timestamp_ms
            : nowMs() - 30 * DAY_MS;
        const candidates = state.events.filter((e) => e.timestamp_ms <= cutoff);
        const targetId = candidates.length > 0 ? Math.max(...candidates.map((e) => e.id)) : 0;
        const minTs = candidates.length > 0 ? Math.min(...candidates.map((e) => e.timestamp_ms)) : undefined;
        const maxTs = candidates.length > 0 ? Math.max(...candidates.map((e) => e.timestamp_ms)) : undefined;

        return jsonOk({
          cutoff_timestamp_ms: cutoff,
          target_event_id: targetId,
          event_count: candidates.length,
          estimated_bytes: candidates.length * 1_960,
          ...(minTs !== undefined ? { min_timestamp_ms: minTs } : {}),
          ...(maxTs !== undefined ? { max_timestamp_ms: maxTs } : {}),
        });
      })
    ),

    ...registerCpamp(
      'post',
      '/v0/management/usage/archives',
      withAuth(async ({ request }) => {
        const body = await readJsonBody<{ cutoff_timestamp_ms?: number }>(request);
        const ts = nowMs();
        const cutoff =
          typeof body.cutoff_timestamp_ms === 'number' && body.cutoff_timestamp_ms > 0
            ? body.cutoff_timestamp_ms
            : ts - 30 * DAY_MS;

        const candidates = state.events.filter((e) => e.timestamp_ms <= cutoff);
        if (candidates.length === 0) {
          return jsonError(400, 'usage_archive_no_events', 'No raw events matched cutoff timestamp');
        }

        const firstId = Math.min(...candidates.map((e) => e.id));
        const lastId = Math.max(...candidates.map((e) => e.id));
        const minTs = Math.min(...candidates.map((e) => e.timestamp_ms));
        const maxTs = Math.max(...candidates.map((e) => e.timestamp_ms));
        const uncompressed = candidates.length * 1_960;
        const compressed = Math.max(512, Math.round(uncompressed * 0.24));
        const runId = `arc_demo_${(state.archives.length + 1).toString().padStart(3, '0')}_${ts.toString(16)}`;

        const record: DemoArchiveRecord = {
          run: {
            id: runId,
            mode: 'manual',
            status: 'archived',
            cutoff_timestamp_ms: cutoff,
            target_event_id: lastId,
            event_count: candidates.length,
            estimated_bytes: uncompressed,
            last_archived_event_id: lastId,
            archived_event_count: candidates.length,
            archived_uncompressed_bytes: uncompressed,
            archived_compressed_bytes: compressed,
            last_deleted_event_id: 0,
            deleted_event_count: 0,
            created_at_ms: ts,
            updated_at_ms: ts + 450,
            started_at_ms: ts + 50,
            archived_at_ms: ts + 450,
            has_error: false,
          },
          segments: [
            {
              run_id: runId,
              sequence: 1,
              status: 'archived',
              first_event_id: firstId,
              last_event_id: lastId,
              min_timestamp_ms: minTs,
              max_timestamp_ms: maxTs,
              event_count: candidates.length,
              uncompressed_bytes: uncompressed,
              compressed_bytes: compressed,
              created_at_ms: ts + 450,
            },
          ],
        };

        state.archives.unshift(record);
        state.archivedEventCount += candidates.length;
        return jsonOk(cloneData(record), 201);
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/usage/archives/:id',
      withAuth(({ params }) => {
        const id = typeof params.id === 'string' ? params.id : '';
        const rec = state.archives.find((a) => a.run.id === id);
        if (!rec) {
          return jsonError(404, 'usage_archive_not_found', `Archive run ${id} not found`);
        }
        return jsonOk(cloneData(rec));
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/usage/archives/:id/status',
      withAuth(({ params }) => {
        const id = typeof params.id === 'string' ? params.id : '';
        const rec = state.archives.find((a) => a.run.id === id);
        if (!rec) {
          return jsonError(404, 'usage_archive_not_found', `Archive run ${id} not found`);
        }
        return jsonOk(cloneData(rec));
      })
    ),

    ...registerCpamp(
      'delete',
      '/v0/management/usage/archives/:id',
      withAuth(({ params }) => {
        const id = typeof params.id === 'string' ? params.id : '';
        const index = state.archives.findIndex((a) => a.run.id === id);
        if (index < 0) {
          return jsonError(404, 'usage_archive_not_found', `Archive run ${id} not found`);
        }
        state.archives.splice(index, 1);
        return jsonOk({ deleted: true, id });
      })
    ),

    ...registerCpamp(
      'post',
      '/v0/management/usage/archives/:id/:action',
      withAuth(({ params }) => {
        const id = typeof params.id === 'string' ? params.id : '';
        const action = typeof params.action === 'string' ? params.action.trim().toLowerCase() : '';
        const rec = state.archives.find((a) => a.run.id === id);
        if (!rec) {
          return jsonError(404, 'usage_archive_not_found', `Archive run ${id} not found`);
        }

        const ts = nowMs();
        if (action === 'verify') {
          rec.run.status = 'verified';
          rec.run.verified_at_ms = ts;
          rec.run.updated_at_ms = ts;
          for (const seg of rec.segments) {
            seg.status = 'verified';
            seg.verified_at_ms = ts;
          }
          return jsonOk(cloneData(rec));
        }

        if (action === 'delete') {
          const beforeCount = state.events.length;
          state.events = state.events.filter((e) => e.timestamp_ms > rec.run.cutoff_timestamp_ms);
          const deletedCount = beforeCount - state.events.length;
          state.deletedEventCount += deletedCount;

          rec.run.status = 'completed';
          rec.run.delete_started_at_ms = rec.run.delete_started_at_ms ?? ts;
          rec.run.completed_at_ms = ts;
          rec.run.updated_at_ms = ts;
          rec.run.deleted_event_count = Math.max(rec.run.deleted_event_count, deletedCount || rec.run.event_count);
          rec.run.last_deleted_event_id = rec.run.target_event_id;
          return jsonOk(cloneData(rec));
        }

        if (action === 'resume') {
          if (rec.run.status === 'previewed' || rec.run.status === 'archiving') {
            rec.run.status = 'archived';
            rec.run.archived_at_ms = ts;
          } else if (rec.run.status === 'archived' || rec.run.status === 'verifying') {
            rec.run.status = 'verified';
            rec.run.verified_at_ms = ts;
            for (const seg of rec.segments) {
              seg.status = 'verified';
              seg.verified_at_ms = ts;
            }
          } else if (rec.run.status === 'deleting') {
            rec.run.status = 'completed';
            rec.run.completed_at_ms = ts;
          }
          rec.run.updated_at_ms = ts;
          return jsonOk(cloneData(rec));
        }

        if (action === 'cancel') {
          rec.run.status = 'cancelled';
          rec.run.updated_at_ms = ts;
          return jsonOk(cloneData(rec));
        }

        return jsonError(405, 'method_not_allowed', `Unsupported archive action: ${action}`);
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/usage/import-sessions',
      withAuth(({ request }) => {
        const url = new URL(request.url);
        const statusFilter = (url.searchParams.get('status') ?? '').trim().toLowerCase();
        const limitParam = Number(url.searchParams.get('limit'));
        const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 100) : 20;

        const statusCounts: Record<string, number> = {};
        for (const s of state.importSessions) {
          statusCounts[s.status] = (statusCounts[s.status] ?? 0) + 1;
        }

        const filtered = state.importSessions
          .filter((s) => !statusFilter || s.status === statusFilter)
          .sort((a, b) => b.created_at_ms - a.created_at_ms);

        const activeSessions = state.importSessions.filter(
          (s) => s.status === 'uploading' || s.status === 'ready' || s.status === 'processing'
        ).length;

        return jsonOk({
          sessions: filtered.slice(0, limit).map(toImportSessionSummary),
          total: filtered.length,
          status_counts: statusCounts,
          active_sessions: activeSessions,
          max_sessions: 10,
          chunk_size_bytes: 1_048_576,
          disk_quota_bytes: 536_870_912,
          ttl_seconds: 86_400,
        });
      })
    ),

    ...registerCpamp(
      'post',
      '/v0/management/usage/import-sessions',
      withAuth(async ({ request }) => {
        const body = await readJsonBody<{
          filename?: string;
          size_bytes?: number;
          resume_key?: string;
        }>(request);

        const filename = body.filename?.trim() || 'usage-import.jsonl';
        const sizeBytes = Math.max(0, Number(body.size_bytes ?? 0) || 0);
        const ts = nowMs();

        if (body.resume_key) {
          const existing = state.importSessions.find(
            (s) => s.resumeKey === body.resume_key && s.status !== 'cancelled'
          );
          if (existing) {
            return jsonOk(toImportSessionSummary(existing), 200);
          }
        }

        const session: DemoUsageImportSession = {
          id: `imp_demo_${(state.importSessions.length + 1).toString().padStart(3, '0')}_${ts.toString(16)}`,
          filename,
          status: sizeBytes === 0 ? 'ready' : 'uploading',
          size_bytes: sizeBytes,
          received_bytes: 0,
          received_prefix_sha256: sha256HexSync(''),
          chunk_size_bytes: 1_048_576,
          created_at_ms: ts,
          updated_at_ms: ts,
          expires_at_ms: ts + DAY_MS,
          retryable: true,
          has_error: false,
          chunksText: '',
          ...(body.resume_key ? { resumeKey: body.resume_key } : {}),
        };

        state.importSessions.unshift(session);
        return jsonOk(toImportSessionSummary(session), 201);
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/usage/import-sessions/:id',
      withAuth(({ params }) => {
        const id = typeof params.id === 'string' ? params.id : '';
        const session = state.importSessions.find((s) => s.id === id);
        if (!session) {
          return jsonError(404, 'usage_import_session_not_found', `Import session ${id} not found`);
        }
        return jsonOk(toImportSessionSummary(session));
      })
    ),

    ...registerCpamp(
      'delete',
      '/v0/management/usage/import-sessions/:id',
      withAuth(({ params }) => {
        const id = typeof params.id === 'string' ? params.id : '';
        const session = state.importSessions.find((s) => s.id === id);
        if (!session) {
          return jsonError(404, 'usage_import_session_not_found', `Import session ${id} not found`);
        }
        session.status = 'cancelled';
        session.retryable = false;
        session.updated_at_ms = nowMs();
        return jsonOk(toImportSessionSummary(session));
      })
    ),

    ...registerCpamp(
      'put',
      '/v0/management/usage/import-sessions/:id/chunk',
      withAuth(async ({ params, request }) => {
        const id = typeof params.id === 'string' ? params.id : '';
        const session = state.importSessions.find((s) => s.id === id);
        if (!session) {
          return jsonError(404, 'usage_import_session_not_found', `Import session ${id} not found`);
        }
        const chunkText = await request.text();
        session.chunksText += chunkText;
        session.received_bytes += new TextEncoder().encode(chunkText).length;
        session.received_prefix_sha256 = sha256HexSync(session.chunksText);
        session.status =
          session.received_bytes >= session.size_bytes ? 'ready' : 'uploading';
        session.updated_at_ms = nowMs();
        return jsonOk(toImportSessionSummary(session));
      })
    ),

    ...registerCpamp(
      'post',
      '/v0/management/usage/import-sessions/:id/validate',
      withAuth(({ params }) => {
        const id = typeof params.id === 'string' ? params.id : '';
        const session = state.importSessions.find((s) => s.id === id);
        if (!session) {
          return jsonError(404, 'usage_import_session_not_found', `Import session ${id} not found`);
        }
        session.updated_at_ms = nowMs();
        return jsonOk(toImportSessionSummary(session));
      })
    ),

    ...registerCpamp(
      'post',
      '/v0/management/usage/import-sessions/:id/complete',
      withAuth(({ params }) => {
        const id = typeof params.id === 'string' ? params.id : '';
        const session = state.importSessions.find((s) => s.id === id);
        if (!session) {
          return jsonError(404, 'usage_import_session_not_found', `Import session ${id} not found`);
        }
        const result = importRawUsagePayload(session.chunksText);
        session.status = 'completed';
        session.retryable = false;
        session.result = result;
        session.updated_at_ms = nowMs();
        return jsonOk(toImportSessionSummary(session));
      })
    ),

    ...registerCpamp(
      'post',
      '/v0/management/usage/import-sessions/:id/cancel',
      withAuth(({ params }) => {
        const id = typeof params.id === 'string' ? params.id : '';
        const session = state.importSessions.find((s) => s.id === id);
        if (!session) {
          return jsonError(404, 'usage_import_session_not_found', `Import session ${id} not found`);
        }
        session.status = 'cancelled';
        session.retryable = false;
        session.updated_at_ms = nowMs();
        return jsonOk(toImportSessionSummary(session));
      })
    ),

    // =========================================================================
    // 5. Model Prices
    // =========================================================================
    ...registerCpamp(
      'get',
      '/v0/management/model-prices',
      withAuth(() => jsonOk({ prices: cloneData(state.modelPrices) }))
    ),

    ...registerCpamp(
      'put',
      '/v0/management/model-prices',
      withAuth(async ({ request }) => {
        const body = await readJsonBody<{ prices?: Record<string, DemoModelPrice> }>(request);
        if (!body.prices || typeof body.prices !== 'object' || Array.isArray(body.prices)) {
          return jsonError(400, 'invalid_request', 'Request body must contain a prices map');
        }

        const ts = nowMs();
        const nextPrices: Record<string, DemoModelPrice> = {};
        for (const [modelName, rawPrice] of Object.entries(body.prices)) {
          const cleanName = modelName.trim();
          if (!cleanName || !rawPrice || typeof rawPrice !== 'object') continue;
          const prompt = Number(rawPrice.prompt ?? 0) || 0;
          const completion = Number(rawPrice.completion ?? 0) || 0;
          const cache = Number(rawPrice.cache ?? rawPrice.cacheRead ?? 0) || 0;
          const cacheRead =
            typeof rawPrice.cacheRead === 'number' ? rawPrice.cacheRead : cache;
          const cacheCreation = Number(rawPrice.cacheCreation ?? 0) || 0;
          nextPrices[cleanName] = {
            ...rawPrice,
            prompt,
            completion,
            cache,
            cacheRead,
            cacheCreation,
            promptConfigured: rawPrice.promptConfigured ?? prompt > 0,
            completionConfigured: rawPrice.completionConfigured ?? completion > 0,
            cacheReadConfigured: rawPrice.cacheReadConfigured ?? cacheRead > 0,
            cacheCreationConfigured: rawPrice.cacheCreationConfigured ?? cacheCreation > 0,
            source: rawPrice.source || 'manual',
            updatedAtMs: ts,
          };
        }

        state.modelPrices = nextPrices;
        return jsonOk({ prices: cloneData(state.modelPrices) });
      })
    ),

    ...registerCpamp(
      'post',
      '/v0/management/model-prices',
      withAuth(async ({ request }) => {
        const body = await readJsonBody<{
          model?: string;
          price?: DemoModelPrice;
          prices?: Record<string, DemoModelPrice>;
        }>(request);
        const ts = nowMs();

        if (body.prices && typeof body.prices === 'object' && !Array.isArray(body.prices)) {
          for (const [modelName, rawPrice] of Object.entries(body.prices)) {
            const cleanName = modelName.trim();
            if (!cleanName || !rawPrice) continue;
            state.modelPrices[cleanName] = {
              ...rawPrice,
              source: rawPrice.source || 'manual',
              updatedAtMs: ts,
            };
          }
          return jsonOk({ prices: cloneData(state.modelPrices) });
        }

        const cleanModel = body.model?.trim();
        if (!cleanModel || !body.price) {
          return jsonError(400, 'invalid_request', 'model and price are required');
        }
        state.modelPrices[cleanModel] = {
          ...body.price,
          source: body.price.source || 'manual',
          updatedAtMs: ts,
        };
        return jsonOk({ prices: cloneData(state.modelPrices) });
      })
    ),

    ...registerCpamp(
      'patch',
      '/v0/management/model-prices/:model',
      withAuth(async ({ params, request }) => {
        const model = decodeURIComponent(typeof params.model === 'string' ? params.model : '').trim();
        if (!model) {
          return jsonError(400, 'invalid_request', 'model is required');
        }
        const patch = await readJsonBody<Partial<DemoModelPrice>>(request);
        const existing = state.modelPrices[model] ?? {
          prompt: 0,
          completion: 0,
          cache: 0,
        };
        state.modelPrices[model] = {
          ...existing,
          ...patch,
          source: patch.source ?? 'manual',
          updatedAtMs: nowMs(),
        };
        return jsonOk({ prices: cloneData(state.modelPrices) });
      })
    ),

    ...registerCpamp(
      'delete',
      '/v0/management/model-prices/:model',
      withAuth(({ params }) => {
        const model = decodeURIComponent(typeof params.model === 'string' ? params.model : '').trim();
        if (!model || !state.modelPrices[model]) {
          return jsonError(404, 'not_found', `Model price for ${model} not found`);
        }
        delete state.modelPrices[model];
        return jsonOk({ prices: cloneData(state.modelPrices) });
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/model-prices/usage-summary',
      withAuth(() => {
        const grouped = new Map<
          string,
          { model: string; calls: number; requested_calls: number; resolved_calls: number }
        >();
        for (const ev of state.events) {
          const item = grouped.get(ev.model) ?? {
            model: ev.model,
            calls: 0,
            requested_calls: 0,
            resolved_calls: 0,
          };
          item.calls += 1;
          item.requested_calls += 1;
          item.resolved_calls += 1;
          grouped.set(ev.model, item);
        }
        const models = Array.from(grouped.values()).sort((a, b) => b.calls - a.calls);
        return jsonOk({
          sampled_events: state.events.length,
          total_events: state.events.length,
          truncated: false,
          models,
        });
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/model-prices/runtime-models',
      withAuth(() => {
        const modelSet = new Set<string>([
          ...Object.keys(state.modelPrices),
          ...Object.keys(SYNC_CATALOG_ADDITIONS),
        ]);
        for (const ev of state.events) {
          if (ev.model) modelSet.add(ev.model);
        }
        const models = Array.from(modelSet).sort((a, b) => a.localeCompare(b));
        const unpricedModels = models.filter((model) => !state.modelPrices[model]);
        return jsonOk({
          models,
          unpricedModels,
          count: models.length,
          unpricedCount: unpricedModels.length,
        });
      })
    ),

    ...registerCpamp(
      'post',
      '/v0/management/model-prices/sync',
      withAuth(async ({ request }) => {
        const body = await readJsonBody<{ models?: string[] }>(request);
        const ts = nowMs();
        const defaults = {
          ...createDefaultModelPrices(ts),
          ...SYNC_CATALOG_ADDITIONS,
        };
        const requestedModels =
          Array.isArray(body.models) && body.models.length > 0
            ? new Set(body.models.map((m) => m.trim()))
            : null;

        let imported = 0;
        let skipped = 0;
        const matched: Record<string, DemoModelPrice> = {};
        const preserved: string[] = [];
        const unmatched: string[] = [];

        for (const [modelName, catalogEntry] of Object.entries(defaults)) {
          if (requestedModels && !requestedModels.has(modelName)) continue;
          const existing = state.modelPrices[modelName];
          if (existing?.source === 'manual') {
            preserved.push(modelName);
            skipped += 1;
            continue;
          }
          const synced: DemoModelPrice = {
            ...catalogEntry,
            updatedAtMs: ts,
            syncedAtMs: ts,
          };
          state.modelPrices[modelName] = synced;
          matched[modelName] = synced;
          imported += 1;
        }

        if (requestedModels) {
          for (const reqModel of requestedModels) {
            if (!defaults[reqModel] && state.modelPrices[reqModel]?.source !== 'manual') {
              unmatched.push(reqModel);
            }
          }
        }

        return jsonOk({
          source: 'multi',
          sources: ['models.dev', 'litellm', 'openrouter'],
          imported,
          skipped,
          matched,
          candidates: [],
          unmatched,
          preserved,
          proxyUsed: false,
          sourceResults: [
            { source: 'models.dev', models: 10, skipped: 0 },
            { source: 'litellm', models: 3, skipped: 0 },
            { source: 'openrouter', models: 2, skipped: 0 },
          ],
          prices: cloneData(state.modelPrices),
        });
      })
    ),

    ...registerCpamp(
      'post',
      '/v0/management/model-prices/reset',
      withAuth(() => {
        state.modelPrices = createDefaultModelPrices(nowMs());
        return jsonOk({ prices: cloneData(state.modelPrices) });
      })
    ),

    // =========================================================================
    // 6. API Key Aliases & Legacy API Key Usage
    // =========================================================================
    ...registerCpamp(
      'get',
      '/v0/management/api-key-aliases',
      withAuth(() => jsonOk({ items: cloneData(state.apiKeyAliases) }))
    ),

    ...registerCpamp(
      'put',
      '/v0/management/api-key-aliases',
      withAuth(async ({ request }) => {
        const body = await readJsonBody<{
          items?: DemoApiKeyAlias[];
          activeApiKeyHashes?: string[];
          allowOrphanAliasCleanup?: boolean;
        }>(request);

        if (!Array.isArray(body.items)) {
          return jsonError(400, 'invalid_request', 'items array is required');
        }

        const ts = nowMs();
        const existingMap = getAliasMap();
        const activeHashes = new Set(
          (body.activeApiKeyHashes ?? []).map((h) => h.trim().toLowerCase()).filter(Boolean)
        );

        const nextMap = new Map<string, DemoApiKeyAlias>();
        if (!body.allowOrphanAliasCleanup) {
          for (const [k, v] of existingMap.entries()) {
            if (activeHashes.size === 0 || activeHashes.has(k) || v.apiKeyId) {
              nextMap.set(k, v);
            }
          }
        }

        for (const item of body.items) {
          const hash = String(item.apiKeyHash ?? '').trim().toLowerCase();
          if (!hash) continue;
          const prev = existingMap.get(hash);
          const aliasText = String(item.alias ?? '').trim();
          if (!aliasText && !prev?.apiKeyId) {
            nextMap.delete(hash);
            continue;
          }
          nextMap.set(hash, {
            apiKeyHash: hash,
            alias: aliasText || prev?.alias || '',
            updatedAtMs: ts,
            ...(item.apiKeyId ?? prev?.apiKeyId
              ? { apiKeyId: item.apiKeyId ?? prev?.apiKeyId }
              : {}),
            ...(item.maskedPreview ?? prev?.maskedPreview
              ? { maskedPreview: item.maskedPreview ?? prev?.maskedPreview }
              : {}),
            ...(item.origin ?? prev?.origin ? { origin: item.origin ?? prev?.origin } : {}),
            ...(item.lifecycle ?? prev?.lifecycle
              ? { lifecycle: item.lifecycle ?? prev?.lifecycle }
              : {}),
          });
        }

        state.apiKeyAliases = Array.from(nextMap.values());
        return jsonOk({ items: cloneData(state.apiKeyAliases) });
      })
    ),

    ...registerCpamp(
      'post',
      '/v0/management/api-key-aliases',
      withAuth(async ({ request }) => {
        const body = await readJsonBody<DemoApiKeyAlias | { items?: DemoApiKeyAlias[] }>(request);
        const incoming =
          'items' in body && Array.isArray(body.items)
            ? body.items
            : [body as DemoApiKeyAlias];

        const ts = nowMs();
        for (const entry of incoming) {
          const hash = String(entry.apiKeyHash ?? '').trim().toLowerCase();
          if (!hash) continue;
          const existing = state.apiKeyAliases.find(
            (item) => item.apiKeyHash.toLowerCase() === hash
          );
          if (existing) {
            existing.alias = String(entry.alias ?? '').trim() || existing.alias;
            existing.updatedAtMs = ts;
            if (entry.apiKeyId) existing.apiKeyId = entry.apiKeyId;
            if (entry.maskedPreview) existing.maskedPreview = entry.maskedPreview;
            if (entry.origin) existing.origin = entry.origin;
            if (entry.lifecycle) existing.lifecycle = entry.lifecycle;
          } else {
            state.apiKeyAliases.push({
              apiKeyHash: hash,
              alias: String(entry.alias ?? '').trim(),
              updatedAtMs: ts,
              ...(entry.apiKeyId ? { apiKeyId: entry.apiKeyId } : {}),
              ...(entry.maskedPreview ? { maskedPreview: entry.maskedPreview } : {}),
              ...(entry.origin ? { origin: entry.origin } : {}),
              ...(entry.lifecycle ? { lifecycle: entry.lifecycle } : {}),
            });
          }
        }
        return jsonOk({ items: cloneData(state.apiKeyAliases) });
      })
    ),

    ...registerCpamp(
      'delete',
      '/v0/management/api-key-aliases/:apiKeyHash',
      withAuth(({ params }) => {
        const hash = decodeURIComponent(
          typeof params.apiKeyHash === 'string' ? params.apiKeyHash : ''
        )
          .trim()
          .toLowerCase();
        state.apiKeyAliases = state.apiKeyAliases.filter(
          (item) => item.apiKeyHash.toLowerCase() !== hash
        );
        return jsonOk({ ok: true });
      })
    ),

    ...registerCpamp(
      'get',
      '/v0/management/api-key-usage',
      withAuth(() => jsonOk(buildApiKeyUsageMap()))
    ),
  ];
}
