import {
  getDynamicBrandYear,
  VALID_TEMPLATE_IDS,
  type AvatarShape,
  type CardContact,
  type CardInput,
  type CardServiceItem,
  type CardSocial,
  type CardTemplate,
} from './cards';

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function str(form: FormData, key: string, fallback = ''): string {
  const val = form.get(key);
  return typeof val === 'string' ? val.trim() : fallback;
}

function sanitizeHexColor(raw: string, fallback: string): string {
  return HEX_COLOR_RE.test(raw) ? raw.toLowerCase() : fallback;
}

function sanitizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:')
  ) {
    return '';
  }

  if (
    lower.startsWith('https://') ||
    lower.startsWith('http://') ||
    lower.startsWith('mailto:') ||
    lower.startsWith('tel:')
  ) {
    return trimmed;
  }

  return `https://${trimmed}`;
}

function sanitizeAvatarUrl(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/media/avatars/')) return trimmed;
  if (trimmed.startsWith('data:image/')) return trimmed;
  const safe = sanitizeUrl(trimmed);
  return safe.startsWith('https://') || safe.startsWith('http://') ? safe : undefined;
}

function buildAutoContactHref(type: CardContact['type'], value: string): string {
  if (type === 'whatsapp') {
    const digits = value.replace(/[^\d]/g, '');
    return digits ? `https://wa.me/${digits}` : '';
  }
  if (type === 'phone') {
    const tel = value.replace(/[^\d+]/g, '');
    return tel ? `tel:${tel}` : '';
  }
  if (type === 'email') {
    return value.includes('@') ? `mailto:${value}` : '';
  }
  if (type === 'website') {
    return sanitizeUrl(value);
  }
  return '';
}

function capitalizeWords(text: string): string {
  if (!text) return '';
  return text
    .split(/\s+/)
    .map((word) => {
      if (!word) return '';
      return word.charAt(0).toLocaleUpperCase('es') + word.slice(1);
    })
    .join(' ');
}

function capitalizeSentence(text: string): string {
  if (!text) return '';
  return text.charAt(0).toLocaleUpperCase('es') + text.slice(1);
}

export function parseCardForm(form: FormData): CardInput {
  const rawTemplate = str(form, 'template', 'lumen-dark');
  const template: CardTemplate = VALID_TEMPLATE_IDS.includes(rawTemplate as CardTemplate)
    ? (rawTemplate as CardTemplate)
    : 'lumen-dark';

  const firstName = capitalizeWords(str(form, 'firstName'));
  const lastName = capitalizeWords(str(form, 'lastName'));
  const role = capitalizeWords(str(form, 'role'));
  const company = capitalizeWords(str(form, 'company'));
  const bio = capitalizeSentence(str(form, 'bio'));
  const initials = str(form, 'initials').toUpperCase();

  const tags = str(form, 'tags')
    .split(',')
    .map((t) => capitalizeWords(t.trim()))
    .filter(Boolean);

  const cTypes = form.getAll('contact_type');
  const cLabels = form.getAll('contact_label');
  const cValues = form.getAll('contact_value');
  const cHrefs = form.getAll('contact_href');
  const cActions = form.getAll('contact_action');

  const contacts: CardContact[] = [];
  for (let i = 0; i < cValues.length; i++) {
    const value = String(cValues[i] ?? '').trim();
    const label = capitalizeWords(String(cLabels[i] ?? '').trim());
    if (!value || !label) continue;
    const type = String(cTypes[i] ?? 'phone') as CardContact['type'];
    const action = (String(cActions[i] ?? 'link') === 'copy' ? 'copy' : 'link') as 'copy' | 'link';
    const rawHref = String(cHrefs[i] ?? '').trim();
    const safeHref = rawHref
      ? sanitizeUrl(rawHref)
      : action === 'link'
        ? buildAutoContactHref(type, value)
        : '';

    contacts.push({
      type,
      label,
      value,
      href: safeHref || undefined,
      action,
    });
  }

  const sPlatforms = form.getAll('social_platform');
  const sUrls = form.getAll('social_url');
  const sLabels = form.getAll('social_label');

  const socials: CardSocial[] = [];
  for (let i = 0; i < sUrls.length; i++) {
    const safeUrl = sanitizeUrl(String(sUrls[i] ?? ''));
    if (!safeUrl) continue;
    const platform = String(sPlatforms[i] ?? 'web') as CardSocial['platform'];
    const label = capitalizeWords(String(sLabels[i] ?? '').trim());
    socials.push({
      platform,
      url: safeUrl,
      label: label || undefined,
    });
  }

  const rawPlan = str(form, 'cardPlan', 'pro');
  const validPlanIds = ['gratis', 'start', 'pro', 'duo', 'comercio', 'empresas'];
  const plan = validPlanIds.includes(rawPlan) ? rawPlan : 'pro';
  const isStartPlan = plan === 'start';

  const avatarShape: AvatarShape =
    str(form, 'avatarShape') === 'square' ? 'square' : 'circle';
  const schedule = isStartPlan ? '' : capitalizeSentence(str(form, 'schedule'));
  const bookingLabel = isStartPlan ? '' : capitalizeSentence(str(form, 'booking_label'));
  const bookingUrlRaw = isStartPlan ? '' : str(form, 'booking_url');
  const bookingUrl = bookingUrlRaw ? sanitizeUrl(bookingUrlRaw) : '';
  const hasBooking = !isStartPlan && Boolean(bookingUrl);
  const leadExchange = isStartPlan ? false : form.get('leadExchange') === 'on';

  const vcardOrg = capitalizeWords(str(form, 'vcard_org')) || company || undefined;
  const vcardTitle = capitalizeWords(str(form, 'vcard_title')) || role || undefined;
  const vcardWebsiteRaw = str(form, 'vcard_website');
  const vcardWebsite = vcardWebsiteRaw ? sanitizeUrl(vcardWebsiteRaw) : undefined;

  const bankHolder = capitalizeWords(str(form, 'bank_holder'));
  const bankRut = str(form, 'bank_rut').toUpperCase();
  const bankName = capitalizeWords(str(form, 'bank_name'));
  const bankType = capitalizeWords(str(form, 'bank_type'));
  const bankNumber = str(form, 'bank_number');
  const bankEmail = str(form, 'bank_email');

  const hasBank = !isStartPlan && Boolean(bankRut || bankNumber);

  const servicesButtonLabel = capitalizeSentence(str(form, 'services_button_label'));
  const servicesTitle = capitalizeSentence(str(form, 'services_title'));
  const servicesIntro = capitalizeSentence(str(form, 'services_intro'));
  const serviceIcons = form.getAll('service_icon');
  const serviceNames = form.getAll('service_name');
  const serviceBadges = form.getAll('service_badge');

  const serviceItems: CardServiceItem[] = [];
  if (!isStartPlan) {
    for (let i = 0; i < serviceNames.length; i++) {
      const name = capitalizeSentence(String(serviceNames[i] ?? '').trim());
      const icon = String(serviceIcons[i] ?? 'fa-briefcase').trim() || 'fa-briefcase';
      const badge = String(serviceBadges[i] ?? '').trim();
      if (!name) continue;
      serviceItems.push({
        name,
        icon,
        badge: badge || undefined,
      });
    }
  }

  const hasServices = !isStartPlan && serviceItems.length > 0;

  return {
    slug: str(form, 'slug'),
    template,
    firstName,
    lastName,
    initials: initials || undefined,
    avatarUrl: sanitizeAvatarUrl(str(form, 'avatarUrl')),
    role,
    company: company || undefined,
    bio,
    tags,
    theme: {
      accent: sanitizeHexColor(str(form, 'accent', '#ff7a45'), '#ff7a45'),
      accent2: sanitizeHexColor(str(form, 'accent2', '#ffb347'), '#ffb347'),
      accent3: sanitizeHexColor(str(form, 'accent3', '#e63946'), '#e63946'),
    },
    contacts,
    socials,
    vcard: {
      plan,
      phone: str(form, 'vcard_phone') || undefined,
      email: str(form, 'vcard_email') || undefined,
      organization: vcardOrg,
      title: vcardTitle,
      website: vcardWebsite || undefined,
      address: capitalizeSentence(str(form, 'vcard_address')) || undefined,
      avatarShape,
      schedule: schedule || undefined,
      booking: hasBooking
        ? {
            label: bookingLabel || 'Agendar hora',
            url: bookingUrl,
          }
        : undefined,
      leadExchange,
      bank: hasBank
        ? {
            holderName: bankHolder || undefined,
            rut: bankRut || undefined,
            bankName: bankName || undefined,
            accountType: bankType || undefined,
            accountNumber: bankNumber || undefined,
            email: bankEmail || undefined,
          }
        : undefined,
      services: hasServices
        ? {
            buttonLabel: servicesButtonLabel || undefined,
            title: servicesTitle || undefined,
            intro: servicesIntro || undefined,
            items: serviceItems,
          }
        : undefined,
    },
    brandName: str(form, 'brandName', 'VUC.cl'),
    brandYear: getDynamicBrandYear(Number(str(form, 'brandYear'))),
    isActive: form.get('isActive') === 'on',
  };
}
