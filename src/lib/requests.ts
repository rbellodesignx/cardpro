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
  status: 'pendiente' | 'en_proceso' | 'completada' | 'descartada';
  createdAt: string;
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
