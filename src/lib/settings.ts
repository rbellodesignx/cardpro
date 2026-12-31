export interface SiteFeature {
  icon: string;
  title: string;
  description: string;
}

export interface SiteSettings {
  featuresTitle: string;
  features: SiteFeature[];
  ctaLabel: string;
  whatsappNumber: string;
  whatsappMessage: string;
}

export const DEFAULT_FEATURES: SiteFeature[] = [
  {
    icon: 'fa-bolt',
    title: 'Catálogo cotizable en WhatsApp',
    description: 'Tus clientes marcan los servicios que necesitan y te envían la cotización lista en un toque.',
  },
  {
    icon: 'fa-address-card',
    title: 'Contacto a agenda e intercambio',
    description: 'Descarga directa a contactos (.vcf) y formulario rápido para que tus prospectos te dejen sus datos.',
  },
  {
    icon: 'fa-qrcode',
    title: 'QR Dual y Transferencia',
    description: 'Comparte tu enlace corto vuc.cl por QR o link directo y entrega tus datos bancarios copiables sin errores.',
  },
  {
    icon: 'fa-wand-magic-sparkles',
    title: 'Adaptable a cualquier rubro',
    description: 'Foto o logo corporativo, horario de atención, colores de marca y actualización instantánea.',
  },
];

export const DEFAULT_SETTINGS: SiteSettings = {
  featuresTitle: '¿Por qué elegir una tarjeta digital VUC?',
  features: DEFAULT_FEATURES,
  ctaLabel: 'Solicitar mi tarjeta VUC',
  whatsappNumber: '+56985460637',
  whatsappMessage: 'Hola, quiero solicitar mi tarjeta digital en VUC.cl',
};

async function initSettingsTable(db: D1Database): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS site_settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        features_title TEXT NOT NULL DEFAULT '¿Por qué elegir una tarjeta digital VUC?',
        features_json TEXT NOT NULL DEFAULT '[]',
        cta_label TEXT NOT NULL DEFAULT 'Solicitar mi tarjeta VUC',
        whatsapp_number TEXT NOT NULL DEFAULT '+56985460637',
        whatsapp_message TEXT NOT NULL DEFAULT 'Hola, quiero solicitar mi tarjeta digital en VUC.cl',
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`
    )
    .run();
}

async function withSettingsTable<T>(db: D1Database, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof Error && error.message.includes('no such table')) {
      await initSettingsTable(db);
      return fn();
    }
    throw error;
  }
}

interface RawSettingsRow {
  features_title: string;
  features_json: string;
  cta_label: string;
  whatsapp_number: string;
  whatsapp_message: string;
}

export async function getSiteSettings(db: D1Database): Promise<SiteSettings> {
  const row = await withSettingsTable(db, () =>
    db.prepare('SELECT * FROM site_settings WHERE id = 1 LIMIT 1').first<RawSettingsRow>()
  );

  if (!row) {
    return DEFAULT_SETTINGS;
  }

  let features = DEFAULT_FEATURES;
  try {
    const parsed = JSON.parse(row.features_json) as SiteFeature[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      features = parsed;
    }
  } catch {
    features = DEFAULT_FEATURES;
  }

  const normalizedMessage = (row.whatsapp_message || DEFAULT_SETTINGS.whatsappMessage).replace(
    /CardPro/gi,
    'VUC.cl'
  );

  return {
    featuresTitle: row.features_title || DEFAULT_SETTINGS.featuresTitle,
    features,
    ctaLabel: row.cta_label || DEFAULT_SETTINGS.ctaLabel,
    whatsappNumber: row.whatsapp_number || DEFAULT_SETTINGS.whatsappNumber,
    whatsappMessage: normalizedMessage,
  };
}

export async function saveSiteSettings(db: D1Database, input: SiteSettings): Promise<void> {
  await withSettingsTable(db, async () => {
    await db
      .prepare(
        `INSERT INTO site_settings (id, features_title, features_json, cta_label, whatsapp_number, whatsapp_message, updated_at)
         VALUES (1, ?, ?, ?, ?, ?, datetime('now'))
         ON CONFLICT(id) DO UPDATE SET
           features_title = excluded.features_title,
           features_json = excluded.features_json,
           cta_label = excluded.cta_label,
           whatsapp_number = excluded.whatsapp_number,
           whatsapp_message = excluded.whatsapp_message,
           updated_at = datetime('now')`
      )
      .bind(
        input.featuresTitle.trim() || DEFAULT_SETTINGS.featuresTitle,
        JSON.stringify(input.features),
        input.ctaLabel.trim() || DEFAULT_SETTINGS.ctaLabel,
        input.whatsappNumber.trim() || DEFAULT_SETTINGS.whatsappNumber,
        input.whatsappMessage.trim() || DEFAULT_SETTINGS.whatsappMessage
      )
      .run();
  });
}

export function buildWhatsappHref(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  const text = encodeURIComponent(message || '');
  return `https://wa.me/${digits}${text ? `?text=${text}` : ''}`;
}
