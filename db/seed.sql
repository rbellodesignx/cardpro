INSERT OR IGNORE INTO cards (
  slug, template, first_name, last_name, initials, role, company, bio,
  tags_json, theme_json, contacts_json, socials_json, vcard_json, brand_name, brand_year, is_active
) VALUES (
  'andres-vega',
  'lumen-dark',
  'Andrés',
  'Vega',
  'AV',
  'Director Creativo',
  'Studio Lumen',
  'Diseñador de experiencias digitales. Transformo ideas en interfaces memorables con detalle y propósito.',
  '["Branding","UI/UX","Motion","3D"]',
  '{"accent":"#ff7a45","accent2":"#ffb347","accent3":"#e63946"}',
  '[{"type":"whatsapp","label":"WhatsApp","value":"+34 612 345 678","href":"https://wa.me/34612345678","action":"link"},{"type":"email","label":"Email","value":"andres@studiolumen.co","action":"copy"},{"type":"location","label":"Estudio","value":"Calle Serrano 21, Madrid","href":"https://maps.google.com/?q=Calle+Serrano+21+Madrid","action":"link"}]',
  '[{"platform":"instagram","url":"https://instagram.com","label":"Instagram"},{"platform":"behance","url":"https://behance.net","label":"Behance"},{"platform":"dribbble","url":"https://dribbble.com","label":"Dribbble"},{"platform":"linkedin","url":"https://linkedin.com","label":"LinkedIn"},{"platform":"github","url":"https://github.com","label":"GitHub"}]',
  '{"phone":"+34 612 345 678","email":"andres@studiolumen.co","organization":"Studio Lumen","title":"Director Creativo","website":"https://studiolumen.co","address":"Calle Serrano 21, Madrid"}',
  'CardPro.cl',
  2026,
  1
),
(
  'juanito-perez',
  'corporate-pro',
  'Juanito',
  'Pérez',
  'JP',
  'Consultor Comercial',
  'Norte Sur SpA',
  'Ayudo a pymes chilenas a digitalizar sus ventas con soluciones simples y medibles.',
  '["Ventas B2B","SaaS","Estrategia","Santiago"]',
  '{"accent":"#38bdf8","accent2":"#818cf8","accent3":"#0ea5e9"}',
  '[{"type":"whatsapp","label":"WhatsApp Directo","value":"+56 9 8765 4321","href":"https://wa.me/56987654321","action":"link"},{"type":"phone","label":"Teléfono","value":"+56 9 8765 4321","action":"copy"},{"type":"email","label":"Correo","value":"juanito@nortesur.cl","action":"copy"}]',
  '[{"platform":"linkedin","url":"https://linkedin.com","label":"LinkedIn"},{"platform":"instagram","url":"https://instagram.com","label":"Instagram"},{"platform":"web","url":"https://cardpro.rbellodesign.workers.dev","label":"Sitio Web"}]',
  '{"phone":"+56 9 8765 4321","email":"juanito@nortesur.cl","organization":"Norte Sur SpA","title":"Consultor Comercial","website":"https://cardpro.rbellodesign.workers.dev/juanito-perez"}',
  'CardPro.cl',
  2026,
  1
);
