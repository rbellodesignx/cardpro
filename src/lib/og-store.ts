export const MAX_OG_IMAGE_BYTES = 450 * 1024; // 450 KB máx para JPEG/PNG 1200x630

export interface OgImageMeta {
  cardId: number;
  slug: string;
  contentType: 'image/jpeg' | 'image/png';
  version: string;
}

export interface OgImageRecord extends OgImageMeta {
  base64Data: string;
}

async function initOgTable(db: D1Database): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS card_og_images (
        card_id INTEGER PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        content_type TEXT NOT NULL DEFAULT 'image/jpeg',
        image_base64 TEXT NOT NULL,
        version TEXT NOT NULL,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`
    )
    .run();
}

async function withOgTable<T>(db: D1Database, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof Error && error.message.includes('no such table')) {
      await initOgTable(db);
      return fn();
    }
    throw error;
  }
}

export function parseOgDataUrl(
  rawDataUrl: string | null | undefined
): { contentType: 'image/jpeg' | 'image/png'; base64Data: string } | null {
  if (!rawDataUrl) return null;
  const trimmed = rawDataUrl.trim();
  const match = /^data:(image\/(?:jpeg|png));base64,([A-Za-z0-9+/=]+)$/.exec(trimmed);
  if (!match) return null;

  const contentType = match[1] as 'image/jpeg' | 'image/png';
  const base64Data = match[2];
  if (!base64Data) return null;

  const approxBytes = Math.floor((base64Data.length * 3) / 4);
  if (approxBytes <= 0 || approxBytes > MAX_OG_IMAGE_BYTES) {
    return null;
  }

  return { contentType, base64Data };
}

export function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function ogExtensionForContentType(contentType: string): 'jpg' | 'png' {
  return contentType === 'image/png' ? 'png' : 'jpg';
}

export async function saveCardOgImage(
  db: D1Database,
  cardId: number,
  slug: string,
  rawDataUrl: string
): Promise<boolean> {
  const parsed = parseOgDataUrl(rawDataUrl);
  if (!parsed || !Number.isFinite(cardId) || cardId <= 0 || !slug) {
    return false;
  }

  const version = String(Date.now());

  await withOgTable(db, async () => {
    // Limpiar posible colisión si otra tarjeta vieja quedó con el mismo slug
    await db
      .prepare('DELETE FROM card_og_images WHERE slug = ? AND card_id != ?')
      .bind(slug, cardId)
      .run();

    await db
      .prepare(
        `INSERT INTO card_og_images (card_id, slug, content_type, image_base64, version, updated_at)
         VALUES (?, ?, ?, ?, ?, datetime('now'))
         ON CONFLICT(card_id) DO UPDATE SET
           slug = excluded.slug,
           content_type = excluded.content_type,
           image_base64 = excluded.image_base64,
           version = excluded.version,
           updated_at = datetime('now')`
      )
      .bind(cardId, slug, parsed.contentType, parsed.base64Data, version)
      .run();
  });

  return true;
}

export async function syncCardOgSlug(
  db: D1Database,
  cardId: number,
  newSlug: string
): Promise<void> {
  await withOgTable(db, async () => {
    await db
      .prepare('DELETE FROM card_og_images WHERE slug = ? AND card_id != ?')
      .bind(newSlug, cardId)
      .run();
    await db
      .prepare("UPDATE card_og_images SET slug = ?, updated_at = datetime('now') WHERE card_id = ?")
      .bind(newSlug, cardId)
      .run();
  });
}

export async function deleteCardOgImage(db: D1Database, cardId: number): Promise<void> {
  await withOgTable(db, async () => {
    await db.prepare('DELETE FROM card_og_images WHERE card_id = ?').bind(cardId).run();
  });
}

export async function getCardOgMeta(
  db: D1Database,
  slug: string
): Promise<OgImageMeta | null> {
  const row = await withOgTable(db, () =>
    db
      .prepare(
        'SELECT card_id, slug, content_type, version FROM card_og_images WHERE slug = ? LIMIT 1'
      )
      .bind(slug)
      .first<{
        card_id: number;
        slug: string;
        content_type: string;
        version: string;
      }>()
  );

  if (!row) return null;
  return {
    cardId: row.card_id,
    slug: row.slug,
    contentType: row.content_type === 'image/png' ? 'image/png' : 'image/jpeg',
    version: row.version,
  };
}

export async function listCardOgCardIds(db: D1Database): Promise<Set<number>> {
  const { results } = await withOgTable(db, () =>
    db.prepare('SELECT card_id FROM card_og_images').all<{ card_id: number }>()
  );
  return new Set((results ?? []).map((r) => r.card_id));
}

export async function getCardOgImage(
  db: D1Database,
  slug: string
): Promise<OgImageRecord | null> {
  const row = await withOgTable(db, () =>
    db
      .prepare(
        'SELECT card_id, slug, content_type, image_base64, version FROM card_og_images WHERE slug = ? LIMIT 1'
      )
      .bind(slug)
      .first<{
        card_id: number;
        slug: string;
        content_type: string;
        image_base64: string;
        version: string;
      }>()
  );

  if (!row) return null;
  return {
    cardId: row.card_id,
    slug: row.slug,
    contentType: row.content_type === 'image/png' ? 'image/png' : 'image/jpeg',
    base64Data: row.image_base64,
    version: row.version,
  };
}
