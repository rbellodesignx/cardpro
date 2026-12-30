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
  '[{"type":"whatsapp","label":"WhatsApp","value":"+56 9 8765 4321","href":"https://wa.me/56987654321","action":"link"},{"type":"email","label":"Email","value":"andres@studiolumen.cl","action":"copy"},{"type":"location","label":"Estudio","value":"Providencia, Santiago","href":"https://maps.google.com/?q=Providencia+Santiago","action":"link"}]',
  '[{"platform":"instagram","url":"https://instagram.com","label":"Instagram"},{"platform":"behance","url":"https://behance.net","label":"Behance"},{"platform":"dribbble","url":"https://dribbble.com","label":"Dribbble"},{"platform":"linkedin","url":"https://linkedin.com","label":"LinkedIn"},{"platform":"github","url":"https://github.com","label":"GitHub"}]',
  '{"phone":"+56 9 8765 4321","email":"andres@studiolumen.cl","organization":"Studio Lumen","title":"Director Creativo","website":"https://vuc.cl/andres-vega","address":"Providencia, Santiago"}',
  'VUC.cl',
  2027,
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
  '[{"platform":"linkedin","url":"https://linkedin.com","label":"LinkedIn"},{"platform":"instagram","url":"https://instagram.com","label":"Instagram"},{"platform":"web","url":"https://vuc.cl","label":"Sitio Web"}]',
  '{"phone":"+56 9 8765 4321","email":"juanito@nortesur.cl","organization":"Norte Sur SpA","title":"Consultor Comercial","website":"https://vuc.cl/juanito-perez"}',
  'VUC.cl',
  2027,
  1
);
