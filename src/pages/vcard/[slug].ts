import type { APIRoute } from 'astro';
import { getCardBySlug, getDb, PUBLIC_CACHE_CONTROL, TEMPLATES } from '../../lib/cards';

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

  const baseOrigin = url;

  let firstName = 'Camila';
  let lastName = 'Rojas';
  let organization = 'Soluciones Pro';
  let title = 'Consultora de Servicios';
  let phone = '+56985460637';
  let email = 'contacto@solucionespro.cl';
  let website = new URL(`/demo/${slug.replace(/^demo-/, '')}`, baseOrigin).toString();
  let address = '';
  let bio = '';
  let photoUri = '';
  let socialUrls: string[] = [];

  if (slug.startsWith('demo-')) {
    const tplId = slug.replace(/^demo-/, '');
    const tpl = TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) {
      return new Response('Not found', { status: 404 });
    }
    bio = `Tarjeta digital VUC · Plantilla ${tpl.name}`;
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
    bio = card.bio || '';

    const fallbackPhone =
      card.contacts.find((c) => c.type === 'phone' || c.type === 'whatsapp')?.value ?? '';
    const fallbackEmail = card.contacts.find((c) => c.type === 'email')?.value ?? '';

    phone = card.vcard.phone || fallbackPhone;
    email = card.vcard.email || fallbackEmail;
    website = card.vcard.website || new URL(`/${card.slug}`, baseOrigin).toString();
    address = card.vcard.address || '';

    if (card.avatarUrl && !card.avatarUrl.startsWith('data:')) {
      try {
        photoUri = new URL(card.avatarUrl, baseOrigin).toString();
      } catch {
        photoUri = '';
      }
    }

    socialUrls = card.socials
      .map((s) => s.url?.trim())
      .filter((u): u is string => Boolean(u && u.startsWith('http')));
  }

  const fullName = `${firstName} ${lastName}`.trim();
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N;CHARSET=UTF-8:${escapeVcard(lastName)};${escapeVcard(firstName)};;;`,
    `FN;CHARSET=UTF-8:${escapeVcard(fullName)}`,
    organization ? `ORG;CHARSET=UTF-8:${escapeVcard(organization)}` : '',
    title ? `TITLE;CHARSET=UTF-8:${escapeVcard(title)}` : '',
    phone ? `TEL;TYPE=CELL,VOICE:${phone.replace(/[^\d+]/g, '')}` : '',
    email ? `EMAIL;TYPE=INTERNET:${email.trim()}` : '',
    website ? `URL:${website.trim()}` : '',
    ...socialUrls.map((u) => `URL:${u}`),
    address ? `ADR;CHARSET=UTF-8;TYPE=WORK:;;${escapeVcard(address)};;;;` : '',
    photoUri ? `PHOTO;VALUE=URI:${photoUri}` : '',
    bio ? `NOTE;CHARSET=UTF-8:${escapeVcard(bio)}` : '',
    'END:VCARD',
  ].filter(Boolean);

  const body = `${lines.join('\r\n')}\r\n`;

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': `attachment; filename="${slug}.vcf"`,
      'Cache-Control': PUBLIC_CACHE_CONTROL,
    },
  });
};
