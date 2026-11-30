import {
  DEMO_ADMIN_KEY,
  DEMO_API_V2_PREFIX,
  DEMO_PRODUCT_VERSION,
} from './shared/types';

export const STORAGE_KEY_AUTH = 'cli-proxy-auth';
export const STORAGE_KEY_LANGUAGE = 'cli-proxy-language';
export const SESSION_BOOTED_KEY = 'cpamp_v2_demo_booted';
export const SESSION_REDIRECT_KEY = 'cpamp_v2_redirect';

const ENC_PREFIX_V2 = 'enc::v2::';
const SECRET_SALT = 'cli-proxy-api-webui::secure-storage';

const textEncoder = new TextEncoder();

function xorBytes(data: Uint8Array, keyBytes: Uint8Array): Uint8Array {
  const result = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i += 1) {
    result[i] = data[i] ^ keyBytes[i % keyBytes.length];
  }
  return result;
}

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Matches apps/web/src/utils/encryption.ts `obfuscateData` byte-for-byte
 * so `useAuthStore` hydrates seamlessly without modifying product code.
 */
export function obfuscateV2(value: string, host: string = window.location.host): string {
  if (!value) return value;
  const keyBytes = textEncoder.encode(`${SECRET_SALT}|v2|${host}`);
  const encrypted = xorBytes(textEncoder.encode(value), keyBytes);
  return `${ENC_PREFIX_V2}${toBase64(encrypted)}`;
}
export function buildDemoSessionBase(origin: string = window.location.origin): string {
  return new URL(`${DEMO_API_V2_PREFIX}/cpamp`, origin).toString();
}

export function buildPersistedAuthPayload(origin: string = window.location.origin) {
  const base = buildDemoSessionBase(origin);
  return {
    state: {
      apiBase: base,
      managementKey: DEMO_ADMIN_KEY,
      rememberPassword: true,
      serverVersion: DEMO_PRODUCT_VERSION,
      serverBuildDate: new Date().toISOString().slice(0, 10),
      sessionMode: 'manager_embedded',
      sessionPanelBase: base,
    },
    version: 0,
  };
}

export function hasStoredDemoAuth(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY_AUTH) !== null;
  } catch {
    return false;
  }
}

export function seedDemoAuthSession(
  origin: string = window.location.origin,
  host: string = window.location.host
): void {
  try {
    const payload = buildPersistedAuthPayload(origin);
    const serialized = JSON.stringify(payload);
    localStorage.setItem(STORAGE_KEY_AUTH, obfuscateV2(serialized, host));
  } catch {
    // Ignore storage errors in restricted contexts.
  }
}

export function seedInitialDemoAuthIfNeeded(
  origin: string = window.location.origin,
  host: string = window.location.host
): boolean {
  try {
    const alreadyBootedInTab = sessionStorage.getItem(SESSION_BOOTED_KEY) === '1';
    if (!alreadyBootedInTab) {
      seedDemoAuthSession(origin, host);
      sessionStorage.setItem(SESSION_BOOTED_KEY, '1');
      return true;
    }
    // If the visitor explicitly logged out in this tab, keep the login page visible
    // so they can inspect the real v2 login screen or click "Re-enter Demo".
    return hasStoredDemoAuth();
  } catch {
    seedDemoAuthSession(origin, host);
    return true;
  }
}

export function clearDemoAuthSession(): void {
  try {
    localStorage.removeItem(STORAGE_KEY_AUTH);
  } catch {
    // Ignore storage errors.
  }
}
