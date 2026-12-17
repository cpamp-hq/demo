import { HttpResponse, type DefaultBodyType } from 'msw';
import { DEMO_API_V2_PREFIX, DEMO_CPAMP_PREFIX } from './types';

export function jsonOk<T>(body: T, status = 200, extraHeaders?: Record<string, string>) {
  return HttpResponse.json(body as never, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

export function jsonError(
  status: number,
  code: string,
  message: string,
  extra?: Record<string, unknown>
) {
  return HttpResponse.json(
    {
      error: code,
      code,
      message,
      ...(extra ?? {}),
    },
    {
      status,
      headers: { 'Cache-Control': 'no-store' },
    }
  );
}

export function textOk(
  body: string,
  contentType = 'text/plain; charset=utf-8',
  status = 200,
  extraHeaders?: Record<string, string>
) {
  return new HttpResponse(body, {
    status,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

export function noContent() {
  return new HttpResponse(null, {
    status: 204,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export function apiV2Url(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `*${DEMO_API_V2_PREFIX}${clean}`;
}

export function cpampUrl(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `*${DEMO_CPAMP_PREFIX}${clean}`;
}

export async function readJsonBody<T = Record<string, unknown>>(request: Request): Promise<T> {
  try {
    const text = await request.text();
    if (!text.trim()) return {} as T;
    return JSON.parse(text) as T;
  } catch {
    return {} as T;
  }
}

export function extractBearer(request: Request): string {
  const auth = request.headers.get('authorization') ?? request.headers.get('Authorization') ?? '';
  const match = /^Bearer\s+(.+)$/i.exec(auth.trim());
  if (match) return match[1].trim();
  const mgmt =
    request.headers.get('x-management-key') ?? request.headers.get('X-Management-Key') ?? '';
  return mgmt.trim();
}

export function requireDemoAuth(request: Request): HttpResponse<DefaultBodyType> | null {
  const token = extractBearer(request);
  if (!token) {
    return jsonError(401, 'unauthorized', 'Missing demo authorization token');
  }
  return null;
}

export function cloneData<T>(value: T): T {
  return structuredClone(value);
}

export function sha256HexSync(input: string): string {
  // Deterministic 64-char hex digest (FNV/xorshift mix) suitable for synthetic ETags/baselines.
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  let h3 = 0x85ebca6b;
  let h4 = 0xc2b2ae35;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (ch + i), 0x27d4eb2d) >>> 0;
    h3 = Math.imul(h3 ^ (ch << 3), 0x165667b1) >>> 0;
    h4 = Math.imul(h4 ^ (ch + 31), 0x9e3779b1) >>> 0;
  }
  const parts = [h1, h2, h3, h4, (h1 ^ h3) >>> 0, (h2 ^ h4) >>> 0, (h1 + h2) >>> 0, (h3 + h4) >>> 0];
  return parts.map((n) => n.toString(16).padStart(8, '0')).join('');
}
