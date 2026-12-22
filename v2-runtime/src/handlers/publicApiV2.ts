import { http, type RequestHandler } from 'msw';
import {
  apiV2Url,
  cloneData,
  jsonError,
  jsonOk,
  noContent,
  readJsonBody,
  requireDemoAuth,
  sha256HexSync,
} from '../shared/http';
import {
  createSeededRng,
  daysAgoIso,
  hoursAgoIso,
  minutesAgoIso,
  nowMs,
} from '../shared/time';
import {
  DEMO_CONTROL_BASE_PATH,
  DEMO_CPA_VERSION,
  type DemoApiKeySummary,
} from '../shared/types';

const DEMO_INFERENCE_BASE_PATH = '/v1';
const DEMO_INSTALLATION_ID = 'inst_demo_cpamp_v2_0001';
const DEMO_ADMISSION_ID = 'adm_demo_cpamp_v2_0001';
const DEMO_OPERATION_ID = 'op_demo_cpamp_v2_0001';
const DEMO_DATABASE_PATH = '/var/lib/cpamp/cpamp.db';
const DEMO_GATEWAY_IDENTITY = 'cpa-builtin-demo-01';
const DEMO_RUNTIME_ARTIFACT_ID =
  'sha256:8f4e2b91c0d3a76541e2f9b8c7d6e5a4031298ab76cd54ef3210fedcba987654';

const HEX32_RE = /^[a-f0-9]{32}$/;

type KeyOrigin = 'workspace' | 'installer' | 'adopted';
type KeyRuntimeState =
  | 'not_applied'
  | 'applying'
  | 'effective_observed'
  | 'effect_unknown'
  | 'revoked_observed';
type KeyLifecycle = 'active' | 'missing' | 'superseded';
type KeyOperationMode = 'add' | 'revoke' | 'replace' | 'rotate';

interface DemoKeyRecord {
  id: string;
  apiKeyHash: string;
  requestId: string;
  secret: string;
  maskedPreview: string;
  createdAtMs: number;
  lastRotatedAtMs?: number;
  revokedAtMs?: number;
  managerState: 'persisted';
  runtimeState: KeyRuntimeState;
  name: string;
  nameRevision: number;
  lifecycle: KeyLifecycle;
  origin: KeyOrigin;
  operationId?: string;
  effectCode?: string;
  seedWeight: number;
  seedTopModels: readonly { model: string; share: number }[];
}

interface PublicKeyProjection {
  id: string;
  requestId: string;
  maskedPreview: string;
  createdAtMs: number;
  lastRotatedAtMs?: number;
  revokedAtMs?: number;
  managerState: 'persisted';
  runtimeState: KeyRuntimeState;
  name: string;
  nameRevision: number;
  lifecycle?: KeyLifecycle;
  origin: KeyOrigin;
  operationId?: string;
  effectCode?: string;
}

interface KeyOperationStep {
  name: 'add' | 'revoke' | 'rotate';
  state: 'unattempted' | 'attempted' | 'observed';
  returned: boolean;
}

interface KeyOperation {
  id: string;
  targetId: string;
  keeperId: string;
  mode: KeyOperationMode;
  outcome: 'pending' | 'unknown' | 'committed' | 'aborted';
  revision: number;
  steps: KeyOperationStep[];
}

interface KeyOperationResult {
  operation: KeyOperation | null;
  runtimeState: 'effect_unknown' | 'effective_observed' | 'not_applied';
  expiresAtMs: number;
  nextStep: '' | 'add' | 'revoke' | 'rotate';
}

type GatewayFieldType =
  | 'int'
  | 'bool'
  | 'string'
  | 'image-mode'
  | 'string-list'
  | 'kv-map'
  | 'pattern-list';

type GatewayFieldKind =
  | 'number'
  | 'bool'
  | 'text'
  | 'duration'
  | 'url'
  | 'select'
  | 'string-list'
  | 'kv-map'
  | 'pattern-list';

type GatewayPresence = 'present' | 'missing' | 'null' | 'unknown';

interface GatewayFieldRecord {
  path: string;
  type: GatewayFieldType;
  kind: GatewayFieldKind;
  group: string;
  presence: GatewayPresence;
  value: unknown;
  editable: boolean;
  inherit?: boolean;
}

interface GatewayOperationRecord {
  requestId: string;
  group: string;
  target: 'group' | 'family';
  prefix?: string;
  state: 'unknown' | 'persisted' | 'failed';
  code?: string;
  http200?: boolean;
}

interface GatewayFamilyRecord {
  family: string;
  path: string;
  rules: unknown[];
  writable: boolean;
  readOnly: boolean;
  operation?: GatewayOperationRecord;
}

interface GatewayGroupDefinition {
  id: string;
  prefix: string;
  paths: string[];
}

interface PluginRuntimeOperation {
  requestId: string;
  state: 'unknown' | 'persisted' | 'failed';
  code?: string;
}

interface RuntimeOperationRecord {
  requestId: string;
  action: 'start' | 'stop' | 'restart';
  operationId: string;
  state: 'accepted' | 'running' | 'succeeded' | 'failed' | 'unknown';
  failureCode?: string;
  updatedAt: string;
}

type UpdateChannelPreference = 'stable' | 'rc' | 'beta' | 'auto';

interface PublicApiV2State {
  operationRevision: number;
  routingRevision: number;
  inferenceBasePath: string;
  sharedEntry: boolean;
  keys: DemoKeyRecord[];
  keyOpRevision: number;
  keyOperations: Map<string, KeyOperationResult>;
  latestKeyOperationId: string;
  nextKeySeq: number;
  gatewayGeneration: number;
  gatewayFields: GatewayFieldRecord[];
  gatewayGroupOps: Map<string, GatewayOperationRecord>;
  gatewayFamilies: GatewayFamilyRecord[];
  gatewayOperations: Map<string, GatewayOperationRecord>;
  sourceOperation?: GatewayOperationRecord;
  customYaml: string | null;
  pluginEnabled: boolean;
  pluginOperations: Map<string, PluginRuntimeOperation>;
  lastPluginOperation?: PluginRuntimeOperation;
  cpampStoreSourceEnabled: boolean;
  runtimeGatewayRunning: boolean;
  runtimeGatewayGeneration: number;
  runtimeOperations: Map<string, RuntimeOperationRecord>;
  updateChannel: UpdateChannelPreference;
}

const GATEWAY_GROUP_DEFS: readonly GatewayGroupDefinition[] = [
  {
    id: 'routing',
    prefix: 'routing',
    paths: [
      'routing.strategy',
      'routing.session-affinity',
      'routing.session-affinity-ttl',
      'routing.session-affinity-subagents',
      'routing.session-affinity-rebind-on',
      'routing.force-model-prefix',
    ],
  },
  {
    id: 'quota',
    prefix: 'quota-exceeded',
    paths: ['quota-exceeded.switch-project', 'quota-exceeded.switch-preview-model'],
  },
  {
    id: 'retry',
    prefix: 'routing.retry',
    paths: [
      'routing.retry.request-retry',
      'routing.retry.max-retry-credentials',
      'routing.retry.max-retry-interval',
    ],
  },
  {
    id: 'cooldown',
    prefix: 'routing.cooldown',
    paths: [
      'routing.cooldown.disable-cooling',
      'routing.cooldown.save-cooldown-status',
      'routing.cooldown.transient-error-cooldown-seconds',
    ],
  },
  {
    id: 'oauth',
    prefix: 'oauth',
    paths: ['oauth.auth-auto-refresh-workers'],
  },
  {
    id: 'request',
    prefix: 'requests',
    paths: [
      'requests.proxy-url',
      'requests.tls-handshake-timeout-seconds',
      'requests.passthrough-headers',
      'requests.nonstream-keepalive-interval',
    ],
  },
  {
    id: 'streaming',
    prefix: 'requests.streaming',
    paths: [
      'requests.streaming.keepalive-seconds',
      'requests.streaming.bootstrap-retries',
      'requests.streaming.send-keepalive-before-ft',
    ],
  },
  {
    id: 'server',
    prefix: 'server',
    paths: [
      'server.max-request-body-bytes',
      'server.shutdown-timeout',
      'server.commercial-mode',
    ],
  },
  {
    id: 'compression',
    prefix: 'server.response-compression',
    paths: [
      'server.response-compression.enabled',
      'server.response-compression.min-bytes',
    ],
  },
  {
    id: 'aistudio',
    prefix: 'oauth.providers.aistudio',
    paths: ['oauth.providers.aistudio.ws-auth'],
  },
  {
    id: 'media',
    prefix: 'multimedia',
    paths: [
      'multimedia.disable-image-generation',
      'multimedia.gpt-image-2-base-model',
      'multimedia.video-result-auth-cache-ttl',
    ],
  },
  {
    id: 'live_relay',
    prefix: 'oauth.providers.codex.live-media-relay',
    paths: [
      'oauth.providers.codex.live-media-relay.enabled',
      'oauth.providers.codex.live-media-relay.max-sessions',
      'oauth.providers.codex.live-media-relay.disable-private-remote-ips',
      'oauth.providers.codex.live-media-relay.public-ip',
      'oauth.providers.codex.live-media-relay.udp-port-min',
      'oauth.providers.codex.live-media-relay.udp-port-max',
    ],
  },
  {
    id: 'client',
    prefix: 'client.codex',
    paths: [
      'client.codex.enable-apply-patch',
      'client.codex.optimize-multi-agent-v2',
      'client.codex.web-search-result-cache.enabled',
      'client.codex.web-search-result-cache.ttl',
      'client.codex.web-search-result-cache.limit',
    ],
  },
  {
    id: 'client_claude',
    prefix: 'client.claude',
    paths: ['client.claude.show-codex-commentary'],
  },
  {
    id: 'codex',
    prefix: 'upstream.codex',
    paths: [
      'upstream.codex.response-steering',
      'upstream.codex.disable-codex-cloaking',
      'upstream.codex.stream-bootstrap-buffering',
      'upstream.codex.stream-bootstrap-timeout',
      'upstream.codex.orphan-delegation-compatibility',
      'upstream.codex.model-level-cooling',
      'upstream.codex.upstream-request-compression',
      'upstream.codex.upstream-request-compression-min-bytes',
      'upstream.codex.websocket-compression',
    ],
  },
  {
    id: 'codex_oauth',
    prefix: 'oauth.providers.codex',
    paths: [
      'oauth.providers.codex.signin-with-chatgpt-identifier',
      'oauth.providers.codex.header-defaults.user-agent',
      'oauth.providers.codex.header-defaults.beta-features',
    ],
  },
  {
    id: 'claude',
    prefix: 'upstream.claude',
    paths: [
      'upstream.claude.model-level-cooling',
      'upstream.claude.disable-claude-cloak-mode',
      'upstream.claude.disable-cloaking-model-list',
      'upstream.claude.tool-search',
      'upstream.claude.server-side-fallback',
      'upstream.claude.session-date-pin-days',
    ],
  },
  {
    id: 'headers',
    prefix: 'upstream.claude.header-defaults',
    paths: [
      'upstream.claude.header-defaults.user-agent',
      'upstream.claude.header-defaults.package-version',
      'upstream.claude.header-defaults.runtime-version',
      'upstream.claude.header-defaults.os',
      'upstream.claude.header-defaults.arch',
      'upstream.claude.header-defaults.timeout',
      'upstream.claude.header-defaults.timezone',
      'upstream.claude.header-defaults.stabilize-device-profile',
      'upstream.claude.header-defaults.inject-diagnostics',
      'upstream.claude.header-defaults.client-request-id',
      'upstream.claude.header-defaults.native-entrypoints',
      'upstream.claude.header-defaults.anthropic-beta-strip',
      'upstream.claude.header-defaults.anthropic-beta-append',
    ],
  },
  {
    id: 'antigravity',
    prefix: 'oauth.providers.antigravity',
    paths: [
      'oauth.providers.antigravity.antigravity-credits',
      'oauth.providers.antigravity.signature-cache-enabled',
      'oauth.providers.antigravity.signature-bypass-strict',
      'oauth.providers.antigravity.tos-pause-window',
      'oauth.providers.antigravity.connection-pool.enabled',
      'oauth.providers.antigravity.connection-pool.idle-conn-timeout',
      'oauth.providers.antigravity.connection-pool.max-idle-conns-per-host',
      'oauth.providers.antigravity.sensitive-words',
      'oauth.providers.antigravity.sensitive-words-replace',
      'oauth.providers.antigravity.sensitive-patterns-replace',
    ],
  },
  {
    id: 'devin',
    prefix: 'oauth.providers.devin',
    paths: [
      'oauth.providers.devin.sensitive-words',
      'oauth.providers.devin.sensitive-words-replace',
      'oauth.providers.devin.sensitive-patterns-replace',
    ],
  },
  {
    id: 'xai',
    prefix: 'upstream.xai',
    paths: ['upstream.xai.inject-x-search'],
  },
];

function seedGatewayFields(): GatewayFieldRecord[] {
  const f = (
    group: string,
    path: string,
    type: GatewayFieldType,
    kind: GatewayFieldKind,
    value: unknown,
    presence: GatewayPresence = 'present',
    inherit?: boolean
  ): GatewayFieldRecord => ({
    path,
    type,
    kind,
    group,
    presence,
    value: presence === 'present' ? value : null,
    editable: true,
    ...(typeof inherit === 'boolean' ? { inherit } : {}),
  });

  return [
    // routing
    f('routing', 'routing.strategy', 'string', 'select', 'weighted-round-robin'),
    f('routing', 'routing.session-affinity', 'bool', 'bool', true),
    f('routing', 'routing.session-affinity-ttl', 'string', 'duration', '30m'),
    f('routing', 'routing.session-affinity-subagents', 'bool', 'bool', true),
    f('routing', 'routing.session-affinity-rebind-on', 'string', 'select', 'quota'),
    f('routing', 'routing.force-model-prefix', 'bool', 'bool', false),

    // quota
    f('quota', 'quota-exceeded.switch-project', 'bool', 'bool', true),
    f('quota', 'quota-exceeded.switch-preview-model', 'bool', 'bool', true),

    // retry
    f('retry', 'routing.retry.request-retry', 'int', 'number', 3),
    f('retry', 'routing.retry.max-retry-credentials', 'int', 'number', 4),
    f('retry', 'routing.retry.max-retry-interval', 'int', 'number', 30),

    // cooldown
    f('cooldown', 'routing.cooldown.disable-cooling', 'bool', 'bool', false),
    f('cooldown', 'routing.cooldown.save-cooldown-status', 'bool', 'bool', true),
    f('cooldown', 'routing.cooldown.transient-error-cooldown-seconds', 'int', 'number', 15),

    // oauth
    f('oauth', 'oauth.auth-auto-refresh-workers', 'int', 'number', 4),

    // request
    f('request', 'requests.proxy-url', 'string', 'url', null, 'missing'),
    f('request', 'requests.tls-handshake-timeout-seconds', 'int', 'number', 15),
    f('request', 'requests.passthrough-headers', 'bool', 'bool', false),
    f('request', 'requests.nonstream-keepalive-interval', 'int', 'number', 20),

    // streaming
    f('streaming', 'requests.streaming.keepalive-seconds', 'int', 'number', 15),
    f('streaming', 'requests.streaming.bootstrap-retries', 'int', 'number', 2),
    f('streaming', 'requests.streaming.send-keepalive-before-ft', 'bool', 'bool', true),

    // server
    f('server', 'server.max-request-body-bytes', 'int', 'number', 67108864),
    f('server', 'server.shutdown-timeout', 'int', 'number', 30),
    f('server', 'server.commercial-mode', 'bool', 'bool', false),

    // compression
    f('compression', 'server.response-compression.enabled', 'bool', 'bool', true),
    f('compression', 'server.response-compression.min-bytes', 'int', 'number', 1024),

    // aistudio
    f('aistudio', 'oauth.providers.aistudio.ws-auth', 'bool', 'bool', false),

    // media
    f('media', 'multimedia.disable-image-generation', 'image-mode', 'select', 'false'),
    f('media', 'multimedia.gpt-image-2-base-model', 'string', 'text', 'gpt-5'),
    f('media', 'multimedia.video-result-auth-cache-ttl', 'string', 'duration', '15m'),

    // live_relay
    f('live_relay', 'oauth.providers.codex.live-media-relay.enabled', 'bool', 'bool', false),
    f('live_relay', 'oauth.providers.codex.live-media-relay.max-sessions', 'int', 'number', 16),
    f(
      'live_relay',
      'oauth.providers.codex.live-media-relay.disable-private-remote-ips',
      'bool',
      'bool',
      true
    ),
    f('live_relay', 'oauth.providers.codex.live-media-relay.public-ip', 'string', 'text', null, 'missing'),
    f('live_relay', 'oauth.providers.codex.live-media-relay.udp-port-min', 'int', 'number', 40000),
    f('live_relay', 'oauth.providers.codex.live-media-relay.udp-port-max', 'int', 'number', 40100),

    // client
    f('client', 'client.codex.enable-apply-patch', 'bool', 'bool', true),
    f('client', 'client.codex.optimize-multi-agent-v2', 'bool', 'bool', true),
    f('client', 'client.codex.web-search-result-cache.enabled', 'bool', 'bool', true),
    f('client', 'client.codex.web-search-result-cache.ttl', 'string', 'duration', '10m'),
    f('client', 'client.codex.web-search-result-cache.limit', 'int', 'number', 256),

    // client_claude
    f('client_claude', 'client.claude.show-codex-commentary', 'bool', 'bool', false),

    // codex
    f('codex', 'upstream.codex.response-steering', 'bool', 'bool', false),
    f('codex', 'upstream.codex.disable-codex-cloaking', 'bool', 'bool', false),
    f('codex', 'upstream.codex.stream-bootstrap-buffering', 'bool', 'bool', true),
    f('codex', 'upstream.codex.stream-bootstrap-timeout', 'string', 'duration', '15s'),
    f('codex', 'upstream.codex.orphan-delegation-compatibility', 'bool', 'bool', true),
    f('codex', 'upstream.codex.model-level-cooling', 'bool', 'bool', true),
    f('codex', 'upstream.codex.upstream-request-compression', 'bool', 'bool', true),
    f('codex', 'upstream.codex.upstream-request-compression-min-bytes', 'int', 'number', 4096),
    f('codex', 'upstream.codex.websocket-compression', 'bool', 'bool', true),

    // codex_oauth
    f(
      'codex_oauth',
      'oauth.providers.codex.signin-with-chatgpt-identifier',
      'string',
      'text',
      null,
      'missing'
    ),
    f(
      'codex_oauth',
      'oauth.providers.codex.header-defaults.user-agent',
      'string',
      'text',
      'codex_cli_rs/0.38.0'
    ),
    f(
      'codex_oauth',
      'oauth.providers.codex.header-defaults.beta-features',
      'string',
      'text',
      null,
      'missing'
    ),

    // claude
    f('claude', 'upstream.claude.model-level-cooling', 'bool', 'bool', true),
    f('claude', 'upstream.claude.disable-claude-cloak-mode', 'bool', 'bool', false),
    f('claude', 'upstream.claude.disable-cloaking-model-list', 'bool', 'bool', false),
    f('claude', 'upstream.claude.tool-search', 'bool', 'bool', true),
    f('claude', 'upstream.claude.server-side-fallback', 'bool', 'bool', true),
    f('claude', 'upstream.claude.session-date-pin-days', 'int', 'number', 7),

    // headers
    f(
      'headers',
      'upstream.claude.header-defaults.user-agent',
      'string',
      'text',
      'claude-cli/2.1.0 (external, cli)'
    ),
    f('headers', 'upstream.claude.header-defaults.package-version', 'string', 'text', '2.1.0'),
    f('headers', 'upstream.claude.header-defaults.runtime-version', 'string', 'text', 'v22.14.0'),
    f('headers', 'upstream.claude.header-defaults.os', 'string', 'text', 'Linux'),
    f('headers', 'upstream.claude.header-defaults.arch', 'string', 'text', 'x64'),
    f('headers', 'upstream.claude.header-defaults.timeout', 'string', 'duration', '600s'),
    f('headers', 'upstream.claude.header-defaults.timezone', 'string', 'text', 'UTC'),
    f('headers', 'upstream.claude.header-defaults.stabilize-device-profile', 'bool', 'bool', true),
    f('headers', 'upstream.claude.header-defaults.inject-diagnostics', 'bool', 'bool', false),
    f('headers', 'upstream.claude.header-defaults.client-request-id', 'string', 'select', 'on'),
    f('headers', 'upstream.claude.header-defaults.native-entrypoints', 'string-list', 'string-list', [
      'claude-code',
    ]),
    f(
      'headers',
      'upstream.claude.header-defaults.anthropic-beta-strip',
      'string-list',
      'string-list',
      []
    ),
    f(
      'headers',
      'upstream.claude.header-defaults.anthropic-beta-append',
      'string-list',
      'string-list',
      ['interleaved-thinking-2025-05-14']
    ),

    // antigravity
    f('antigravity', 'oauth.providers.antigravity.antigravity-credits', 'bool', 'bool', true),
    f('antigravity', 'oauth.providers.antigravity.signature-cache-enabled', 'bool', 'bool', true),
    f('antigravity', 'oauth.providers.antigravity.signature-bypass-strict', 'bool', 'bool', false),
    f('antigravity', 'oauth.providers.antigravity.tos-pause-window', 'string', 'duration', '2h'),
    f('antigravity', 'oauth.providers.antigravity.connection-pool.enabled', 'bool', 'bool', true),
    f(
      'antigravity',
      'oauth.providers.antigravity.connection-pool.idle-conn-timeout',
      'string',
      'duration',
      '90s'
    ),
    f(
      'antigravity',
      'oauth.providers.antigravity.connection-pool.max-idle-conns-per-host',
      'int',
      'number',
      16
    ),
    f('antigravity', 'oauth.providers.antigravity.sensitive-words', 'string-list', 'string-list', []),
    f('antigravity', 'oauth.providers.antigravity.sensitive-words-replace', 'kv-map', 'kv-map', {}),
    f(
      'antigravity',
      'oauth.providers.antigravity.sensitive-patterns-replace',
      'pattern-list',
      'pattern-list',
      []
    ),

    // devin
    f('devin', 'oauth.providers.devin.sensitive-words', 'string-list', 'string-list', []),
    f('devin', 'oauth.providers.devin.sensitive-words-replace', 'kv-map', 'kv-map', {}),
    f('devin', 'oauth.providers.devin.sensitive-patterns-replace', 'pattern-list', 'pattern-list', []),

    // xai
    f('xai', 'upstream.xai.inject-x-search', 'bool', 'bool', true),
  ];
}

function seedGatewayFamilies(): GatewayFamilyRecord[] {
  return [
    {
      family: 'default',
      path: 'requests.payload.default',
      rules: [
        {
          models: [{ name: 'gpt-5*', protocol: 'responses' }],
          params: { 'reasoning.effort': 'medium' },
        },
      ],
      writable: true,
      readOnly: false,
    },
    {
      family: 'default-raw',
      path: 'requests.payload.default-raw',
      rules: [],
      writable: true,
      readOnly: false,
    },
    {
      family: 'override',
      path: 'requests.payload.override',
      rules: [],
      writable: true,
      readOnly: false,
    },
    {
      family: 'override-raw',
      path: 'requests.payload.override-raw',
      rules: [],
      writable: true,
      readOnly: false,
    },
    {
      family: 'replace',
      path: 'requests.payload.replace',
      rules: [],
      writable: true,
      readOnly: false,
    },
    {
      family: 'filter',
      path: 'requests.payload.filter',
      rules: [
        {
          models: [{ name: 'claude-sonnet-4*', protocol: 'claude' }],
          params: ['metadata.debug_session_tag'],
        },
      ],
      writable: true,
      readOnly: false,
    },
  ];
}

function seedApiKeys(baseMs: number): DemoKeyRecord[] {
  const dayMs = 86_400_000;
  return [
    {
      id: '1111111111111111111111111111a101',
      apiKeyHash: 'a101000000000000000000000000000000000000000000000000000000007f3a',
      requestId: 'a1011111111111111111111111111101',
      secret: `cpamp_sk_${'1'.repeat(60)}7f3a`,
      maskedPreview: 'cpamp_sk_…7f3a',
      createdAtMs: baseMs - 28 * dayMs,
      managerState: 'persisted',
      runtimeState: 'effective_observed',
      name: 'Production Gateway',
      nameRevision: 1,
      lifecycle: 'active',
      origin: 'workspace',
      seedWeight: 42,
      seedTopModels: [
        { model: 'claude-sonnet-4-5', share: 0.48 },
        { model: 'gpt-5', share: 0.34 },
        { model: 'gemini-2.5-pro', share: 0.18 },
      ],
    },
    {
      id: '2222222222222222222222222222b202',
      apiKeyHash: 'b202000000000000000000000000000000000000000000000000000000009c4b',
      requestId: 'b2022222222222222222222222222202',
      secret: `cpamp_sk_${'2'.repeat(60)}9c4b`,
      maskedPreview: 'cpamp_sk_…9c4b',
      createdAtMs: baseMs - 21 * dayMs,
      managerState: 'persisted',
      runtimeState: 'effective_observed',
      name: 'CI Eval Runner',
      nameRevision: 1,
      lifecycle: 'active',
      origin: 'workspace',
      seedWeight: 22,
      seedTopModels: [
        { model: 'gpt-5-codex', share: 0.56 },
        { model: 'claude-haiku-4-5', share: 0.28 },
        { model: 'qwen3-coder-plus', share: 0.16 },
      ],
    },
    {
      id: '3333333333333333333333333333c303',
      apiKeyHash: 'c303000000000000000000000000000000000000000000000000000000004d8e',
      requestId: 'c3033333333333333333333333333303',
      secret: `cpamp_sk_${'3'.repeat(60)}4d8e`,
      maskedPreview: 'cpamp_sk_…4d8e',
      createdAtMs: baseMs - 16 * dayMs,
      managerState: 'persisted',
      runtimeState: 'effective_observed',
      name: 'Engineering Workspace',
      nameRevision: 1,
      lifecycle: 'active',
      origin: 'workspace',
      seedWeight: 24,
      seedTopModels: [
        { model: 'claude-opus-4-6', share: 0.52 },
        { model: 'claude-sonnet-4-5', share: 0.38 },
        { model: 'gpt-5', share: 0.1 },
      ],
    },
    {
      id: '4444444444444444444444444444d404',
      apiKeyHash: 'd404000000000000000000000000000000000000000000000000000000002b6c',
      requestId: 'd4044444444444444444444444444404',
      secret: `sk-${'4'.repeat(60)}2b6c`,
      maskedPreview: 'sk-…2b6c',
      createdAtMs: baseMs - 30 * dayMs,
      managerState: 'persisted',
      runtimeState: 'effective_observed',
      name: 'Staging Bot',
      nameRevision: 2,
      lifecycle: 'active',
      origin: 'installer',
      seedWeight: 9,
      seedTopModels: [
        { model: 'gemini-2.5-flash', share: 0.62 },
        { model: 'kimi-k2-turbo', share: 0.38 },
      ],
    },
    {
      id: '5555555555555555555555555555e505',
      apiKeyHash: 'e50500000000000000000000000000000000000000000000000000000000a9e5',
      requestId: 'e5055555555555555555555555555505',
      secret: 'cpa_legacy_adopted_demo_token_0005_a9e5',
      maskedPreview: '…a9e5',
      createdAtMs: baseMs - 45 * dayMs,
      revokedAtMs: baseMs - 9 * dayMs,
      managerState: 'persisted',
      runtimeState: 'revoked_observed',
      name: 'Legacy Integration',
      nameRevision: 2,
      lifecycle: 'superseded',
      origin: 'adopted',
      seedWeight: 3,
      seedTopModels: [{ model: 'gpt-4.1-mini', share: 1 }],
    },
  ];
}

function createInitialState(): PublicApiV2State {
  const baseMs = nowMs();
  return {
    operationRevision: 4,
    routingRevision: 1,
    inferenceBasePath: DEMO_INFERENCE_BASE_PATH,
    sharedEntry: false,
    keys: seedApiKeys(baseMs),
    keyOpRevision: 5,
    keyOperations: new Map(),
    latestKeyOperationId: '',
    nextKeySeq: 6,
    gatewayGeneration: 7,
    gatewayFields: seedGatewayFields(),
    gatewayGroupOps: new Map(),
    gatewayFamilies: seedGatewayFamilies(),
    gatewayOperations: new Map(),
    customYaml: null,
    pluginEnabled: true,
    pluginOperations: new Map(),
    cpampStoreSourceEnabled: true,
    runtimeGatewayRunning: true,
    runtimeGatewayGeneration: 1,
    runtimeOperations: new Map(),
    updateChannel: 'rc',
  };
}

let state: PublicApiV2State = createInitialState();

export function resetPublicApiV2State(): void {
  state = createInitialState();
}

function isRetiredKey(key: DemoKeyRecord): boolean {
  return key.lifecycle === 'superseded' || key.runtimeState === 'revoked_observed';
}

function computeKeyTotalsForWindow(
  key: DemoKeyRecord,
  fromMs: number,
  toMs: number
): {
  calls: number;
  success: number;
  failure: number;
  inputTokens: number;
  outputTokens: number;
  cachedTokens: number;
  reasoningTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
  lastUsedAtMs: number | null;
} {
  if (key.seedWeight <= 0) {
    return {
      calls: 0,
      success: 0,
      failure: 0,
      inputTokens: 0,
      outputTokens: 0,
      cachedTokens: 0,
      reasoningTokens: 0,
      totalTokens: 0,
      estimatedCostUsd: 0,
      lastUsedAtMs: null,
    };
  }

  const dayMs = 86_400_000;
  const effectiveTo = key.revokedAtMs ? Math.min(toMs, key.revokedAtMs) : toMs;
  const effectiveFrom = Math.max(fromMs, key.createdAtMs);
  if (effectiveTo <= effectiveFrom) {
    return {
      calls: 0,
      success: 0,
      failure: 0,
      inputTokens: 0,
      outputTokens: 0,
      cachedTokens: 0,
      reasoningTokens: 0,
      totalTokens: 0,
      estimatedCostUsd: 0,
      lastUsedAtMs: key.revokedAtMs ? key.revokedAtMs - 180_000 : null,
    };
  }

  const spanDays = Math.max(0.15, (effectiveTo - effectiveFrom) / dayMs);
  const dailyCalls = key.seedWeight * 14;
  const calls = Math.max(1, Math.round(dailyCalls * spanDays));
  const failure = Math.min(calls, Math.floor(calls * 0.018));
  const success = calls - failure;
  const inputTokens = calls * 1840;
  const outputTokens = calls * 620;
  const cachedTokens = Math.round(inputTokens * 0.42);
  const reasoningTokens = Math.round(outputTokens * 0.24);
  const totalTokens = inputTokens + outputTokens + reasoningTokens;
  const estimatedCostUsd = Number(((totalTokens / 1_000_000) * 4.85).toFixed(4));
  const lastUsedAtMs = key.revokedAtMs
    ? key.revokedAtMs - 240_000
    : Math.max(effectiveFrom + 1_000, toMs - (1 + (key.seedWeight % 9)) * 60_000);

  return {
    calls,
    success,
    failure,
    inputTokens,
    outputTokens,
    cachedTokens,
    reasoningTokens,
    totalTokens,
    estimatedCostUsd,
    lastUsedAtMs,
  };
}

export function getPublicApiV2Summary(): {
  activeApiKeys: number;
  revokedApiKeys: number;
  keys: DemoApiKeySummary[];
} {
  const now = nowMs();
  const thirtyDaysAgo = now - 30 * 86_400_000;
  let activeApiKeys = 0;
  let revokedApiKeys = 0;

  const keys: DemoApiKeySummary[] = state.keys.map((k) => {
    const retired = isRetiredKey(k);
    if (retired) {
      revokedApiKeys += 1;
    } else {
      activeApiKeys += 1;
    }
    const totals = computeKeyTotalsForWindow(k, thirtyDaysAgo, now);
    return {
      id: k.id,
      name: k.name || (k.origin === 'installer' ? 'Installer Key' : 'Client Key'),
      prefix: k.maskedPreview.startsWith('cpamp_sk_')
        ? 'cpamp_sk_'
        : k.maskedPreview.startsWith('sk-')
          ? 'sk-'
          : '',
      masked: k.maskedPreview,
      status: retired ? 'revoked' : 'active',
      createdAt: new Date(k.createdAtMs).toISOString(),
      totalRequests: totals.calls,
      totalTokens: totals.totalTokens,
      totalCostUsd: totals.estimatedCostUsd,
    };
  });

  return { activeApiKeys, revokedApiKeys, keys };
}

function toPublicKey(record: DemoKeyRecord): PublicKeyProjection {
  return {
    id: record.id,
    requestId: record.requestId,
    maskedPreview: record.maskedPreview,
    createdAtMs: record.createdAtMs,
    ...(record.lastRotatedAtMs !== undefined ? { lastRotatedAtMs: record.lastRotatedAtMs } : {}),
    ...(record.revokedAtMs !== undefined ? { revokedAtMs: record.revokedAtMs } : {}),
    managerState: 'persisted',
    runtimeState: record.runtimeState,
    name: record.name,
    nameRevision: record.nameRevision,
    lifecycle: record.lifecycle,
    origin: record.origin,
    ...(record.operationId ? { operationId: record.operationId } : {}),
    ...(record.effectCode ? { effectCode: record.effectCode } : {}),
  };
}

function validKeyName(value: string): boolean {
  for (const ch of value) {
    const code = ch.codePointAt(0) ?? 0;
    if ((code >= 0x00 && code <= 0x1f) || code === 0x7f) return false;
  }
  return [...value].length <= 120;
}

function normalizeHex32Id(candidate: unknown, fallbackSeed: string): string {
  if (typeof candidate === 'string' && HEX32_RE.test(candidate)) {
    return candidate;
  }
  return sha256HexSync(fallbackSeed).slice(0, 32);
}

function parseUsageWindowQuery(url: URL, fallbackSpanMs = 86_400_000): { fromMs: number; toMs: number } {
  const now = nowMs();
  const rawFrom = Number(url.searchParams.get('from_ms') ?? '');
  const rawTo = Number(url.searchParams.get('to_ms') ?? '');
  if (
    Number.isSafeInteger(rawFrom) &&
    Number.isSafeInteger(rawTo) &&
    rawFrom > 0 &&
    rawTo > rawFrom
  ) {
    return { fromMs: rawFrom, toMs: rawTo };
  }
  const toMs = now;
  const fromMs = Math.max(1, toMs - fallbackSpanMs);
  return { fromMs, toMs };
}

function buildRecentSlots(
  seedNum: number,
  totalSuccess: number,
  totalFailure: number,
  fromMs: number,
  toMs: number
): { startMs: number; endMs: number; success: number; failure: number }[] {
  const slotCount = 24;
  const stepMs = Math.max(1_000, Math.floor((toMs - fromMs) / slotCount));
  const rng = createSeededRng(seedNum);
  const weights: number[] = [];
  let weightSum = 0;
  for (let i = 0; i < slotCount; i += 1) {
    const w = totalSuccess + totalFailure > 0 ? 0.35 + rng() : 0;
    weights.push(w);
    weightSum += w;
  }

  let remSuccess = totalSuccess;
  let remFailure = totalFailure;
  const slots: { startMs: number; endMs: number; success: number; failure: number }[] = [];

  for (let i = 0; i < slotCount; i += 1) {
    const startMs = fromMs + i * stepMs;
    const endMs = i === slotCount - 1 ? toMs : startMs + stepMs;
    if (weightSum <= 0) {
      slots.push({ startMs, endMs, success: 0, failure: 0 });
      continue;
    }
    const success =
      i === slotCount - 1
        ? remSuccess
        : Math.min(remSuccess, Math.round((totalSuccess * weights[i]) / weightSum));
    const failure =
      i === slotCount - 1
        ? remFailure
        : Math.min(remFailure, rng() < 0.2 && remFailure > 0 ? 1 : 0);
    remSuccess -= success;
    remFailure -= failure;
    slots.push({ startMs, endMs, success, failure });
  }
  return slots;
}

function buildKeyTopModels(
  key: DemoKeyRecord,
  calls: number,
  totalTokens: number,
  estimatedCostUsd: number
): { model: string; calls: number; totalTokens: number; estimatedCostUsd: number }[] {
  if (calls <= 0 || key.seedTopModels.length === 0) return [];
  let remCalls = calls;
  let remTokens = totalTokens;
  return key.seedTopModels.map((entry, idx) => {
    const isLast = idx === key.seedTopModels.length - 1;
    const mCalls = isLast ? remCalls : Math.max(0, Math.round(calls * entry.share));
    const mTokens = isLast ? remTokens : Math.max(0, Math.round(totalTokens * entry.share));
    remCalls = Math.max(0, remCalls - mCalls);
    remTokens = Math.max(0, remTokens - mTokens);
    return {
      model: entry.model,
      calls: mCalls,
      totalTokens: mTokens,
      estimatedCostUsd: Number((estimatedCostUsd * entry.share).toFixed(4)),
    };
  });
}

function buildFreshOperationPayload() {
  return {
    version: 1,
    identity: {
      admissionId: DEMO_ADMISSION_ID,
      installationId: DEMO_INSTALLATION_ID,
      generation: '1',
      databasePath: DEMO_DATABASE_PATH,
      operationId: DEMO_OPERATION_ID,
    },
    revision: state.operationRevision,
    adminInitialized: true,
    productComplete: true,
    gatewayPending: false,
    routing: {
      operationId: DEMO_OPERATION_ID,
      revision: state.routingRevision,
      target: DEMO_CONTROL_BASE_PATH,
      inferenceTarget: state.inferenceBasePath,
      sharedEntry: state.sharedEntry,
      inferenceCommitted: true,
      missingInferenceCompletionRequired: false,
      suggestedControlBasePath: DEMO_CONTROL_BASE_PATH,
      suggestedInferenceBasePath: DEMO_INFERENCE_BASE_PATH,
      stage: 'committed',
      committed: true,
    },
    strategy: {
      strategy: 'manage_builtin',
      targetIdentity: DEMO_GATEWAY_IDENTITY,
      targetArtifactId: DEMO_RUNTIME_ARTIFACT_ID,
      stage: 'committed',
      pluginsEnabled: state.pluginEnabled,
    },
  };
}

function computeGroupBaseline(groupId: string): string {
  const fields = state.gatewayFields
    .filter((f) => f.group === groupId)
    .map((f) => ({ path: f.path, presence: f.presence, value: f.value }));
  return sha256HexSync(`group:${state.gatewayGeneration}:${groupId}:${JSON.stringify(fields)}`);
}

function computeFamilyBaseline(family: GatewayFamilyRecord): string {
  return sha256HexSync(
    `family:${state.gatewayGeneration}:${family.family}:${JSON.stringify(family.rules)}`
  );
}

function computePluginBaseline(): string {
  return sha256HexSync(`plugins:${state.gatewayGeneration}:${String(state.pluginEnabled)}`);
}

function formatYamlScalar(value: unknown): string {
  if (typeof value === 'boolean' || typeof value === 'number') {
    return String(value);
  }
  const str = String(value ?? '');
  if (
    str === '' ||
    /[:#{}[\],&*?|<>=!%@`"'\\\s]/.test(str) ||
    str === 'true' ||
    str === 'false' ||
    str === 'null' ||
    /^-?\d+(\.\d+)?$/.test(str)
  ) {
    return JSON.stringify(str);
  }
  return str;
}

function renderYamlNode(node: unknown, indent: number): string[] {
  const pad = '  '.repeat(indent);
  if (Array.isArray(node)) {
    if (node.length === 0) return [`${pad}[]`];
    const lines: string[] = [];
    for (const item of node) {
      if (item !== null && typeof item === 'object' && !Array.isArray(item)) {
        lines.push(`${pad}- ${JSON.stringify(item)}`);
      } else {
        lines.push(`${pad}- ${formatYamlScalar(item)}`);
      }
    }
    return lines;
  }
  if (node !== null && typeof node === 'object') {
    const entries = Object.entries(node as Record<string, unknown>);
    if (entries.length === 0) return [`${pad}{}`];
    const lines: string[] = [];
    for (const [key, val] of entries) {
      if (Array.isArray(val)) {
        if (val.length === 0) {
          lines.push(`${pad}${key}: []`);
        } else {
          lines.push(`${pad}${key}:`);
          lines.push(...renderYamlNode(val, indent + 1));
        }
      } else if (val !== null && typeof val === 'object') {
        const subEntries = Object.entries(val as Record<string, unknown>);
        if (subEntries.length === 0) {
          lines.push(`${pad}${key}: {}`);
        } else {
          lines.push(`${pad}${key}:`);
          lines.push(...renderYamlNode(val, indent + 1));
        }
      } else {
        lines.push(`${pad}${key}: ${formatYamlScalar(val)}`);
      }
    }
    return lines;
  }
  return [`${pad}${formatYamlScalar(node)}`];
}

function synthesizeGatewayYaml(): string {
  if (state.customYaml !== null) {
    return state.customYaml;
  }
  const tree: Record<string, unknown> = {};
  const setNested = (dottedPath: string, val: unknown) => {
    const parts = dottedPath.split('.');
    let cursor: Record<string, unknown> = tree;
    for (let i = 0; i < parts.length - 1; i += 1) {
      const part = parts[i];
      const existing = cursor[part];
      if (!existing || typeof existing !== 'object' || Array.isArray(existing)) {
        const nextObj: Record<string, unknown> = {};
        cursor[part] = nextObj;
        cursor = nextObj;
      } else {
        cursor = existing as Record<string, unknown>;
      }
    }
    cursor[parts[parts.length - 1]] = cloneData(val);
  };

  for (const field of state.gatewayFields) {
    if (field.presence !== 'present') continue;
    setNested(field.path, field.value);
  }
  for (const family of state.gatewayFamilies) {
    if (family.rules.length > 0) {
      setNested(family.path, family.rules);
    }
  }
  setNested('plugins.enabled', state.pluginEnabled);

  const header = [
    '# Managed by CPAMP v2 (Demo Synthetic Authority)',
    `# CPA Engine v${DEMO_CPA_VERSION} · Generation ${state.gatewayGeneration}`,
    '',
  ];
  return [...header, ...renderYamlNode(tree, 0), ''].join('\n');
}

const MANAGED_GATEWAY_CAPABILITY = {
  mode: 'managed' as const,
  readable: true,
  writable: true,
  rulesWritable: true,
};

function buildGatewayViewPayload() {
  const capability = { ...MANAGED_GATEWAY_CAPABILITY };
  const groups = GATEWAY_GROUP_DEFS.map((def) => {
    const op = state.gatewayGroupOps.get(def.id);
    return {
      id: def.id,
      prefix: def.prefix,
      paths: [...def.paths],
      baseline: computeGroupBaseline(def.id),
      writable: true,
      persisted: 'persisted',
      effective: 'unknown',
      ...(op ? { operation: cloneData(op) } : {}),
    };
  });

  const fields = state.gatewayFields.map((field) => ({
    path: field.path,
    type: field.type,
    kind: field.kind,
    group: field.group,
    presence: field.presence,
    value: cloneData(field.value),
    editable: field.editable,
    ...(typeof field.inherit === 'boolean' ? { inherit: field.inherit } : {}),
  }));

  const families = state.gatewayFamilies.map((fam) => ({
    family: fam.family,
    path: fam.path,
    rules: cloneData(fam.rules),
    baseline: computeFamilyBaseline(fam),
    writable: fam.writable,
    readOnly: fam.readOnly,
    ...(fam.operation ? { operation: cloneData(fam.operation) } : {}),
  }));

  return {
    capability,
    generation: String(state.gatewayGeneration),
    groups,
    fields,
    families,
    groupsInvalid: false,
  };
}

function buildGatewaySourceViewPayload() {
  const yaml = synthesizeGatewayYaml();
  return {
    capability: { ...MANAGED_GATEWAY_CAPABILITY },
    sourceWritable: true,
    generation: String(state.gatewayGeneration),
    baseline: sha256HexSync(`source:${state.gatewayGeneration}:${yaml}`),
    yaml,
    groupsInvalid: false,
    ...(state.sourceOperation ? { operation: cloneData(state.sourceOperation) } : {}),
  };
}

function buildPluginRuntimeViewPayload() {
  return {
    capability: {
      mode: 'managed',
      readable: true,
      writable: true,
    },
    generation: String(state.gatewayGeneration),
    groups: [
      {
        id: 'plugins',
        baseline: computePluginBaseline(),
        writable: true,
        persisted: 'persisted',
        effective: 'unknown',
        ...(state.lastPluginOperation ? { operation: cloneData(state.lastPluginOperation) } : {}),
      },
    ],
    fields: [
      {
        path: 'plugins.enabled',
        presence: 'present',
        value: state.pluginEnabled,
      },
    ],
  };
}

export function createPublicApiV2Handlers(): RequestHandler[] {
  const handleGatewayGroupSave = async (request: Request, groupId: string) => {
    const authErr = requireDemoAuth(request);
    if (authErr) return authErr;

    const groupDef = GATEWAY_GROUP_DEFS.find((g) => g.id === groupId);
    if (!groupDef) {
      return jsonError(404, 'invalid_config_request', `Unknown gateway config group: ${groupId}`);
    }

    const body = await readJsonBody<{
      requestId?: string;
      expected?: { generation?: string; baseline?: string };
      edits?: { path?: string; action?: 'set' | 'default'; value?: unknown }[];
    }>(request);

    if (body.expected?.generation && body.expected.generation !== String(state.gatewayGeneration)) {
      return jsonError(409, 'generation_mismatch', 'Gateway configuration generation changed');
    }
    const currentBaseline = computeGroupBaseline(groupId);
    if (body.expected?.baseline && body.expected.baseline !== currentBaseline) {
      return jsonError(409, 'source_or_operation_conflict', 'Gateway group baseline changed');
    }

    const edits = Array.isArray(body.edits) ? body.edits : [];
    for (const edit of edits) {
      if (!edit || typeof edit.path !== 'string') continue;
      if (
        edit.path === 'requests.proxy-url' &&
        edit.action === 'set' &&
        typeof edit.value === 'string' &&
        /^https?:\/\/[^/]*@/i.test(edit.value.trim())
      ) {
        return jsonError(
          422,
          'proxy_url_credentials',
          'Inline proxy credentials are not permitted',
          { field: 'requests.proxy-url' }
        );
      }
      const targetField = state.gatewayFields.find(
        (f) => f.path === edit.path && f.group === groupId
      );
      if (!targetField) continue;
      if (edit.action === 'default') {
        targetField.presence = 'missing';
        targetField.value = null;
      } else {
        targetField.presence = 'present';
        targetField.value = cloneData(edit.value ?? null);
      }
    }

    state.customYaml = null;
    state.gatewayGeneration += 1;

    const requestId = normalizeHex32Id(body.requestId, `gw-group:${groupId}:${state.gatewayGeneration}`);
    const op: GatewayOperationRecord = {
      requestId,
      group: groupId,
      target: 'group',
      prefix: groupDef.prefix,
      state: 'persisted',
      http200: true,
    };
    state.gatewayGroupOps.set(groupId, op);
    state.gatewayOperations.set(requestId, op);

    return jsonOk({
      operation: op,
      effective: 'unknown' as const,
    });
  };

  const handleGatewayFamilySave = async (request: Request, familyName: string) => {
    const authErr = requireDemoAuth(request);
    if (authErr) return authErr;

    const fam = state.gatewayFamilies.find((entry) => entry.family === familyName);
    if (!fam) {
      return jsonError(404, 'invalid_config_request', `Unknown payload rule family: ${familyName}`);
    }

    const body = await readJsonBody<{
      requestId?: string;
      expected?: { generation?: string; baseline?: string };
      rules?: unknown[];
    }>(request);

    if (body.expected?.generation && body.expected.generation !== String(state.gatewayGeneration)) {
      return jsonError(409, 'generation_mismatch', 'Gateway configuration generation changed');
    }
    const currentBaseline = computeFamilyBaseline(fam);
    if (body.expected?.baseline && body.expected.baseline !== currentBaseline) {
      return jsonError(409, 'source_or_operation_conflict', 'Gateway rule family baseline changed');
    }

    fam.rules = Array.isArray(body.rules) ? cloneData(body.rules) : [];
    state.customYaml = null;
    state.gatewayGeneration += 1;

    const requestId = normalizeHex32Id(
      body.requestId,
      `gw-family:${familyName}:${state.gatewayGeneration}`
    );
    const op: GatewayOperationRecord = {
      requestId,
      group: 'rules',
      target: 'family',
      prefix: fam.path,
      state: 'persisted',
      http200: true,
    };
    fam.operation = op;
    state.gatewayOperations.set(requestId, op);

    return jsonOk({
      operation: op,
      effective: 'unknown' as const,
    });
  };

  const handleGatewaySourceSave = async (request: Request) => {
    const authErr = requireDemoAuth(request);
    if (authErr) return authErr;

    const body = await readJsonBody<{
      requestId?: string;
      expected?: { generation?: string; baseline?: string };
      yaml?: string;
    }>(request);

    const nextYaml = typeof body.yaml === 'string' ? body.yaml : '';
    if (!nextYaml.trim()) {
      return jsonError(422, 'invalid_source_yaml', 'Configuration YAML cannot be empty');
    }

    const currentSource = buildGatewaySourceViewPayload();
    if (body.expected?.generation && body.expected.generation !== currentSource.generation) {
      return jsonError(409, 'generation_mismatch', 'Gateway configuration generation changed');
    }
    if (body.expected?.baseline && body.expected.baseline !== currentSource.baseline) {
      return jsonError(409, 'source_or_operation_conflict', 'Gateway YAML baseline changed');
    }

    state.customYaml = nextYaml;
    state.gatewayGeneration += 1;

    const requestId = normalizeHex32Id(body.requestId, `gw-source:${state.gatewayGeneration}`);
    const op: GatewayOperationRecord = {
      requestId,
      group: 'source',
      target: 'group',
      state: 'persisted',
      http200: true,
    };
    state.sourceOperation = op;
    state.gatewayOperations.set(requestId, op);

    return jsonOk({
      operation: op,
      effective: 'unknown' as const,
    });
  };

  const handlePluginRuntimeMutation = async (request: Request) => {
    const authErr = requireDemoAuth(request);
    if (authErr) return authErr;

    const body = await readJsonBody<{
      requestId?: string;
      enabled?: boolean;
      expected?: { generation?: string; baseline?: string };
      edits?: { path?: string; action?: string; value?: unknown }[];
    }>(request);

    if (body.expected?.generation && body.expected.generation !== String(state.gatewayGeneration)) {
      return jsonError(409, 'generation_mismatch', 'Plugin runtime generation changed');
    }
    if (body.expected?.baseline && body.expected.baseline !== computePluginBaseline()) {
      return jsonError(409, 'source_or_operation_conflict', 'Plugin runtime baseline changed');
    }

    let nextEnabled = state.pluginEnabled;
    if (typeof body.enabled === 'boolean') {
      nextEnabled = body.enabled;
    } else if (Array.isArray(body.edits)) {
      const targetEdit = body.edits.find((e) => e?.path === 'plugins.enabled');
      if (targetEdit) {
        nextEnabled = targetEdit.action === 'default' ? false : Boolean(targetEdit.value);
      }
    }

    state.pluginEnabled = nextEnabled;
    state.customYaml = null;
    state.gatewayGeneration += 1;

    const requestId = normalizeHex32Id(body.requestId, `plugin-switch:${state.gatewayGeneration}`);
    const op: PluginRuntimeOperation = {
      requestId,
      state: 'persisted',
    };
    state.lastPluginOperation = op;
    state.pluginOperations.set(requestId, op);

    return jsonOk({
      operation: op,
      effective: 'unknown' as const,
    });
  };

  const handleUpdateChannelMutation = async (request: Request) => {
    const authErr = requireDemoAuth(request);
    if (authErr) return authErr;

    const body = await readJsonBody<{
      channel_preference?: string;
      channel?: string;
    }>(request);

    const raw = (body.channel_preference ?? body.channel ?? '').trim();
    if (raw !== 'stable' && raw !== 'rc' && raw !== 'beta' && raw !== 'auto') {
      return jsonError(400, 'invalid_channel', 'Unsupported update channel preference');
    }

    state.updateChannel = raw;
    return jsonOk({
      channel_preference: state.updateChannel,
      channel: state.updateChannel,
      updated_at: minutesAgoIso(0),
    });
  };

  return [
    // 1. Unauthenticated canonical probe
    http.get(apiV2Url('/probe'), () => noContent()),
    http.head(apiV2Url('/probe'), () => noContent()),

    // 2. Canonical Fresh operation snapshot
    http.get(apiV2Url('/operation'), ({ request }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;
      return jsonOk(buildFreshOperationPayload());
    }),

    // 3. Access prefix completion check
    http.get(apiV2Url('/installation/access/completion'), ({ request }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;
      return jsonOk({
        required: false,
        mode: 'new_managed',
        controlBasePath: DEMO_CONTROL_BASE_PATH,
        inferenceBasePath: state.inferenceBasePath,
        sharedEntry: state.sharedEntry,
        inferenceCommitted: true,
        suggestedInferenceBasePath: DEMO_INFERENCE_BASE_PATH,
      });
    }),

    http.post(apiV2Url('/installation/access/completion'), async ({ request }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;
      const body = await readJsonBody<{ inferenceBasePath?: string; sharedEntry?: boolean }>(
        request
      );
      if (typeof body.inferenceBasePath === 'string' && body.inferenceBasePath.startsWith('/')) {
        state.inferenceBasePath = body.inferenceBasePath;
      }
      if (typeof body.sharedEntry === 'boolean') {
        state.sharedEntry = body.sharedEntry;
      }
      state.operationRevision += 1;
      state.routingRevision += 1;
      return jsonOk({
        required: false,
        mode: 'new_managed',
        controlBasePath: DEMO_CONTROL_BASE_PATH,
        inferenceBasePath: state.inferenceBasePath,
        sharedEntry: state.sharedEntry,
        inferenceCommitted: true,
        suggestedInferenceBasePath: DEMO_INFERENCE_BASE_PATH,
      });
    }),

    // 4. Canonical Client API Keys family (static sub-routes before `:id`)
    http.get(apiV2Url('/api-keys/access-info'), ({ request }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;
      const inf = state.inferenceBasePath;
      const ready = state.runtimeGatewayRunning;
      return jsonOk({
        mode: 'new_managed',
        managementBasePath: DEMO_CONTROL_BASE_PATH,
        inferenceBasePath: inf,
        protocols: [
          {
            id: 'openai',
            label: 'OpenAI Chat Completions',
            basePath: inf,
            examplePath: `${inf}/chat/completions`,
          },
          {
            id: 'responses',
            label: 'OpenAI Responses',
            basePath: inf,
            examplePath: `${inf}/responses`,
          },
          {
            id: 'anthropic',
            label: 'Anthropic Messages',
            basePath: inf,
            examplePath: `${inf}/messages`,
          },
          {
            id: 'gemini',
            label: 'Google Gemini',
            basePath: `${inf}/v1beta`,
            examplePath: `${inf}/v1beta/models`,
          },
        ],
        ready,
        ...(ready ? {} : { code: 'gateway_not_ready' }),
      });
    }),

    http.get(apiV2Url('/api-keys/usage-summary'), ({ request }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;

      const url = new URL(request.url);
      const { fromMs, toMs } = parseUsageWindowQuery(url, 86_400_000);
      const items = state.keys.map((key, idx) => {
        const totals = computeKeyTotalsForWindow(key, fromMs, toMs);
        const topModels = buildKeyTopModels(
          key,
          totals.calls,
          totals.totalTokens,
          totals.estimatedCostUsd
        );
        const recentSlots = buildRecentSlots(
          0x51a0 + idx * 97 + Math.floor((toMs - fromMs) / 3_600_000),
          totals.success,
          totals.failure,
          fromMs,
          toMs
        );
        return {
          keyId: key.id,
          calls: totals.calls,
          success: totals.success,
          failure: totals.failure,
          inputTokens: totals.inputTokens,
          outputTokens: totals.outputTokens,
          cachedTokens: totals.cachedTokens,
          totalTokens: totals.totalTokens,
          estimatedCostUsd: totals.estimatedCostUsd,
          ...(topModels.length > 0 ? { topModels } : {}),
          modelCount: topModels.length,
          recentSlots,
          lastUsedAtMs: totals.lastUsedAtMs,
          coverage: { state: 'complete' as const, reason: 'observed' },
        };
      });

      return jsonOk({
        fromMs,
        toMs,
        coverage: { state: 'complete' as const, reason: 'observed' },
        items,
      });
    }),

    http.get(apiV2Url('/api-keys/operations/latest'), ({ request }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;

      if (state.latestKeyOperationId) {
        const latest = state.keyOperations.get(state.latestKeyOperationId);
        if (latest) return jsonOk(cloneData(latest));
      }
      return jsonOk({
        operation: null,
        runtimeState: 'effective_observed',
        expiresAtMs: nowMs() + 300_000,
        nextStep: '',
      } satisfies KeyOperationResult);
    }),

    http.get(apiV2Url('/api-keys/operations/:opId'), ({ request, params }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;

      const opId = String(params.opId ?? '');
      const found =
        opId === 'latest' && state.latestKeyOperationId
          ? state.keyOperations.get(state.latestKeyOperationId)
          : state.keyOperations.get(opId);
      if (found) {
        return jsonOk(cloneData(found));
      }
      return jsonOk({
        operation: null,
        runtimeState: 'effective_observed',
        expiresAtMs: nowMs() + 300_000,
        nextStep: '',
      } satisfies KeyOperationResult);
    }),

    http.post(apiV2Url('/api-keys/operations/:opId/continue'), ({ request, params }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;

      const opId = String(params.opId ?? '');
      const existing = state.keyOperations.get(opId);
      if (!existing || !existing.operation) {
        return jsonError(404, 'key_operation_not_found', 'Key operation not found');
      }

      existing.operation.outcome = 'committed';
      existing.operation.revision = ++state.keyOpRevision;
      existing.operation.steps = existing.operation.steps.map((s) => ({
        ...s,
        state: 'observed',
        returned: true,
      }));
      existing.runtimeState = 'effective_observed';
      existing.nextStep = '';
      existing.expiresAtMs = nowMs() + 300_000;

      return jsonOk(cloneData(existing));
    }),

    http.get(apiV2Url('/api-keys/requests/:requestId'), ({ request, params }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;

      const reqId = String(params.requestId ?? '');
      const found = state.keys.find((k) => k.requestId === reqId);
      if (!found) {
        return jsonError(404, 'key_operation_not_found', 'Key request not found');
      }
      return jsonOk(toPublicKey(found));
    }),

    http.get(apiV2Url('/api-keys/:id/revocation/revoke'), ({ request, params }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;

      const id = String(params.id ?? '');
      const target = state.keys.find((k) => k.id === id);
      if (!target || isRetiredKey(target)) {
        return jsonOk({ ready: false, reason: 'key_operation_not_found' });
      }
      const effectiveActive = state.keys.filter(
        (k) => !isRetiredKey(k) && k.runtimeState === 'effective_observed'
      );
      if (target.runtimeState === 'effective_observed' && effectiveActive.length <= 1) {
        return jsonOk({ ready: false, reason: 'last_effective_key' });
      }
      return jsonOk({ ready: true, reason: '' });
    }),

    http.get(apiV2Url('/api-keys/:id/revocation/:keeperId/:mode'), ({ request, params }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;

      const id = String(params.id ?? '');
      const keeperId = String(params.keeperId ?? '');
      const mode = String(params.mode ?? '');
      const target = state.keys.find((k) => k.id === id);
      const keeper = state.keys.find((k) => k.id === keeperId);
      if (
        !target ||
        isRetiredKey(target) ||
        !keeper ||
        isRetiredKey(keeper) ||
        id === keeperId ||
        (mode !== 'revoke' && mode !== 'replace')
      ) {
        return jsonOk({ ready: false, reason: 'key_operation_invalid' });
      }
      return jsonOk({ ready: true, reason: '' });
    }),

    http.post(apiV2Url('/api-keys/:id/revocation'), async ({ request, params }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;

      const id = String(params.id ?? '');
      const target = state.keys.find((k) => k.id === id);
      if (!target) {
        return jsonError(404, 'key_operation_not_found', 'Target API key not found');
      }

      const body = await readJsonBody<{
        requestId?: string;
        keeperId?: string;
        mode?: KeyOperationMode;
      }>(request);

      const mode: KeyOperationMode =
        body.mode === 'replace' || body.mode === 'add' ? body.mode : 'revoke';
      const keeperId = typeof body.keeperId === 'string' ? body.keeperId : '';
      const opId = normalizeHex32Id(body.requestId, `key-op:${id}:${mode}:${nowMs()}`);

      if (mode === 'add') {
        target.lifecycle = 'active';
        target.runtimeState = 'effective_observed';
        target.revokedAtMs = undefined;
        target.operationId = undefined;
        target.effectCode = undefined;

        const result: KeyOperationResult = {
          operation: {
            id: opId,
            targetId: target.id,
            keeperId: '',
            mode: 'add',
            outcome: 'committed',
            revision: ++state.keyOpRevision,
            steps: [{ name: 'add', state: 'observed', returned: true }],
          },
          runtimeState: 'effective_observed',
          expiresAtMs: nowMs() + 300_000,
          nextStep: '',
        };
        state.keyOperations.set(opId, result);
        state.latestKeyOperationId = opId;
        return jsonOk(result);
      }

      if (mode === 'replace') {
        const keeper = state.keys.find((k) => k.id === keeperId && !isRetiredKey(k));
        if (!keeper || !HEX32_RE.test(keeperId) || keeperId === target.id) {
          return jsonError(400, 'key_operation_invalid', 'Invalid replacement keeper key');
        }
        keeper.lifecycle = 'active';
        keeper.runtimeState = 'effective_observed';
        keeper.operationId = undefined;

        target.lifecycle = 'superseded';
        target.runtimeState = 'revoked_observed';
        target.revokedAtMs = nowMs();
        target.operationId = undefined;

        const result: KeyOperationResult = {
          operation: {
            id: opId,
            targetId: target.id,
            keeperId,
            mode: 'replace',
            outcome: 'committed',
            revision: ++state.keyOpRevision,
            steps: [
              { name: 'add', state: 'observed', returned: true },
              { name: 'revoke', state: 'observed', returned: true },
            ],
          },
          runtimeState: 'effective_observed',
          expiresAtMs: nowMs() + 300_000,
          nextStep: '',
        };
        state.keyOperations.set(opId, result);
        state.latestKeyOperationId = opId;
        return jsonOk(result);
      }

      const effectiveActive = state.keys.filter(
        (k) => !isRetiredKey(k) && k.runtimeState === 'effective_observed'
      );
      if (target.runtimeState === 'effective_observed' && effectiveActive.length <= 1) {
        return jsonError(409, 'last_effective_key', 'Cannot revoke the last effective API key');
      }

      if (keeperId && (!HEX32_RE.test(keeperId) || keeperId === target.id)) {
        return jsonError(400, 'key_operation_invalid', 'Invalid keeper key identifier');
      }

      target.lifecycle = 'superseded';
      target.runtimeState = 'revoked_observed';
      target.revokedAtMs = nowMs();
      target.operationId = undefined;

      const result: KeyOperationResult = {
        operation: {
          id: opId,
          targetId: target.id,
          keeperId,
          mode: 'revoke',
          outcome: 'committed',
          revision: ++state.keyOpRevision,
          steps: [{ name: 'revoke', state: 'observed', returned: true }],
        },
        runtimeState: 'effective_observed',
        expiresAtMs: nowMs() + 300_000,
        nextStep: '',
      };
      state.keyOperations.set(opId, result);
      state.latestKeyOperationId = opId;
      return jsonOk(result);
    }),

    http.post(apiV2Url('/api-keys/:id/regenerate'), async ({ request, params }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;

      const id = String(params.id ?? '');
      const target = state.keys.find((k) => k.id === id);
      if (!target) {
        return jsonError(404, 'key_operation_not_found', 'API key not found');
      }
      if (isRetiredKey(target)) {
        return jsonError(409, 'key_operation_conflict', 'Cannot regenerate a revoked API key');
      }

      const body = await readJsonBody<{ requestId?: string }>(request);
      const opId = normalizeHex32Id(body.requestId, `key-rotate:${id}:${nowMs()}`);
      const rotatedSecret = `cpamp_sk_${sha256HexSync(`cpamp-demo-secret:${id}:${opId}:${nowMs()}`)}`;

      target.secret = rotatedSecret;
      target.lastRotatedAtMs = nowMs();
      target.maskedPreview = `cpamp_sk_…${rotatedSecret.slice(-4)}`;
      target.runtimeState = 'effective_observed';
      target.operationId = undefined;
      target.effectCode = undefined;

      const opResult: KeyOperationResult = {
        operation: {
          id: opId,
          targetId: target.id,
          keeperId: '',
          mode: 'rotate',
          outcome: 'committed',
          revision: ++state.keyOpRevision,
          steps: [{ name: 'rotate', state: 'observed', returned: true }],
        },
        runtimeState: 'effective_observed',
        expiresAtMs: nowMs() + 300_000,
        nextStep: '',
      };
      state.keyOperations.set(opId, opResult);
      state.latestKeyOperationId = opId;

      return jsonOk({
        key: toPublicKey(target),
        createdSecret: rotatedSecret,
      });
    }),

    http.post(apiV2Url('/api-keys/:id/secret'), ({ request, params }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;

      const id = String(params.id ?? '');
      const target = state.keys.find((k) => k.id === id);
      if (!target) {
        return jsonError(404, 'key_operation_not_found', 'API key not found');
      }
      if (isRetiredKey(target)) {
        return jsonError(409, 'key_operation_conflict', 'Revoked API key secret is unavailable');
      }
      return jsonOk({ secret: target.secret });
    }),

    http.get(apiV2Url('/api-keys/:id/usage'), ({ request, params }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;

      const id = String(params.id ?? '');
      const target = state.keys.find((k) => k.id === id);
      if (!target) {
        return jsonError(404, 'key_operation_not_found', 'API key not found');
      }

      const url = new URL(request.url);
      const { fromMs, toMs } = parseUsageWindowQuery(url, 86_400_000);
      const spanMs = toMs - fromMs;
      const bucketMs =
        spanMs <= 2 * 86_400_000
          ? 3_600_000
          : spanMs <= 10 * 86_400_000
            ? 6 * 3_600_000
            : 86_400_000;
      const bucketCount = Math.max(1, Math.min(60, Math.round(spanMs / bucketMs)));

      const totals = computeKeyTotalsForWindow(target, fromMs, toMs);
      const topModels = buildKeyTopModels(
        target,
        totals.calls,
        totals.totalTokens,
        totals.estimatedCostUsd
      );

      const rng = createSeededRng(parseInt(target.id.slice(-4), 16) + bucketCount * 31);
      const weights: number[] = [];
      let sumW = 0;
      for (let i = 0; i < bucketCount; i += 1) {
        const w = totals.calls > 0 ? 0.3 + rng() : 0;
        weights.push(w);
        sumW += w;
      }

      let remCalls = totals.calls;
      let remFail = totals.failure;
      let remTokens = totals.totalTokens;
      const series: { bucketMs: number; calls: number; failure: number; totalTokens: number }[] =
        [];

      for (let i = 0; i < bucketCount; i += 1) {
        const pointBucketMs = fromMs + i * bucketMs;
        if (sumW <= 0) {
          series.push({ bucketMs: pointBucketMs, calls: 0, failure: 0, totalTokens: 0 });
          continue;
        }
        const isLast = i === bucketCount - 1;
        const pCalls = isLast
          ? remCalls
          : Math.min(remCalls, Math.round((totals.calls * weights[i]) / sumW));
        const pFail = isLast
          ? remFail
          : Math.min(pCalls, Math.min(remFail, rng() < 0.18 && remFail > 0 ? 1 : 0));
        const pTokens = isLast
          ? remTokens
          : Math.min(remTokens, Math.round((totals.totalTokens * weights[i]) / sumW));
        remCalls -= pCalls;
        remFail -= pFail;
        remTokens -= pTokens;
        series.push({
          bucketMs: pointBucketMs,
          calls: pCalls,
          failure: pFail,
          totalTokens: pTokens,
        });
      }

      const collectingSinceMs = Math.max(1, nowMs() - 45 * 86_400_000);
      return jsonOk({
        keyId: target.id,
        fromMs,
        toMs,
        bucketMs,
        coverage: {
          state: 'complete' as const,
          reason: 'observed',
          collectingSinceMs,
          lastProcessedEventId: 12840,
          targetEventId: 12840,
        },
        totals,
        ...(topModels.length > 0 ? { topModels } : {}),
        modelCount: topModels.length,
        series,
      });
    }),

    http.get(apiV2Url('/api-keys/:id'), ({ request, params }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;

      const id = String(params.id ?? '');
      const found = state.keys.find((k) => k.id === id);
      if (!found) {
        return jsonError(404, 'key_operation_not_found', 'API key not found');
      }
      return jsonOk(toPublicKey(found));
    }),

    http.put(apiV2Url('/api-keys/:id'), async ({ request, params }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;

      const id = String(params.id ?? '');
      const target = state.keys.find((k) => k.id === id);
      if (!target) {
        return jsonError(404, 'key_operation_not_found', 'API key not found');
      }

      const body = await readJsonBody<{ name?: unknown; nameRevision?: unknown }>(request);
      if (typeof body.name !== 'string') {
        return jsonError(400, 'key_operation_invalid', 'Key name is required');
      }
      const trimmed = body.name.trim();
      if (!validKeyName(trimmed)) {
        return jsonError(400, 'key_operation_invalid', 'Invalid key name');
      }
      if (
        body.nameRevision !== undefined &&
        body.nameRevision !== target.nameRevision
      ) {
        return jsonError(409, 'key_operation_conflict', 'Key name revision changed');
      }

      target.name = trimmed;
      target.nameRevision += 1;
      return jsonOk(toPublicKey(target));
    }),

    http.get(apiV2Url('/api-keys'), ({ request }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;

      return jsonOk({
        keys: state.keys.map(toPublicKey),
        gatewayPending: false,
        revocationAvailable: true,
        presenceUnverified: false,
      });
    }),

    http.post(apiV2Url('/api-keys'), async ({ request }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;

      const body = await readJsonBody<{ requestId?: string; name?: string }>(request);
      const rawName = typeof body.name === 'string' ? body.name.trim() : '';
      if (!validKeyName(rawName)) {
        return jsonError(400, 'key_operation_invalid', 'Invalid key name');
      }

      const requestId = normalizeHex32Id(
        body.requestId,
        `key-create:${state.nextKeySeq}:${nowMs()}`
      );
      const existing = state.keys.find((k) => k.requestId === requestId);
      if (existing) {
        const opResult: KeyOperationResult = {
          operation: {
            id: requestId,
            targetId: existing.id,
            keeperId: '',
            mode: 'add',
            outcome: 'committed',
            revision: state.keyOpRevision,
            steps: [{ name: 'add', state: 'observed', returned: true }],
          },
          runtimeState: 'effective_observed',
          expiresAtMs: nowMs() + 300_000,
          nextStep: '',
        };
        return jsonOk({
          key: toPublicKey(existing),
          operation: opResult.operation,
        });
      }

      const seq = state.nextKeySeq++;
      const id = sha256HexSync(`demo-key-id:${seq}:${requestId}`).slice(0, 32);
      const createdSecret = `cpamp_sk_${sha256HexSync(`cpamp-demo-secret:${id}:${requestId}:${nowMs()}`)}`;
      const maskedPreview = `cpamp_sk_…${createdSecret.slice(-4)}`;
      const apiKeyHash = sha256HexSync(createdSecret);
      const created: DemoKeyRecord = {
        id,
        apiKeyHash,
        requestId,
        secret: createdSecret,
        maskedPreview,
        createdAtMs: nowMs(),
        managerState: 'persisted',
        runtimeState: 'effective_observed',
        name: rawName,
        nameRevision: 1,
        lifecycle: 'active',
        origin: 'workspace',
        seedWeight: 0,
        seedTopModels: [],
      };
      state.keys.unshift(created);

      const opResult: KeyOperationResult = {
        operation: {
          id: requestId,
          targetId: created.id,
          keeperId: '',
          mode: 'add',
          outcome: 'committed',
          revision: ++state.keyOpRevision,
          steps: [{ name: 'add', state: 'observed', returned: true }],
        },
        runtimeState: 'effective_observed',
        expiresAtMs: nowMs() + 300_000,
        nextStep: '',
      };
      state.keyOperations.set(requestId, opResult);
      state.latestKeyOperationId = requestId;

      return jsonOk(
        {
          key: toPublicKey(created),
          createdSecret,
          operation: opResult.operation,
        },
        201
      );
    }),

    // 5. Gateway Configuration family
    http.get(apiV2Url('/gateway/config/logs-capability'), ({ request }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;
      return jsonOk({ capability: { ...MANAGED_GATEWAY_CAPABILITY } });
    }),

    http.get(apiV2Url('/gateway/config/source'), ({ request }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;
      return jsonOk(buildGatewaySourceViewPayload());
    }),

    http.post(apiV2Url('/gateway/config/source'), ({ request }) =>
      handleGatewaySourceSave(request)
    ),
    http.put(apiV2Url('/gateway/config/source'), ({ request }) =>
      handleGatewaySourceSave(request)
    ),

    http.post(apiV2Url('/gateway/config/operations/:requestId/reconcile'), ({ request, params }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;
      const reqId = String(params.requestId ?? '');
      const existing = state.gatewayOperations.get(reqId);
      const op: GatewayOperationRecord = existing
        ? { ...existing, state: 'persisted', http200: true }
        : {
            requestId: normalizeHex32Id(reqId, `reconcile:${reqId}`),
            group: 'routing',
            target: 'group',
            state: 'persisted',
            http200: true,
          };
      state.gatewayOperations.set(op.requestId, op);
      return jsonOk({ operation: op, effective: 'unknown' as const });
    }),

    http.get(apiV2Url('/gateway/config/operations/:requestId'), ({ request, params }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;
      const reqId = String(params.requestId ?? '');
      const existing = state.gatewayOperations.get(reqId);
      if (!existing) {
        return jsonError(404, 'operation_not_found', 'Gateway operation not found');
      }
      return jsonOk({ operation: cloneData(existing), effective: 'unknown' as const });
    }),

    http.post(apiV2Url('/gateway/config/groups/:groupId'), ({ request, params }) =>
      handleGatewayGroupSave(request, String(params.groupId ?? ''))
    ),
    http.put(apiV2Url('/gateway/config/groups/:groupId'), ({ request, params }) =>
      handleGatewayGroupSave(request, String(params.groupId ?? ''))
    ),

    http.post(apiV2Url('/gateway/config/rules/:family'), ({ request, params }) =>
      handleGatewayFamilySave(request, String(params.family ?? ''))
    ),
    http.put(apiV2Url('/gateway/config/rules/:family'), ({ request, params }) =>
      handleGatewayFamilySave(request, String(params.family ?? ''))
    ),
    http.post(apiV2Url('/gateway/config/families/:family'), ({ request, params }) =>
      handleGatewayFamilySave(request, String(params.family ?? ''))
    ),
    http.put(apiV2Url('/gateway/config/families/:family'), ({ request, params }) =>
      handleGatewayFamilySave(request, String(params.family ?? ''))
    ),

    http.get(apiV2Url('/gateway/config'), ({ request }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;
      return jsonOk(buildGatewayViewPayload());
    }),

    // 6. Plugin Runtime Switch family
    http.post(
      apiV2Url('/plugins/runtime/operations/:requestId/reconcile'),
      ({ request, params }) => {
        const authErr = requireDemoAuth(request);
        if (authErr) return authErr;
        const reqId = String(params.requestId ?? '');
        const existing = state.pluginOperations.get(reqId);
        const op: PluginRuntimeOperation = existing
          ? { ...existing, state: 'persisted' }
          : { requestId: normalizeHex32Id(reqId, `plugin-rec:${reqId}`), state: 'persisted' };
        state.pluginOperations.set(op.requestId, op);
        state.lastPluginOperation = op;
        return jsonOk({ operation: op, effective: 'unknown' as const });
      }
    ),

    http.get(apiV2Url('/plugins/runtime/operations/:requestId'), ({ request, params }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;
      const reqId = String(params.requestId ?? '');
      const existing = state.pluginOperations.get(reqId);
      if (!existing) {
        return jsonError(404, 'operation_not_found', 'Plugin runtime operation not found');
      }
      return jsonOk({ operation: cloneData(existing), effective: 'unknown' as const });
    }),

    http.post(apiV2Url('/plugins/runtime/groups/:groupId'), ({ request }) =>
      handlePluginRuntimeMutation(request)
    ),
    http.put(apiV2Url('/plugins/runtime/groups/:groupId'), ({ request }) =>
      handlePluginRuntimeMutation(request)
    ),

    http.get(apiV2Url('/plugins/runtime'), ({ request }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;
      return jsonOk(buildPluginRuntimeViewPayload());
    }),

    http.post(apiV2Url('/plugins/runtime'), ({ request }) => handlePluginRuntimeMutation(request)),
    http.put(apiV2Url('/plugins/runtime'), ({ request }) => handlePluginRuntimeMutation(request)),

    http.get(apiV2Url('/plugins/store-source'), ({ request }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;
      return jsonOk({
        mode: 'managed',
        managed: true,
        editable: true,
        preference: true,
        configured: state.cpampStoreSourceEnabled,
        source_url: 'https://raw.githubusercontent.com/cpamp-hq/plugins-store/main/registry.json',
        source_name: 'CPAMP Plugins Store',
        reason: '',
      });
    }),

    http.put(apiV2Url('/plugins/store-source'), async ({ request }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;
      const body = await readJsonBody<{ enabled?: unknown }>(request);
      if (typeof body.enabled !== 'boolean') {
        return jsonError(422, 'invalid_enabled', 'enabled must be a boolean');
      }
      state.cpampStoreSourceEnabled = body.enabled;
      return jsonOk({
        mode: 'managed',
        managed: true,
        editable: true,
        preference: true,
        configured: state.cpampStoreSourceEnabled,
        source_url: 'https://raw.githubusercontent.com/cpamp-hq/plugins-store/main/registry.json',
        source_name: 'CPAMP Plugins Store',
        reason: '',
      });
    }),

    // 7. Embedded Runtime Supervisor family
    http.get(apiV2Url('/runtime/status'), ({ request }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;

      const running = state.runtimeGatewayRunning;
      const gatewaySnapshot = {
        identity: DEMO_GATEWAY_IDENTITY,
        generation: state.runtimeGatewayGeneration,
        protocolVersion: 'v8',
        state: running ? 'healthy' : 'offline',
        ready: running,
        version: DEMO_CPA_VERSION,
        writeBlocked: !running,
        artifactId: DEMO_RUNTIME_ARTIFACT_ID,
        capabilities: [
          'config.v8',
          'api_keys.v8',
          'payload_rules.v8',
          'plugins.v1',
          'usage.resp_queue',
        ],
        recovery: {
          state: running ? 'armed' : 'disarmed',
          attemptsRemaining: 3,
        },
      };

      return jsonOk({
        mode: 'embedded',
        status: running ? 'healthy' : 'offline',
        observedAt: new Date(nowMs()).toISOString(),
        manager: { state: 'running' },
        gateway: gatewaySnapshot,
        lastKnown: {
          ...gatewaySnapshot,
          state: 'healthy',
          ready: true,
        },
      });
    }),

    http.get(apiV2Url('/runtime/artifact'), ({ request }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;

      return jsonOk({
        schemaVersion: 1,
        required: false,
        active: {
          artifactId: DEMO_RUNTIME_ARTIFACT_ID,
          origin: 'bundled',
          version: DEMO_CPA_VERSION,
          activatedAt: daysAgoIso(14),
          verifiedAt: hoursAgoIso(1),
        },
      });
    }),

    http.get(apiV2Url('/runtime/operations/:requestId'), ({ request, params }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;

      const requestId = String(params.requestId ?? '');
      const op = state.runtimeOperations.get(requestId);
      if (!op) {
        return jsonError(404, 'not_found', 'Runtime operation not found');
      }
      return jsonOk(cloneData(op));
    }),

    http.post(apiV2Url('/runtime/operations'), async ({ request }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;

      const body = await readJsonBody<{
        action?: string;
        requestId?: string;
      }>(request);

      const action = body.action;
      if (action !== 'start' && action !== 'stop' && action !== 'restart') {
        return jsonError(400, 'invalid_request', 'Invalid runtime operation action');
      }

      const requestId =
        typeof body.requestId === 'string' && body.requestId.trim()
          ? body.requestId.trim()
          : `runtime-${nowMs()}`;

      if (action === 'stop') {
        state.runtimeGatewayRunning = false;
      } else {
        state.runtimeGatewayRunning = true;
        state.runtimeGatewayGeneration += 1;
      }

      const op: RuntimeOperationRecord = {
        requestId,
        action,
        operationId: `rt_op_${sha256HexSync(`${action}:${requestId}`).slice(0, 16)}`,
        state: 'succeeded',
        updatedAt: new Date(nowMs()).toISOString(),
      };
      state.runtimeOperations.set(requestId, op);

      return jsonOk(cloneData(op));
    }),

    // 8. Update channel preference
    http.get(apiV2Url('/settings/update-channel'), ({ request }) => {
      const authErr = requireDemoAuth(request);
      if (authErr) return authErr;
      return jsonOk({
        channel_preference: state.updateChannel,
        channel: state.updateChannel,
      });
    }),

    http.put(apiV2Url('/settings/update-channel'), ({ request }) =>
      handleUpdateChannelMutation(request)
    ),
    http.post(apiV2Url('/settings/update-channel'), ({ request }) =>
      handleUpdateChannelMutation(request)
    ),
  ];
}
