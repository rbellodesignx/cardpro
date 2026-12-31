CREATE TABLE IF NOT EXISTS cards (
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
);

CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  features_title TEXT NOT NULL DEFAULT '¿Por qué elegir una tarjeta digital VUC?',
  features_json TEXT NOT NULL DEFAULT '[]',
  cta_label TEXT NOT NULL DEFAULT 'Solicitar mi tarjeta VUC',
  whatsapp_number TEXT NOT NULL DEFAULT '+56985460637',
  whatsapp_message TEXT NOT NULL DEFAULT 'Hola, quiero solicitar mi tarjeta digital en VUC.cl',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS card_og_images (
  card_id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  content_type TEXT NOT NULL DEFAULT 'image/jpeg',
  image_base64 TEXT NOT NULL,
  version TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS card_requests (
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
);

CREATE TABLE IF NOT EXISTS clients (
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
);

CREATE TABLE IF NOT EXISTS card_subscriptions (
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
);

CREATE TABLE IF NOT EXISTS card_stats_daily (
  card_id INTEGER NOT NULL,
  day TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  vcard_downloads INTEGER NOT NULL DEFAULT 0,
  wa_clicks INTEGER NOT NULL DEFAULT 0,
  qr_opens INTEGER NOT NULL DEFAULT 0,
  bank_opens INTEGER NOT NULL DEFAULT 0,
  service_quotes INTEGER NOT NULL DEFAULT 0,
  lead_submits INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (card_id, day)
);

CREATE TABLE IF NOT EXISTS discount_codes (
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
);

CREATE TABLE IF NOT EXISTS login_attempts (
  key TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
