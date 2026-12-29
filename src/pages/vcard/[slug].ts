import type { APIRoute } from 'astro';
import { getCardBySlug, getDb, TEMPLATES } from '../../lib/cards';

function escapeVcard(val: string): string {
  return val
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

export const GET: APIRoute = async ({ params, url }) => {
  const slug = params.slug;
  if (!slug) {
    return new Response('Not found', { status: 404 });
  }

  let firstName = 'Camila';
  let lastName = 'Rojas';
  let organization = 'Bello Design';
  let title = 'Directora de Marca';
  let phone = '+56985460637';
  let email = 'hola@bellodesign.cl';
  let website = new URL(`/demo/${slug.replace(/^demo-/, '')}`, url).toString();
  let address = '';

  if (slug.startsWith('demo-')) {
    const tplId = slug.replace(/^demo-/, '');
    const tpl = TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) {
      return new Response('Not found', { status: 404 });
    }
  } else {
    const db = getDb();
    const card = await getCardBySlug(db, slug);
    if (!card || !card.isActive) {
      return new Response('Not found', { status: 404 });
    }

    firstName = card.firstName;
    lastName = card.lastName;
    organization = card.vcard.organization || card.company || '';
    title = card.vcard.title || card.role;

    const fallbackPhone =
      card.contacts.find((c) => c.type === 'phone' || c.type === 'whatsapp')?.value ?? '';
    const fallbackEmail = card.contacts.find((c) => c.type === 'email')?.value ?? '';

    phone = card.vcard.phone || fallbackPhone;
    email = card.vcard.email || fallbackEmail;
    website = card.vcard.website || new URL(`/${card.slug}`, url).toString();
    address = card.vcard.address || '';
  }

  const fullName = `${firstName} ${lastName}`.trim();
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeVcard(lastName)};${escapeVcard(firstName)};;;`,
    `FN:${escapeVcard(fullName)}`,
    organization ? `ORG:${escapeVcard(organization)}` : '',
    title ? `TITLE:${escapeVcard(title)}` : '',
    phone ? `TEL;TYPE=CELL,VOICE:${phone.replace(/[^\d+]/g, '')}` : '',
    email ? `EMAIL;TYPE=INTERNET:${email.trim()}` : '',
    website ? `URL:${website.trim()}` : '',
    address ? `ADR;TYPE=WORK:;;${escapeVcard(address)};;;;` : '',
    'END:VCARD',
  ].filter(Boolean);

  const body = `${lines.join('\r\n')}\r\n`;

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': `attachment; filename="${slug}.vcf"`,
      'Cache-Control': 'no-store',
    },
  });
};
