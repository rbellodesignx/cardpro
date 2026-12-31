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
