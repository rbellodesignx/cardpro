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
    icon: 'fa-qrcode',
    title: 'Comparte en 1 segundo',
    description: 'Envía tu enlace directo o muestra tu código QR desde cualquier teléfono sin instalar apps.',
  },
  {
    icon: 'fa-address-card',
    title: 'Guardado directo en agenda',
    description: 'Tus clientes descargan tu contacto (.vcf) con foto, teléfono, correo y web con un solo toque.',
  },
  {
    icon: 'fa-arrows-rotate',
    title: 'Siempre actualizada',
    description: 'Si cambias de número, cargo o redes sociales, se actualiza al instante sin reimprimir papel.',
  },
  {
    icon: 'fa-wand-magic-sparkles',
    title: 'Diseño con tu marca',
    description: 'Colores, tipografía y estilo adaptados a tu identidad profesional o la de tu empresa.',
  },
];

export const DEFAULT_SETTINGS: SiteSettings = {
  featuresTitle: '¿Por qué elegir una Tarjeta Digital?',
  features: DEFAULT_FEATURES,
  ctaLabel: 'Solicitar mi tarjeta por WhatsApp',
  whatsappNumber: '+56 9 8765 4321',
  whatsappMessage: 'Hola, quiero solicitar mi tarjeta digital CardPro',
};

let settingsSchemaReady: Promise<void> | null = null;

async function ensureSettingsSchema(db: D1Database): Promise<void> {
  if (!settingsSchemaReady) {
    settingsSchemaReady = (async () => {
      await db
        .prepare(
          `CREATE TABLE IF NOT EXISTS site_settings (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            features_title TEXT NOT NULL DEFAULT '¿Por qué elegir una Tarjeta Digital?',
            features_json TEXT NOT NULL DEFAULT '[]',
            cta_label TEXT NOT NULL DEFAULT 'Solicitar mi tarjeta por WhatsApp',
            whatsapp_number TEXT NOT NULL DEFAULT '+56 9 8765 4321',
            whatsapp_message TEXT NOT NULL DEFAULT 'Hola, quiero solicitar mi tarjeta digital CardPro',
            updated_at TEXT NOT NULL DEFAULT (datetime('now'))
          )`
        )
        .run();
    })();
  }
  return settingsSchemaReady;
}

interface RawSettingsRow {
  features_title: string;
  features_json: string;
  cta_label: string;
  whatsapp_number: string;
  whatsapp_message: string;
}

export async function getSiteSettings(db: D1Database): Promise<SiteSettings> {
  await ensureSettingsSchema(db);
  const row = await db
    .prepare('SELECT * FROM site_settings WHERE id = 1 LIMIT 1')
    .first<RawSettingsRow>();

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

  return {
    featuresTitle: row.features_title || DEFAULT_SETTINGS.featuresTitle,
    features,
    ctaLabel: row.cta_label || DEFAULT_SETTINGS.ctaLabel,
    whatsappNumber: row.whatsapp_number || DEFAULT_SETTINGS.whatsappNumber,
    whatsappMessage: row.whatsapp_message || DEFAULT_SETTINGS.whatsappMessage,
  };
}

export async function saveSiteSettings(db: D1Database, input: SiteSettings): Promise<void> {
  await ensureSettingsSchema(db);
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
}

export function buildWhatsappHref(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  const text = encodeURIComponent(message || '');
  return `https://wa.me/${digits}${text ? `?text=${text}` : ''}`;
}
