import { env } from 'cloudflare:workers';

const COOKIE_NAME = 'vuc_session';

interface AuthSecrets {
  password: string;
  secret: string;
}

function getAuthSecrets(_locals?: App.Locals): AuthSecrets | null {
  const runtimeEnv = env as unknown as Record<string, string | undefined>;
  const isDev = Boolean(import.meta.env?.DEV);

  const password =
    runtimeEnv.ADMIN_PASSWORD ||
    import.meta.env.ADMIN_PASSWORD ||
    (isDev ? 'vuc-admin-dev' : undefined);

  const secret =
    runtimeEnv.SESSION_SECRET ||
    import.meta.env.SESSION_SECRET ||
    (isDev ? 'local-dev-secret-change-me' : undefined);

  if (!password || !secret) {
    console.error(
      JSON.stringify({
        message: 'auth_secrets_missing',
        detail: 'ADMIN_PASSWORD and SESSION_SECRET must be configured in production.',
      })
    );
    return null;
  }

  return { password, secret };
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

export async function createSessionCookie(
  request: Request,
  locals?: App.Locals
): Promise<string | null> {
  const secrets = getAuthSecrets(locals);
  if (!secrets) return null;

  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 días
  const nonce = crypto.randomUUID();
  const payload = `admin:${exp}:${nonce}`;
  const sig = await hmacHex(payload, secrets.secret);
  const token = `${payload}.${sig}`;
  const isHttps = new URL(request.url).protocol === 'https:';
  const secureFlag = isHttps ? '; Secure' : '';

  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${secureFlag}`;
}

export function clearSessionCookie(request: Request): string {
  const isHttps = new URL(request.url).protocol === 'https:';
  const secureFlag = isHttps ? '; Secure' : '';
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureFlag}`;
}

export async function verifyPassword(input: string, locals?: App.Locals): Promise<boolean> {
  const secrets = getAuthSecrets(locals);
  if (!secrets || !input) return false;
  return timingSafeEqualStrings(input, secrets.password);
}

export async function isAuthenticated(request: Request, locals?: App.Locals): Promise<boolean> {
  const secrets = getAuthSecrets(locals);
  if (!secrets) return false;

  const cookies = parseCookies(request.headers.get('cookie'));
  const token = cookies[COOKIE_NAME];
  if (!token) return false;

  const lastDot = token.lastIndexOf('.');
  if (lastDot === -1) return false;

  const payload = token.slice(0, lastDot);
  const sig = token.slice(lastDot + 1);
  const expected = await hmacHex(payload, secrets.secret);

  if (!(await timingSafeEqualStrings(sig, expected))) return false;

  const [role, expStr] = payload.split(':');
  if (role !== 'admin') return false;
  const exp = Number(expStr);
  return Number.isFinite(exp) && exp > Date.now();
}

export function verifySameOrigin(request: Request): boolean {
  const targetOrigin = new URL(request.url).origin;
  const origin = request.headers.get('origin');
  if (origin) {
    return origin === targetOrigin;
  }
  const referer = request.headers.get('referer');
  if (referer) {
    try {
      return new URL(referer).origin === targetOrigin;
    } catch {
      return false;
    }
  }
  return false;
}

export async function checkLoginRateLimit(request: Request): Promise<boolean> {
  const runtimeEnv = env as unknown as { LOGIN_LIMITER?: RateLimit };
  if (!runtimeEnv.LOGIN_LIMITER) return true;

  const clientIp =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'local';

  try {
    const { success } = await runtimeEnv.LOGIN_LIMITER.limit({ key: `login:${clientIp}` });
    return success;
  } catch {
    return true;
  }
}
