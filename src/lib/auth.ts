import { env } from 'cloudflare:workers';

declare const __BUILD_ADMIN_PASSWORD__: string | undefined;
declare const __BUILD_SESSION_SECRET__: string | undefined;

const COOKIE_NAME = 'vuc_session';

function readEnvVar(name: 'ADMIN_PASSWORD' | 'SESSION_SECRET', locals?: App.Locals): string {
  const workerEnv = env as unknown as Record<string, unknown>;
  const localsEnv = (
    locals as unknown as { runtime?: { env?: Record<string, unknown> } } | undefined
  )?.runtime?.env;
  const nodeEnv =
    typeof process !== 'undefined' && process.env
      ? (process.env as Record<string, string | undefined>)
      : undefined;
  const buildVal =
    name === 'ADMIN_PASSWORD'
      ? typeof __BUILD_ADMIN_PASSWORD__ === 'string'
        ? __BUILD_ADMIN_PASSWORD__
        : ''
      : typeof __BUILD_SESSION_SECRET__ === 'string'
        ? __BUILD_SESSION_SECRET__
        : '';

  const candidates = [
    workerEnv?.[name],
    localsEnv?.[name],
    nodeEnv?.[name],
    import.meta.env?.[name],
    buildVal,
  ];

  for (const val of candidates) {
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.trim();
    }
  }
  return '';
}

function getConfiguredPassword(locals?: App.Locals): string | null {
  const configured = readEnvVar('ADMIN_PASSWORD', locals);
  if (configured) return configured;

  if (import.meta.env?.DEV) {
    return 'cardpro-admin';
  }
  return null;
}

export function hasConfiguredPassword(locals?: App.Locals): boolean {
  return getConfiguredPassword(locals) !== null;
}

async function getSigningSecret(locals?: App.Locals): Promise<string | null> {
  const explicitSecret = readEnvVar('SESSION_SECRET', locals);
  if (explicitSecret) return explicitSecret;

  const password = getConfiguredPassword(locals);
  if (!password) return null;

  // Deriva una clave HMAC de 256 bits independiente a partir de ADMIN_PASSWORD si SESSION_SECRET no fue creada
  const enc = new TextEncoder();
  const digest = await crypto.subtle.digest(
    'SHA-256',
    enc.encode(`vuc-session-signing-key-v1:${password}`)
  );
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function timingSafeEqualStrings(provided: string, expected: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [providedHash, expectedHash] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(provided)),
    crypto.subtle.digest('SHA-256', encoder.encode(expected)),
  ]);

  const subtle = crypto.subtle as SubtleCrypto & {
    timingSafeEqual?: (a: ArrayBuffer, b: ArrayBuffer) => boolean;
  };
  if (typeof subtle.timingSafeEqual === 'function') {
    return subtle.timingSafeEqual(providedHash, expectedHash);
  }

  const a = new Uint8Array(providedHash);
  const b = new Uint8Array(expectedHash);
  if (a.byteLength !== b.byteLength) return false;
  let diff = 0;
  for (let i = 0; i < a.byteLength; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function hmacHex(message: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function parseCookies(header: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}

function isHttpsRequest(request: Request): boolean {
  const proto = request.headers.get('x-forwarded-proto');
  if (proto) {
    return proto.split(',')[0]?.trim().toLowerCase() === 'https';
  }
  return new URL(request.url).protocol === 'https:';
}

export async function createSessionCookie(
  request: Request,
  locals?: App.Locals
): Promise<string | null> {
  const secret = await getSigningSecret(locals);
  if (!secret) return null;

  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 días
  const nonce = crypto.randomUUID();
  const payload = `admin:${exp}:${nonce}`;
  const sig = await hmacHex(payload, secret);
  const token = `${payload}.${sig}`;
  const secureFlag = isHttpsRequest(request) ? '; Secure' : '';

  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${secureFlag}`;
}

export function clearSessionCookie(request: Request): string {
  const secureFlag = isHttpsRequest(request) ? '; Secure' : '';
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureFlag}`;
}

export async function verifyPassword(input: string, locals?: App.Locals): Promise<boolean> {
  const expected = getConfiguredPassword(locals);
  const trimmedInput = input.trim();
  if (!expected || !trimmedInput) return false;
  return timingSafeEqualStrings(trimmedInput, expected);
}

export async function isAuthenticated(request: Request, locals?: App.Locals): Promise<boolean> {
  const secret = await getSigningSecret(locals);
  if (!secret) return false;

  const cookies = parseCookies(request.headers.get('cookie'));
  const token = cookies[COOKIE_NAME];
  if (!token) return false;

  const lastDot = token.lastIndexOf('.');
  if (lastDot === -1) return false;

  const payload = token.slice(0, lastDot);
  const sig = token.slice(lastDot + 1);
  const expected = await hmacHex(payload, secret);

  if (!(await timingSafeEqualStrings(sig, expected))) return false;

  const [role, expStr] = payload.split(':');
  if (role !== 'admin') return false;
  const exp = Number(expStr);
  return Number.isFinite(exp) && exp > Date.now();
}

export function verifySameOrigin(request: Request): boolean {
  const expectedHost = (
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    new URL(request.url).host
  )
    .split(',')[0]
    ?.trim()
    .toLowerCase();

  const origin = request.headers.get('origin');
  if (origin) {
    try {
      return new URL(origin).host.toLowerCase() === expectedHost;
    } catch {
      return false;
    }
  }

  const referer = request.headers.get('referer');
  if (referer) {
    try {
      return new URL(referer).host.toLowerCase() === expectedHost;
    } catch {
      return false;
    }
  }

  return true;
}
