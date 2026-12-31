export interface ClientRecord {
  id: number;
  name: string;
  rut: string;
  email: string;
  phone: string;
  clientType: 'persona' | 'empresa';
  billingType: 'boleta' | 'factura';
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClientInput {
  name: string;
  rut?: string;
  email?: string;
  phone?: string;
  clientType: 'persona' | 'empresa';
  billingType: 'boleta' | 'factura';
  notes?: string;
}

export type SubscriptionStatus = 'pagado' | 'pendiente' | 'vencido' | 'cortesia';
export type BillingCycle = 'unico' | 'anual';

export interface CardSubscriptionRecord {
  cardId: number;
  clientId: number | null;
  plan: string;
  status: SubscriptionStatus;
  billingCycle: BillingCycle;
  amountClp: number;
  startDate: string;
  renewalDate: string;
  invoiceRef: string;
  notes: string;
  updatedAt: string;
}

export interface CardSubscriptionInput {
  cardId: number;
  clientId?: number | null;
  plan: string;
  status: SubscriptionStatus;
  billingCycle: BillingCycle;
  amountClp: number;
  startDate?: string;
  renewalDate?: string;
  invoiceRef?: string;
  notes?: string;
}

export interface RevenueSummary {
  totalRevenueClp: number;
  estimatedArrClp: number;
  mrrClp: number;
  pendingAmountClp: number;
  overdueAmountClp: number;
  paidCount: number;
  pendingCount: number;
  overdueCount: number;
  expiringSoonCount: number;
}

async function initClientsTables(db: D1Database): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS clients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        rut TEXT,
        email TEXT,
        phone TEXT,
        client_type TEXT NOT NULL DEFAULT 'persona',
        billing_type TEXT NOT NULL DEFAULT 'boleta',
        notes TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`
    )
    .run();

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS card_subscriptions (
        card_id INTEGER PRIMARY KEY,
        client_id INTEGER,
        plan TEXT NOT NULL DEFAULT 'pro',
        status TEXT NOT NULL DEFAULT 'pagado',
        billing_cycle TEXT NOT NULL DEFAULT 'anual',
        amount_clp INTEGER NOT NULL DEFAULT 19990,
        start_date TEXT,
        renewal_date TEXT,
        invoice_ref TEXT,
        notes TEXT,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`
    )
    .run();
}

async function withClientsTables<T>(db: D1Database, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof Error && error.message.includes('no such table')) {
      await initClientsTables(db);
      return fn();
    }
    throw error;
  }
}

interface RawClientRow {
  id: number;
  name: string;
  rut: string | null;
  email: string | null;
  phone: string | null;
  client_type: string;
  billing_type: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

interface RawSubRow {
  card_id: number;
  client_id: number | null;
  plan: string;
  status: string;
  billing_cycle: string;
  amount_clp: number;
  start_date: string | null;
  renewal_date: string | null;
  invoice_ref: string | null;
  notes: string | null;
  updated_at: string;
}

function mapClient(row: RawClientRow): ClientRecord {
  return {
    id: row.id,
    name: row.name,
    rut: row.rut ?? '',
    email: row.email ?? '',
    phone: row.phone ?? '',
    clientType: row.client_type === 'empresa' ? 'empresa' : 'persona',
    billingType: row.billing_type === 'factura' ? 'factura' : 'boleta',
    notes: row.notes ?? '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapSubscription(row: RawSubRow): CardSubscriptionRecord {
  const validStatuses: SubscriptionStatus[] = ['pagado', 'pendiente', 'vencido', 'cortesia'];
  const status = validStatuses.includes(row.status as SubscriptionStatus)
    ? (row.status as SubscriptionStatus)
    : 'pagado';
  const billingCycle: BillingCycle = row.billing_cycle === 'unico' ? 'unico' : 'anual';

  return {
    cardId: row.card_id,
    clientId: row.client_id ?? null,
    plan: row.plan || 'pro',
    status,
    billingCycle,
    amountClp: Number(row.amount_clp ?? 0),
    startDate: row.start_date ?? '',
    renewalDate: row.renewal_date ?? '',
    invoiceRef: row.invoice_ref ?? '',
    notes: row.notes ?? '',
    updatedAt: row.updated_at,
  };
}

export async function listClients(db: D1Database): Promise<ClientRecord[]> {
  return withClientsTables(db, async () => {
    const { results } = await db
      .prepare('SELECT * FROM clients ORDER BY id DESC')
      .all<RawClientRow>();
    return (results ?? []).map(mapClient);
  });
}

export async function createClient(db: D1Database, input: ClientInput): Promise<number> {
  return withClientsTables(db, async () => {
    const res = await db
      .prepare(
        `INSERT INTO clients (name, rut, email, phone, client_type, billing_type, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        input.name.trim(),
        input.rut?.trim().toUpperCase() || null,
        input.email?.trim() || null,
        input.phone?.trim() || null,
        input.clientType === 'empresa' ? 'empresa' : 'persona',
        input.billingType === 'factura' ? 'factura' : 'boleta',
        input.notes?.trim() || null
      )
      .run();
    return res.meta.last_row_id;
  });
}

export async function updateClient(
  db: D1Database,
  id: number,
  input: ClientInput
): Promise<void> {
  await withClientsTables(db, async () => {
    await db
      .prepare(
        `UPDATE clients SET
          name = ?, rut = ?, email = ?, phone = ?, client_type = ?,
          billing_type = ?, notes = ?, updated_at = datetime('now')
         WHERE id = ?`
      )
      .bind(
        input.name.trim(),
        input.rut?.trim().toUpperCase() || null,
        input.email?.trim() || null,
        input.phone?.trim() || null,
        input.clientType === 'empresa' ? 'empresa' : 'persona',
        input.billingType === 'factura' ? 'factura' : 'boleta',
        input.notes?.trim() || null,
        id
      )
      .run();
  });
}

export async function deleteClient(db: D1Database, id: number): Promise<void> {
  await withClientsTables(db, async () => {
    await db.prepare('UPDATE card_subscriptions SET client_id = NULL WHERE client_id = ?').bind(id).run();
    await db.prepare('DELETE FROM clients WHERE id = ?').bind(id).run();
  });
}

export async function listSubscriptionsMap(
  db: D1Database
): Promise<Map<number, CardSubscriptionRecord>> {
  const rows = await withClientsTables(db, async () => {
    const { results } = await db
      .prepare('SELECT * FROM card_subscriptions')
      .all<RawSubRow>();
    return results ?? [];
  });

  const map = new Map<number, CardSubscriptionRecord>();
  for (const row of rows) {
    map.set(row.card_id, mapSubscription(row));
  }
  return map;
}

export async function getSubscriptionByCardId(
  db: D1Database,
  cardId: number
): Promise<CardSubscriptionRecord | null> {
  return withClientsTables(db, async () => {
    const row = await db
      .prepare('SELECT * FROM card_subscriptions WHERE card_id = ? LIMIT 1')
      .bind(cardId)
      .first<RawSubRow>();
    return row ? mapSubscription(row) : null;
  });
}

export async function upsertSubscription(
  db: D1Database,
  input: CardSubscriptionInput
): Promise<void> {
  await withClientsTables(db, async () => {
    await db
      .prepare(
        `INSERT INTO card_subscriptions (
          card_id, client_id, plan, status, billing_cycle, amount_clp,
          start_date, renewal_date, invoice_ref, notes, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
        ON CONFLICT(card_id) DO UPDATE SET
          client_id = excluded.client_id,
          plan = excluded.plan,
          status = excluded.status,
          billing_cycle = excluded.billing_cycle,
          amount_clp = excluded.amount_clp,
          start_date = excluded.start_date,
          renewal_date = excluded.renewal_date,
          invoice_ref = excluded.invoice_ref,
          notes = excluded.notes,
          updated_at = datetime('now')`
      )
      .bind(
        input.cardId,
        input.clientId && input.clientId > 0 ? input.clientId : null,
        input.plan.trim() || 'pro',
        input.status,
        input.billingCycle,
        Math.max(0, Math.round(Number(input.amountClp) || 0)),
        input.startDate?.trim() || null,
        input.renewalDate?.trim() || null,
        input.invoiceRef?.trim() || null,
        input.notes?.trim() || null
      )
      .run();
  });
}

export async function deleteSubscriptionByCardId(db: D1Database, cardId: number): Promise<void> {
  await withClientsTables(db, async () => {
    await db.prepare('DELETE FROM card_subscriptions WHERE card_id = ?').bind(cardId).run();
  });
}

export function getDaysUntil(isoDate: string): number | null {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const now = new Date();
  now.setUTCHours(0, 0, 0, 0);
  const target = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(target.getTime())) return null;
  return Math.round((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function computeRevenueSummary(
  subsMap: Map<number, CardSubscriptionRecord>
): RevenueSummary {
  const summary: RevenueSummary = {
    totalRevenueClp: 0,
    estimatedArrClp: 0,
    mrrClp: 0,
    pendingAmountClp: 0,
    overdueAmountClp: 0,
    paidCount: 0,
    pendingCount: 0,
    overdueCount: 0,
    expiringSoonCount: 0,
  };

  for (const sub of subsMap.values()) {
    if (sub.status === 'pagado') {
      summary.paidCount++;
      summary.totalRevenueClp += sub.amountClp;
      if (sub.billingCycle === 'anual') {
        summary.estimatedArrClp += sub.amountClp;
      }
    } else if (sub.status === 'pendiente') {
      summary.pendingCount++;
      summary.pendingAmountClp += sub.amountClp;
    } else if (sub.status === 'vencido') {
      summary.overdueCount++;
      summary.overdueAmountClp += sub.amountClp;
    }

    if (sub.billingCycle === 'anual' && sub.renewalDate && sub.status !== 'cortesia') {
      const days = getDaysUntil(sub.renewalDate);
      if (days !== null && days >= 0 && days <= 30) {
        summary.expiringSoonCount++;
      } else if (days !== null && days < 0 && sub.status !== 'vencido') {
        summary.overdueCount++;
        summary.overdueAmountClp += sub.amountClp;
      }
    }
  }

  summary.mrrClp = Math.round(summary.estimatedArrClp / 12);
  return summary;
}
