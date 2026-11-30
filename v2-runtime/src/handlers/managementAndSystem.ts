import type { RequestHandler } from 'msw';
import {
  createCredentialsAndProvidersHandlers,
  resetCredentialsAndProvidersState,
} from './credentialsAndProviders';
import {
  createSystemAndUpdatesHandlers,
  resetSystemAndUpdatesState,
} from './systemAndUpdates';

export function resetManagementAndSystemState(): void {
  resetSystemAndUpdatesState();
  resetCredentialsAndProvidersState();
}

export function createManagementAndSystemHandlers(): RequestHandler[] {
  return [
    ...createSystemAndUpdatesHandlers(),
    ...createCredentialsAndProvidersHandlers(),
  ];
}
