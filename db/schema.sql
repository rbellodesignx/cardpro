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
  brand_name TEXT NOT NULL DEFAULT 'CardPro.cl',
  brand_year INTEGER NOT NULL DEFAULT 2027,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  features_title TEXT NOT NULL DEFAULT '¿Por qué elegir una Tarjeta Digital?',
  features_json TEXT NOT NULL DEFAULT '[]',
  cta_label TEXT NOT NULL DEFAULT 'Solicitar mi tarjeta por WhatsApp',
  whatsapp_number TEXT NOT NULL DEFAULT '+56 9 8765 4321',
  whatsapp_message TEXT NOT NULL DEFAULT 'Hola, quiero solicitar mi tarjeta digital CardPro',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
