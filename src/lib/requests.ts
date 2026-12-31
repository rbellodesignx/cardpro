export type RequestStatus = 'pendiente' | 'en_proceso' | 'completada' | 'descartada';

export interface CardRequestInput {
  plan: string;
  template: string;
  fullName: string;
  role: string;
  company?: string;
  email: string;
  phone: string;
  desiredSlug?: string;
  billingType: 'boleta' | 'factura';
  notes?: string;
  consentAccepted: boolean;
}

export interface CardRequestRecord extends CardRequestInput {
  id: number;
  status: RequestStatus;
  createdAt: string;
}

interface RawRequestRow {
  id: number;
  plan: string;
  template: string;
  full_name: string;
  role: string;
  company: string | null;
  email: string;
  phone: string;
  desired_slug: string | null;
  billing_type: string;
  notes: string | null;
  consent_accepted: number;
  status: string;
  created_at: string;
}

function mapRequest(row: RawRequestRow): CardRequestRecord {
  const validStatuses: RequestStatus[] = ['pendiente', 'en_proceso', 'completada', 'descartada'];
  const status = validStatuses.includes(row.status as RequestStatus)
    ? (row.status as RequestStatus)
    : 'pendiente';
  return {
    id: row.id,
    plan: row.plan,
    template: row.template,
    fullName: row.full_name,
    role: row.role,
    company: row.company ?? '',
    email: row.email,
    phone: row.phone,
    desiredSlug: row.desired_slug ?? '',
    billingType: row.billing_type === 'factura' ? 'factura' : 'boleta',
    notes: row.notes ?? '',
    consentAccepted: row.consent_accepted === 1,
    status,
    createdAt: row.created_at,
  };
}

async function initRequestsTable(db: D1Database): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS card_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        plan TEXT NOT NULL DEFAULT 'pro',
        template TEXT NOT NULL DEFAULT 'lumen-dark',
        full_name TEXT NOT NULL,
        role TEXT NOT NULL,
        company TEXT,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        desired_slug TEXT,
        billing_type TEXT NOT NULL DEFAULT 'boleta',
        notes TEXT,
        consent_accepted INTEGER NOT NULL DEFAULT 1,
        status TEXT NOT NULL DEFAULT 'pendiente',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`
    )
    .run();
}

async function withRequestsTable<T>(db: D1Database, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof Error && error.message.includes('no such table')) {
      await initRequestsTable(db);
      return fn();
    }
    throw error;
  }
}

export async function createCardRequest(
  db: D1Database,
  input: CardRequestInput
): Promise<number> {
  return withRequestsTable(db, async () => {
    const res = await db
      .prepare(
        `INSERT INTO card_requests (
          plan, template, full_name, role, company, email, phone,
          desired_slug, billing_type, notes, consent_accepted, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pendiente')`
      )
      .bind(
        input.plan.trim() || 'pro',
        input.template.trim() || 'lumen-dark',
        input.fullName.trim(),
        input.role.trim(),
        input.company?.trim() || null,
        input.email.trim(),
        input.phone.trim(),
        input.desiredSlug?.trim() || null,
        input.billingType === 'factura' ? 'factura' : 'boleta',
        input.notes?.trim() || null,
        input.consentAccepted ? 1 : 0
      )
      .run();

    return res.meta.last_row_id;
  });
}

export async function listCardRequests(db: D1Database): Promise<CardRequestRecord[]> {
  return withRequestsTable(db, async () => {
    const { results } = await db
      .prepare('SELECT * FROM card_requests ORDER BY id DESC')
      .all<RawRequestRow>();
    return (results ?? []).map(mapRequest);
  });
}

export async function getCardRequestById(
  db: D1Database,
  id: number
): Promise<CardRequestRecord | null> {
  return withRequestsTable(db, async () => {
    const row = await db
      .prepare('SELECT * FROM card_requests WHERE id = ? LIMIT 1')
      .bind(id)
      .first<RawRequestRow>();
    return row ? mapRequest(row) : null;
  });
}

export async function updateCardRequestStatus(
  db: D1Database,
  id: number,
  status: RequestStatus
): Promise<void> {
  await withRequestsTable(db, async () => {
    await db
      .prepare('UPDATE card_requests SET status = ? WHERE id = ?')
      .bind(status, id)
      .run();
  });
}

export async function deleteCardRequest(db: D1Database, id: number): Promise<void> {
  await withRequestsTable(db, async () => {
    await db.prepare('DELETE FROM card_requests WHERE id = ?').bind(id).run();
  });
}

export async function countPendingRequests(db: D1Database): Promise<number> {
  return withRequestsTable(db, async () => {
    const row = await db
      .prepare("SELECT COUNT(*) AS cnt FROM card_requests WHERE status IN ('pendiente', 'en_proceso')")
      .first<{ cnt: number }>();
    return Number(row?.cnt ?? 0);
  });
}
