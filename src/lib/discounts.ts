import { formatClp, PRICING_PLANS } from './site-data';

export type DiscountType = 'percent' | 'fixed';

export interface DiscountCodeRecord {
  id: number;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  appliesTo: string;
  maxUses: number | null;
  usesCount: number;
  expiresAt: string;
  isActive: boolean;
  note: string;
  createdAt: string;
}

export interface DiscountCodeInput {
  code: string;
  discountType: DiscountType;
  discountValue: number;
  appliesTo: string;
  maxUses?: number | null;
  expiresAt?: string;
  isActive?: boolean;
  note?: string;
}

export type DiscountValidationResult =
  | {
      ok: true;
      record: DiscountCodeRecord;
      originalPrice: number;
      discountAmount: number;
      finalPrice: number;
      label: string;
    }
  | {
      ok: false;
      error: string;
    };

interface RawDiscountRow {
  id: number;
  code: string;
  discount_type: string;
  discount_value: number;
  applies_to: string;
  max_uses: number | null;
  uses_count: number;
  expires_at: string | null;
  is_active: number;
  note: string | null;
  created_at: string;
}

function mapDiscount(row: RawDiscountRow): DiscountCodeRecord {
  return {
    id: row.id,
    code: row.code,
    discountType: row.discount_type === 'fixed' ? 'fixed' : 'percent',
    discountValue: Number(row.discount_value ?? 0),
    appliesTo: row.applies_to || 'all',
    maxUses: row.max_uses === null || row.max_uses === undefined ? null : Number(row.max_uses),
    usesCount: Number(row.uses_count ?? 0),
    expiresAt: row.expires_at ?? '',
    isActive: row.is_active === 1,
    note: row.note ?? '',
    createdAt: row.created_at,
  };
}

export function normalizeDiscountCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 32);
}

export function formatDiscountLabel(record: Pick<DiscountCodeRecord, 'discountType' | 'discountValue'>): string {
  return record.discountType === 'percent'
    ? `-${record.discountValue}%`
    : `-${formatClp(record.discountValue)}`;
}

export function isDiscountExpired(expiresAt: string): boolean {
  if (!expiresAt || !/^\d{4}-\d{2}-\d{2}$/.test(expiresAt)) return false;
  const today = new Date().toISOString().slice(0, 10);
  return expiresAt < today;
}

async function initDiscountsTable(db: D1Database): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS discount_codes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT NOT NULL UNIQUE,
        discount_type TEXT NOT NULL DEFAULT 'percent',
        discount_value INTEGER NOT NULL DEFAULT 10,
        applies_to TEXT NOT NULL DEFAULT 'all',
        max_uses INTEGER,
        uses_count INTEGER NOT NULL DEFAULT 0,
        expires_at TEXT,
        is_active INTEGER NOT NULL DEFAULT 1,
        note TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`
    )
    .run();
}

async function withDiscountsTable<T>(db: D1Database, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof Error && error.message.includes('no such table')) {
      await initDiscountsTable(db);
      return fn();
    }
    throw error;
  }
}

export async function listDiscountCodes(db: D1Database): Promise<DiscountCodeRecord[]> {
  return withDiscountsTable(db, async () => {
    const { results } = await db
      .prepare('SELECT * FROM discount_codes ORDER BY id DESC')
      .all<RawDiscountRow>();
    return (results ?? []).map(mapDiscount);
  });
}

export async function getDiscountCodeByCode(
  db: D1Database,
  rawCode: string
): Promise<DiscountCodeRecord | null> {
  const code = normalizeDiscountCode(rawCode);
  if (!code) return null;
  return withDiscountsTable(db, async () => {
    const row = await db
      .prepare('SELECT * FROM discount_codes WHERE code = ? LIMIT 1')
      .bind(code)
      .first<RawDiscountRow>();
    return row ? mapDiscount(row) : null;
  });
}

export async function createDiscountCode(
  db: D1Database,
  input: DiscountCodeInput
): Promise<number> {
  const code = normalizeDiscountCode(input.code);
  if (!code || code.length < 3) {
    throw new Error('El código debe tener al menos 3 caracteres válidos (A-Z, 0-9, - o _).');
  }

  const discountType: DiscountType = input.discountType === 'fixed' ? 'fixed' : 'percent';
  const rawVal = Math.round(Number(input.discountValue) || 0);
  if (rawVal <= 0) {
    throw new Error('El valor del descuento debe ser mayor a 0.');
  }
  const discountValue = discountType === 'percent' ? Math.min(100, rawVal) : rawVal;

  const validApplies = new Set(['all', 'start', 'pro', 'duo', 'empresas']);
  const appliesTo = validApplies.has(input.appliesTo) ? input.appliesTo : 'all';

  const maxUses =
    input.maxUses && Number.isFinite(input.maxUses) && input.maxUses > 0
      ? Math.round(input.maxUses)
      : null;

  const expiresAt =
    input.expiresAt && /^\d{4}-\d{2}-\d{2}$/.test(input.expiresAt.trim())
      ? input.expiresAt.trim()
      : null;

  return withDiscountsTable(db, async () => {
    try {
      const res = await db
        .prepare(
          `INSERT INTO discount_codes (
            code, discount_type, discount_value, applies_to, max_uses,
            uses_count, expires_at, is_active, note
          ) VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?)`
        )
        .bind(
          code,
          discountType,
          discountValue,
          appliesTo,
          maxUses,
          expiresAt,
          input.isActive === false ? 0 : 1,
          input.note?.trim().slice(0, 160) || null
        )
        .run();
      return res.meta.last_row_id;
    } catch (error) {
      if (error instanceof Error && error.message.toLowerCase().includes('unique')) {
        throw new Error(`El código "${code}" ya existe.`);
      }
      throw error;
    }
  });
}

export async function toggleDiscountCodeActive(
  db: D1Database,
  id: number,
  isActive: boolean
): Promise<void> {
  await withDiscountsTable(db, async () => {
    await db
      .prepare('UPDATE discount_codes SET is_active = ? WHERE id = ?')
      .bind(isActive ? 1 : 0, id)
      .run();
  });
}

export async function deleteDiscountCode(db: D1Database, id: number): Promise<void> {
  await withDiscountsTable(db, async () => {
    await db.prepare('DELETE FROM discount_codes WHERE id = ?').bind(id).run();
  });
}

export async function incrementDiscountUse(db: D1Database, id: number): Promise<void> {
  await withDiscountsTable(db, async () => {
    await db
      .prepare('UPDATE discount_codes SET uses_count = uses_count + 1 WHERE id = ?')
      .bind(id)
      .run();
  });
}

export async function validateDiscountForOrder(
  db: D1Database,
  rawCode: string,
  planId: string,
  modalidad: 'anual' | 'unico'
): Promise<DiscountValidationResult> {
  const code = normalizeDiscountCode(rawCode);
  if (!code) {
    return { ok: false, error: 'Ingresa un código de descuento.' };
  }

  const record = await getDiscountCodeByCode(db, code);
  if (!record || !record.isActive) {
    return { ok: false, error: 'El código ingresado no existe o no está activo.' };
  }

  if (isDiscountExpired(record.expiresAt)) {
    return { ok: false, error: 'Este código de descuento ya expiró.' };
  }

  if (record.maxUses !== null && record.usesCount >= record.maxUses) {
    return { ok: false, error: 'Este código ya alcanzó su límite de usos.' };
  }

  if (record.appliesTo !== 'all' && record.appliesTo !== planId) {
    const planLabel = PRICING_PLANS.find((p) => p.id === record.appliesTo)?.name ?? record.appliesTo;
    return { ok: false, error: `Este código aplica solo al plan ${planLabel}.` };
  }

  const plan = PRICING_PLANS.find((p) => p.id === planId);
  if (!plan) {
    return { ok: false, error: 'Plan inválido para aplicar el descuento.' };
  }

  const originalPrice = modalidad === 'unico' ? plan.oneTimeTotalPrice : plan.totalPrice;
  const discountAmount =
    record.discountType === 'percent'
      ? Math.round((originalPrice * record.discountValue) / 100)
      : Math.min(originalPrice, record.discountValue);
  const finalPrice = Math.max(0, originalPrice - discountAmount);

  return {
    ok: true,
    record,
    originalPrice,
    discountAmount,
    finalPrice,
    label: formatDiscountLabel(record),
  };
}
