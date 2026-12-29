import { env } from 'cloudflare:workers';

const COOKIE_NAME = 'cardpro_session';

function getEnv(_locals?: App.Locals): { password: string; secret: string } {
  const runtimeEnv = env as unknown as Record<string, string | undefined>;
  const password = runtimeEnv.ADMIN_PASSWORD || import.meta.env.ADMIN_PASSWORD || 'cardpro-admin';
  const secret =
    runtimeEnv.SESSION_SECRET || import.meta.env.SESSION_SECRET || 'local-dev-secret-change-me';
  return { password, secret };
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
    out[k] = decodeURIComponent(v);
  }
  return out;
}

export async function createSessionCookie(locals: App.Locals): Promise<string> {
  const { secret } = getEnv(locals);
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const payload = `admin:${exp}`;
  const sig = await hmacHex(payload, secret);
  const token = `${payload}.${sig}`;
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`;
}

export function clearSessionCookie(): string {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export function verifyPassword(input: string, locals: App.Locals): boolean {
  const { password } = getEnv(locals);
  return input === password;
}

export async function isAuthenticated(request: Request, locals: App.Locals): Promise<boolean> {
  const { secret } = getEnv(locals);
  const cookies = parseCookies(request.headers.get('cookie'));
  const token = cookies[COOKIE_NAME];
  if (!token) return false;

  const lastDot = token.lastIndexOf('.');
  if (lastDot === -1) return false;

  const payload = token.slice(0, lastDot);
  const sig = token.slice(lastDot + 1);
  const expected = await hmacHex(payload, secret);
  if (sig !== expected) return false;

  const [, expStr] = payload.split(':');
  const exp = Number(expStr);
  return Number.isFinite(exp) && exp > Date.now();
}
