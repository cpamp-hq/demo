export interface DemoStateModule {
  readonly id: string;
  reset(): void;
}

export interface DemoApiKeySummary {
  id: string;
  name: string;
  prefix: string;
  masked: string;
  status: 'active' | 'revoked';
  createdAt: string;
  totalRequests: number;
  totalTokens: number;
  totalCostUsd: number;
}

export interface DemoSharedMetricsSnapshot {
  activeCredentials: number;
  disabledCredentials: number;
  activeApiKeys: number;
  revokedApiKeys: number;
  totalModels: number;
}

export const DEMO_ADMIN_KEY = 'cmp_admin_demo_synthetic_v2_0001';
export const DEMO_CONTROL_BASE_PATH = '/v2';
export const DEMO_API_V2_PREFIX = '/v2/api/v2';
export const DEMO_CPAMP_PREFIX = '/v2/api/v2/cpamp';
export const DEMO_PRODUCT_VERSION = '2.0.0-beta.1';
export const DEMO_CPA_VERSION = '8.0.55';
