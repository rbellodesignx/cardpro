import { env } from 'cloudflare:workers';

export type CardTemplate =
  | 'lumen-dark'
  | 'minimal-light'
  | 'corporate-pro'
  | 'emerald-glass'
  | 'sunset-gradient'
  | 'monochrome-ink'
  | 'rose-velvet'
  | 'steel-forge'
  | 'terra-craft';

export interface TemplateOption {
  id: CardTemplate;
  name: string;
  description: string;
  defaultMode: 'dark' | 'light';
  previewBg: string;
  accent: string;
  accent2: string;
  accent3: string;
}

export const TEMPLATES: TemplateOption[] = [
  {
    id: 'lumen-dark',
    name: 'Lumen',
    description: 'Glassmorphism oscuro atmosférico con acentos cálidos',
    defaultMode: 'dark',
    previewBg: 'linear-gradient(135deg, #16131d 0%, #2a1814 100%)',
    accent: '#ff7a45',
    accent2: '#ffb347',
    accent3: '#e63946',
  },
  {
    id: 'minimal-light',
    name: 'Minimal',
    description: 'Editorial claro y limpio, ideal para profesionales',
    defaultMode: 'light',
    previewBg: 'linear-gradient(135deg, #f8f6f1 0%, #e7e1d4 100%)',
    accent: '#d97706',
    accent2: '#f59e0b',
    accent3: '#b45309',
  },
  {
    id: 'corporate-pro',
    name: 'Corporate',
    description: 'Ejecutivo azul marino con barra superior de marca',
    defaultMode: 'dark',
    previewBg: 'linear-gradient(135deg, #070b14 0%, #0f2140 100%)',
    accent: '#38bdf8',
    accent2: '#818cf8',
    accent3: '#0ea5e9',
  },
  {
    id: 'emerald-glass',
    name: 'Emerald',
    description: 'Bosque esmeralda profundo con reflejos menta',
    defaultMode: 'dark',
    previewBg: 'linear-gradient(135deg, #051812 0%, #0c3528 100%)',
    accent: '#10b981',
    accent2: '#6ee7b7',
    accent3: '#059669',
  },
  {
    id: 'sunset-gradient',
    name: 'Sunset',
    description: 'Atardecer violeta y coral con contraste vibrante',
    defaultMode: 'dark',
    previewBg: 'linear-gradient(135deg, #1e1028 0%, #4a153b 100%)',
    accent: '#f43f5e',
    accent2: '#fb923c',
    accent3: '#c026d3',
  },
  {
    id: 'monochrome-ink',
    name: 'Monochrome',
    description: 'Alto contraste blanco y negro estilo revista',
    defaultMode: 'light',
    previewBg: 'linear-gradient(135deg, #ffffff 0%, #e4e4e7 100%)',
    accent: '#18181b',
    accent2: '#52525b',
    accent3: '#09090b',
  },
  {
    id: 'rose-velvet',
    name: 'Bloom',
    description: 'Editorial femenino en rosa empolvado, perla y burdeos',
    defaultMode: 'light',
    previewBg: 'linear-gradient(135deg, #fff5f7 0%, #f5dde4 100%)',
    accent: '#d45079',
    accent2: '#e7a4b5',
    accent3: '#8f2d56',
  },
  {
    id: 'steel-forge',
    name: 'Forge',
    description: 'Industrial de construcción en grafito, acero y amarillo obra',
    defaultMode: 'dark',
    previewBg: 'linear-gradient(135deg, #17181c 0%, #2a2d33 100%)',
    accent: '#eab308',
    accent2: '#facc15',
    accent3: '#a16207',
  },
  {
    id: 'terra-craft',
    name: 'Terra',
    description: 'Estilo artesanal en lino crudo, terracota y barro cocido',
    defaultMode: 'light',
    previewBg: 'linear-gradient(135deg, #f3ece1 0%, #e1cfba 100%)',
    accent: '#b45a3c',
    accent2: '#c97b5d',
    accent3: '#6e3422',
  },
];

export const VALID_TEMPLATE_IDS = TEMPLATES.map((t) => t.id);

export const RESERVED_SLUGS = new Set([
  'admin',
  'api',
  'assets',
  'cdn',
  'checkout',
  'contacto',
  'dashboard',
  'demo',
  'docs',
  'edit',
  'empresas',
  'faq',
  'favicon-ico',
  'favicon-svg',
  'help',
  'ley-de-datos',
  'login',
  'logout',
  'manifest-webmanifest',
  'media',
  'mi-tarjeta',
  'modelos',
  'new',
  'nosotros',
  'og',
  'og-vuc-png',
  'planes',
  'pricing',
  'privacidad',
  'privacy',
  'register',
  'robots-txt',
  'settings',
  'signin',
  'signup',
  'sitemap-xml',
  'solicitar',
  'soporte',
  'static',
  'status',
  'support',
  'terminos',
  'terms',
  'vcard',
  'vuc',
  'webhook',
  'www',
]);

export const PUBLIC_CACHE_CONTROL =
  'public, max-age=30, s-maxage=300, stale-while-revalidate=86400';

export function getDynamicBrandYear(storedYear?: number | null): number {
  const autoYear = Math.max(2027, new Date().getFullYear());
  return storedYear && storedYear > autoYear ? storedYear : autoYear;
}

export interface CardContact {
  type: 'phone' | 'whatsapp' | 'email' | 'location' | 'website';
  label: string;
  value: string;
  href?: string;
  action: 'copy' | 'link';
}

export interface CardSocial {
  platform:
    | 'instagram'
    | 'facebook'
    | 'linkedin'
    | 'github'
    | 'behance'
    | 'dribbble'
    | 'x'
    | 'youtube'
    | 'tiktok'
    | 'web';
  url: string;
  label?: string;
}

export interface CardTheme {
  accent: string;
  accent2: string;
  accent3: string;
}

export interface CardBank {
  holderName?: string;
  rut?: string;
  bankName?: string;
  accountType?: string;
  accountNumber?: string;
  email?: string;
}

export interface CardServiceItem {
  name: string;
  icon?: string;
  badge?: string;
  description?: string;
}

export interface CardServices {
  buttonLabel?: string;
  title?: string;
  intro?: string;
  items: CardServiceItem[];
}

export type AvatarShape = 'circle' | 'square';

export interface CardBooking {
  label: string;
  url: string;
}

export interface CardVCard {
  plan?: string;
  phone?: string;
  email?: string;
  organization?: string;
  title?: string;
  website?: string;
  address?: string;
  avatarShape?: AvatarShape;
  schedule?: string;
  booking?: CardBooking;
  leadExchange?: boolean;
  bank?: CardBank;
  services?: CardServices;
}

export interface CardRecord {
  id: number;
  slug: string;
  template: CardTemplate;
  firstName: string;
  lastName: string;
  initials: string;
  avatarUrl: string;
  role: string;
  company: string;
  bio: string;
  tags: string[];
  theme: CardTheme;
  contacts: CardContact[];
  socials: CardSocial[];
  vcard: CardVCard;
  brandName: string;
  brandYear: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CardInput {
  slug: string;
  template: CardTemplate;
  firstName: string;
  lastName: string;
  initials?: string;
  avatarUrl?: string;
  role: string;
  company?: string;
  bio: string;
  tags: string[];
  theme: CardTheme;
  contacts: CardContact[];
  socials: CardSocial[];
  vcard: CardVCard;
  brandName: string;
  brandYear: number;
  isActive: boolean;
}

interface RawCardRow {
  id: number;
  slug: string;
  template: string;
  first_name: string;
  last_name: string;
  initials: string | null;
  avatar_url: string | null;
  role: string;
  company: string | null;
  bio: string;
  tags_json: string;
  theme_json: string;
  contacts_json: string;
  socials_json: string;
  vcard_json: string;
  brand_name: string;
  brand_year: number;
  is_active: number;
  created_at: string;
  updated_at: string;
}

function safeJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function normalizeLegacyBrand(rawBrand: string | null | undefined): string {
  const trimmed = rawBrand?.trim();
  if (!trimmed || trimmed.toLowerCase() === 'cardpro.cl') {
    return 'VUC.cl';
  }
  return trimmed;
}

function mapRow(row: RawCardRow): CardRecord {
  const tpl = (
    VALID_TEMPLATE_IDS.includes(row.template as CardTemplate) ? row.template : 'lumen-dark'
  ) as CardTemplate;

  const computedInitials =
    row.initials?.trim() ||
    `${row.first_name.charAt(0)}${row.last_name.charAt(0)}`.toUpperCase();

  return {
    id: row.id,
    slug: row.slug,
    template: tpl,
    firstName: row.first_name,
    lastName: row.last_name,
    initials: computedInitials,
    avatarUrl: row.avatar_url ?? '',
    role: row.role,
    company: row.company ?? '',
    bio: row.bio,
    tags: safeJson<string[]>(row.tags_json, []),
    theme: safeJson<CardTheme>(row.theme_json, {
      accent: '#ff7a45',
      accent2: '#ffb347',
      accent3: '#e63946',
    }),
    contacts: safeJson<CardContact[]>(row.contacts_json, []),
    socials: safeJson<CardSocial[]>(row.socials_json, []),
    vcard: safeJson<CardVCard>(row.vcard_json, {}),
    brandName: normalizeLegacyBrand(row.brand_name),
    brandYear: getDynamicBrandYear(row.brand_year),
    isActive: row.is_active === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function initCardsTable(db: D1Database): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS cards (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT NOT NULL UNIQUE,
        template TEXT NOT NULL DEFAULT 'lumen-dark',
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        initials TEXT,
        avatar_url TEXT,
        role TEXT NOT NULL,
        company TEXT,
        bio TEXT NOT NULL,
        tags_json TEXT NOT NULL DEFAULT '[]',
        theme_json TEXT NOT NULL DEFAULT '{"accent":"#ff7a45","accent2":"#ffb347","accent3":"#e63946"}',
        contacts_json TEXT NOT NULL DEFAULT '[]',
        socials_json TEXT NOT NULL DEFAULT '[]',
        vcard_json TEXT NOT NULL DEFAULT '{}',
        brand_name TEXT NOT NULL DEFAULT 'VUC.cl',
        brand_year INTEGER NOT NULL DEFAULT 2027,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`
    )
    .run();
}

async function withCardsTable<T>(db: D1Database, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof Error && error.message.includes('no such table')) {
      await initCardsTable(db);
      return fn();
    }
    throw error;
  }
}

export function getDb(_locals?: App.Locals): D1Database {
  const db = env.DB;
  if (!db) {
    throw new Error('D1 binding "DB" is not configured.');
  }
  return db;
}

export function normalizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export type SlugValidationResult =
  | { ok: true; slug: string }
  | { ok: false; error: string };

export async function validateCardSlug(
  db: D1Database,
  rawSlug: string,
  excludeId?: number
): Promise<SlugValidationResult> {
  const slug = normalizeSlug(rawSlug);

  if (!slug || slug.length < 2) {
    return {
      ok: false,
      error: 'El slug debe tener al menos 2 caracteres válidos (ej: camila-rojas).',
    };
  }

  if (slug.length > 60) {
    return {
      ok: false,
      error: 'El slug no puede superar los 60 caracteres.',
    };
  }

  if (RESERVED_SLUGS.has(slug) || slug.startsWith('demo-')) {
    return {
      ok: false,
      error: `El enlace "/${slug}" está reservado por el sistema. Elige otro nombre.`,
    };
  }

  const existing = await withCardsTable(db, () =>
    db.prepare('SELECT id FROM cards WHERE slug = ? LIMIT 1').bind(slug).first<{ id: number }>()
  );

  if (existing && existing.id !== excludeId) {
    return {
      ok: false,
      error: `Ya existe otra tarjeta usando el enlace "/${slug}".`,
    };
  }

  return { ok: true, slug };
}

export async function suggestDuplicateSlug(
  db: D1Database,
  sourceSlug: string
): Promise<string> {
  const cleaned = normalizeSlug(sourceSlug).replace(/-v\d+$/, '') || 'tarjeta';
  for (let i = 2; i <= 50; i++) {
    const suffix = `-v${i}`;
    const base = cleaned.slice(0, Math.max(2, 60 - suffix.length)).replace(/-+$/, '');
    const candidate = `${base}${suffix}`;
    const check = await validateCardSlug(db, candidate);
    if (check.ok) return check.slug;
  }
  const fallbackSuffix = `-${Date.now().toString(36).slice(-4)}`;
  return `${cleaned.slice(0, Math.max(2, 60 - fallbackSuffix.length))}${fallbackSuffix}`;
}

export async function listCards(db: D1Database, onlyActive = false): Promise<CardRecord[]> {
  return withCardsTable(db, async () => {
    const sql = onlyActive
      ? 'SELECT * FROM cards WHERE is_active = 1 ORDER BY id DESC'
      : 'SELECT * FROM cards ORDER BY id DESC';
    const { results } = await db.prepare(sql).all<RawCardRow>();
    return (results ?? []).map(mapRow);
  });
}

export async function getCardBySlug(db: D1Database, slug: string): Promise<CardRecord | null> {
  const normalized = normalizeSlug(slug);
  if (!normalized) return null;
  return withCardsTable(db, async () => {
    const row = await db
      .prepare('SELECT * FROM cards WHERE slug = ? LIMIT 1')
      .bind(normalized)
      .first<RawCardRow>();
    return row ? mapRow(row) : null;
  });
}

export async function getCardById(db: D1Database, id: number): Promise<CardRecord | null> {
  return withCardsTable(db, async () => {
    const row = await db
      .prepare('SELECT * FROM cards WHERE id = ? LIMIT 1')
      .bind(id)
      .first<RawCardRow>();
    return row ? mapRow(row) : null;
  });
}

export async function createCard(db: D1Database, input: CardInput): Promise<number> {
  const slug = normalizeSlug(input.slug);
  return withCardsTable(db, async () => {
    const res = await db
      .prepare(
        `INSERT INTO cards (
          slug, template, first_name, last_name, initials, avatar_url,
          role, company, bio, tags_json, theme_json, contacts_json,
          socials_json, vcard_json, brand_name, brand_year, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        slug,
        input.template,
        input.firstName.trim(),
        input.lastName.trim(),
        input.initials?.trim() || null,
        input.avatarUrl?.trim() || null,
        input.role.trim(),
        input.company?.trim() || null,
        input.bio.trim(),
        JSON.stringify(input.tags),
        JSON.stringify(input.theme),
        JSON.stringify(input.contacts),
        JSON.stringify(input.socials),
        JSON.stringify(input.vcard),
        input.brandName.trim() || 'VUC.cl',
        getDynamicBrandYear(input.brandYear),
        input.isActive ? 1 : 0
      )
      .run();

    return res.meta.last_row_id;
  });
}

export async function updateCard(db: D1Database, id: number, input: CardInput): Promise<void> {
  const slug = normalizeSlug(input.slug);
  await withCardsTable(db, async () => {
    await db
      .prepare(
        `UPDATE cards SET
          slug = ?, template = ?, first_name = ?, last_name = ?, initials = ?,
          avatar_url = ?, role = ?, company = ?, bio = ?, tags_json = ?,
          theme_json = ?, contacts_json = ?, socials_json = ?, vcard_json = ?,
          brand_name = ?, brand_year = ?, is_active = ?, updated_at = datetime('now')
        WHERE id = ?`
      )
      .bind(
        slug,
        input.template,
        input.firstName.trim(),
        input.lastName.trim(),
        input.initials?.trim() || null,
        input.avatarUrl?.trim() || null,
        input.role.trim(),
        input.company?.trim() || null,
        input.bio.trim(),
        JSON.stringify(input.tags),
        JSON.stringify(input.theme),
        JSON.stringify(input.contacts),
        JSON.stringify(input.socials),
        JSON.stringify(input.vcard),
        input.brandName.trim() || 'VUC.cl',
        getDynamicBrandYear(input.brandYear),
        input.isActive ? 1 : 0,
        id
      )
      .run();
  });
}

export async function toggleCardActive(
  db: D1Database,
  id: number,
  isActive: boolean
): Promise<void> {
  await withCardsTable(db, async () => {
    await db
      .prepare("UPDATE cards SET is_active = ?, updated_at = datetime('now') WHERE id = ?")
      .bind(isActive ? 1 : 0, id)
      .run();
  });
}

export async function deleteCard(db: D1Database, id: number): Promise<void> {
  await withCardsTable(db, async () => {
    await db.prepare('DELETE FROM cards WHERE id = ?').bind(id).run();
  });
}
