import type { RequestHandler } from 'msw';
import {
  createPublicApiV2Handlers,
  resetPublicApiV2State,
} from './publicApiV2';
import {
  createAnalyticsAndMonitoringHandlers,
  resetAnalyticsAndMonitoringState,
} from './analyticsAndMonitoring';
import {
  createManagementAndSystemHandlers,
  resetManagementAndSystemState,
} from './managementAndSystem';

export function createAllDemoHandlers(): RequestHandler[] {
  return [
    ...createPublicApiV2Handlers(),
    ...createAnalyticsAndMonitoringHandlers(),
    ...createManagementAndSystemHandlers(),
  ];
}

export function resetAllDemoState(): void {
  resetPublicApiV2State();
  resetAnalyticsAndMonitoringState();
  resetManagementAndSystemState();
}
