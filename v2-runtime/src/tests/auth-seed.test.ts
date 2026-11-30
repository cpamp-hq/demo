import { describe, expect, it } from 'vitest';
import {
  buildDemoSessionBase,
  buildPersistedAuthPayload,
  obfuscateV2,
} from '../auth-seed';
import { DEMO_ADMIN_KEY } from '../shared/types';

function deobfuscateV2LikeProduct(payload: string, host: string): string {
  const prefix = 'enc::v2::';
  if (!payload.startsWith(prefix)) return payload;
  const bin = atob(payload.slice(prefix.length));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  const key = new TextEncoder().encode(`cli-proxy-api-webui::secure-storage|v2|${host}`);
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i += 1) {
    out[i] = bytes[i] ^ key[i % key.length];
  }
  return new TextDecoder().decode(out);
}

describe('v2 demo auth-seed', () => {
  it('round-trips enc::v2:: payload identically to CPA-Manager-Plus secureStorage', () => {
    const origin = 'https://cpamp-demo.seakee.dev';
    const host = 'cpamp-demo.seakee.dev';
    const payload = buildPersistedAuthPayload(origin);
    const encoded = obfuscateV2(JSON.stringify(payload), host);

    expect(encoded.startsWith('enc::v2::')).toBe(true);
    const decoded = JSON.parse(deobfuscateV2LikeProduct(encoded, host));
    expect(decoded.state.apiBase).toBe('https://cpamp-demo.seakee.dev/v2/api/v2/cpamp');
    expect(decoded.state.sessionPanelBase).toBe(buildDemoSessionBase(origin));
    expect(decoded.state.sessionMode).toBe('manager_embedded');
    expect(decoded.state.rememberPassword).toBe(true);
    expect(decoded.state.managementKey).toBe(DEMO_ADMIN_KEY);
  });
});
