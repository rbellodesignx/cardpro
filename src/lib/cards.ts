import { env } from 'cloudflare:workers';

export type CardTemplate =
  | 'lumen-dark'
  | 'minimal-light'
  | 'corporate-pro'
  | 'emerald-glass'
  | 'sunset-gradient'
  | 'monochrome-ink';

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
    name: 'Lumen Dark',
    description: 'Glassmorphism oscuro atmosférico con acentos cálidos',
    defaultMode: 'dark',
    previewBg: 'linear-gradient(135deg, #16131d 0%, #2a1814 100%)',
    accent: '#ff7a45',
    accent2: '#ffb347',
    accent3: '#e63946',
  },
  {
    id: 'minimal-light',
    name: 'Minimal Light',
    description: 'Editorial claro y limpio, ideal para profesionales',
    defaultMode: 'light',
    previewBg: 'linear-gradient(135deg, #f8f6f1 0%, #e7e1d4 100%)',
    accent: '#d97706',
    accent2: '#f59e0b',
    accent3: '#b45309',
  },
  {
    id: 'corporate-pro',
    name: 'Corporate Pro',
    description: 'Ejecutivo azul marino con barra superior de marca',
    defaultMode: 'dark',
    previewBg: 'linear-gradient(135deg, #070b14 0%, #0f2140 100%)',
    accent: '#38bdf8',
    accent2: '#818cf8',
    accent3: '#0ea5e9',
  },
  {
    id: 'emerald-glass',
    name: 'Emerald Glass',
    description: 'Bosque esmeralda profundo con reflejos menta',
    defaultMode: 'dark',
    previewBg: 'linear-gradient(135deg, #051812 0%, #0c3528 100%)',
    accent: '#10b981',
    accent2: '#6ee7b7',
    accent3: '#059669',
  },
  {
    id: 'sunset-gradient',
    name: 'Sunset Editorial',
    description: 'Atardecer violeta y coral con contraste vibrante',
    defaultMode: 'dark',
    previewBg: 'linear-gradient(135deg, #1e1028 0%, #4a153b 100%)',
    accent: '#f43f5e',
    accent2: '#fb923c',
    accent3: '#c026d3',
  },
  {
    id: 'monochrome-ink',
    name: 'Monochrome Ink',
    description: 'Alto contraste blanco y negro estilo revista',
    defaultMode: 'light',
    previewBg: 'linear-gradient(135deg, #ffffff 0%, #e4e4e7 100%)',
    accent: '#18181b',
    accent2: '#52525b',
    accent3: '#09090b',
  },
];

export const VALID_TEMPLATE_IDS = TEMPLATES.map((t) => t.id);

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

export interface CardVCard {
  phone?: string;
  email?: string;
  organization?: string;
  title?: string;
  website?: string;
  address?: string;
  bank?: CardBank;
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
    brandName: row.brand_name || 'CardPro.cl',
    brandYear: row.brand_year || 2027,
    isActive: row.is_active === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

let schemaReady: Promise<void> | null = null;

export async function ensureSchema(db: D1Database): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await db.prepare(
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
          brand_name TEXT NOT NULL DEFAULT 'CardPro.cl',
          brand_year INTEGER NOT NULL DEFAULT 2026,
          is_active INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        )`
      ).run();
    })();
  }
  return schemaReady;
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

export async function listCards(db: D1Database, onlyActive = false): Promise<CardRecord[]> {
  await ensureSchema(db);
  const sql = onlyActive
    ? 'SELECT * FROM cards WHERE is_active = 1 ORDER BY id DESC'
    : 'SELECT * FROM cards ORDER BY id DESC';
  const { results } = await db.prepare(sql).all<RawCardRow>();
  return (results ?? []).map(mapRow);
}

export async function getCardBySlug(db: D1Database, slug: string): Promise<CardRecord | null> {
  await ensureSchema(db);
  const row = await db
    .prepare('SELECT * FROM cards WHERE slug = ? LIMIT 1')
    .bind(slug)
    .first<RawCardRow>();
  return row ? mapRow(row) : null;
}

export async function getCardById(db: D1Database, id: number): Promise<CardRecord | null> {
  await ensureSchema(db);
  const row = await db
    .prepare('SELECT * FROM cards WHERE id = ? LIMIT 1')
    .bind(id)
    .first<RawCardRow>();
  return row ? mapRow(row) : null;
}

export async function createCard(db: D1Database, input: CardInput): Promise<number> {
  await ensureSchema(db);
  const slug = normalizeSlug(input.slug);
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
      input.brandName.trim() || 'CardPro.cl',
      input.brandYear || 2026,
      input.isActive ? 1 : 0
    )
    .run();

  return res.meta.last_row_id;
}

export async function updateCard(db: D1Database, id: number, input: CardInput): Promise<void> {
  const slug = normalizeSlug(input.slug);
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
      input.brandName.trim() || 'CardPro.cl',
      input.brandYear || 2026,
      input.isActive ? 1 : 0,
      id
    )
    .run();
}

export async function toggleCardActive(db: D1Database, id: number, isActive: boolean): Promise<void> {
  await db
    .prepare("UPDATE cards SET is_active = ?, updated_at = datetime('now') WHERE id = ?")
    .bind(isActive ? 1 : 0, id)
    .run();
}

export async function deleteCard(db: D1Database, id: number): Promise<void> {
  await db.prepare('DELETE FROM cards WHERE id = ?').bind(id).run();
}
