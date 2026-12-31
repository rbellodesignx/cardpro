const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

export interface LoginLockState {
  locked: boolean;
  remainingMinutes: number;
  attemptsLeft: number;
}

async function initAttemptsTable(db: D1Database): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS login_attempts (
        key TEXT PRIMARY KEY,
        attempts INTEGER NOT NULL DEFAULT 0,
        locked_until TEXT,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`
    )
    .run();
}

async function withAttemptsTable<T>(db: D1Database, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof Error && error.message.includes('no such table')) {
      await initAttemptsTable(db);
      return fn();
    }
    throw error;
  }
}

export function getLoginClientKey(request: Request): string {
  const cfIp = request.headers.get('cf-connecting-ip')?.trim();
  if (cfIp) return `ip:${cfIp.slice(0, 64)}`;
  const xff = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  if (xff) return `ip:${xff.slice(0, 64)}`;
  return 'ip:unknown';
}

export async function checkLoginLock(db: D1Database, key: string): Promise<LoginLockState> {
  return withAttemptsTable(db, async () => {
    const row = await db
      .prepare('SELECT attempts, locked_until FROM login_attempts WHERE key = ? LIMIT 1')
      .bind(key)
      .first<{ attempts: number; locked_until: string | null }>();

    if (!row) {
      return { locked: false, remainingMinutes: 0, attemptsLeft: MAX_ATTEMPTS };
    }

    if (row.locked_until) {
      const lockMs = Date.parse(row.locked_until);
      const nowMs = Date.now();
      if (Number.isFinite(lockMs) && lockMs > nowMs) {
        const remainingMinutes = Math.max(1, Math.ceil((lockMs - nowMs) / 60000));
        return { locked: true, remainingMinutes, attemptsLeft: 0 };
      }
      // Lock expired: reset
      await db.prepare('DELETE FROM login_attempts WHERE key = ?').bind(key).run();
      return { locked: false, remainingMinutes: 0, attemptsLeft: MAX_ATTEMPTS };
    }

    return {
      locked: false,
      remainingMinutes: 0,
      attemptsLeft: Math.max(0, MAX_ATTEMPTS - Number(row.attempts ?? 0)),
    };
  });
}

export async function recordFailedLogin(db: D1Database, key: string): Promise<LoginLockState> {
  return withAttemptsTable(db, async () => {
    const row = await db
      .prepare('SELECT attempts FROM login_attempts WHERE key = ? LIMIT 1')
      .bind(key)
      .first<{ attempts: number }>();

    const nextAttempts = Number(row?.attempts ?? 0) + 1;
    const lockedUntil =
      nextAttempts >= MAX_ATTEMPTS
        ? new Date(Date.now() + LOCK_MINUTES * 60000).toISOString()
        : null;

    await db
      .prepare(
        `INSERT INTO login_attempts (key, attempts, locked_until, updated_at)
         VALUES (?, ?, ?, datetime('now'))
         ON CONFLICT(key) DO UPDATE SET
           attempts = excluded.attempts,
           locked_until = excluded.locked_until,
           updated_at = datetime('now')`
      )
      .bind(key, nextAttempts, lockedUntil)
      .run();

    return {
      locked: Boolean(lockedUntil),
      remainingMinutes: lockedUntil ? LOCK_MINUTES : 0,
      attemptsLeft: Math.max(0, MAX_ATTEMPTS - nextAttempts),
    };
  });
}

export async function clearLoginAttempts(db: D1Database, key: string): Promise<void> {
  await withAttemptsTable(db, async () => {
    await db.prepare('DELETE FROM login_attempts WHERE key = ?').bind(key).run();
  });
}
