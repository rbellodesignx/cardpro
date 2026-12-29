import {
  VALID_TEMPLATE_IDS,
  type CardContact,
  type CardInput,
  type CardSocial,
  type CardTemplate,
} from './cards';

function str(form: FormData, key: string, fallback = ''): string {
  const val = form.get(key);
  return typeof val === 'string' ? val.trim() : fallback;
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
    const href = String(cHrefs[i] ?? '').trim();
    const action = (String(cActions[i] ?? 'link') === 'copy' ? 'copy' : 'link') as 'copy' | 'link';
    contacts.push({
      type,
      label,
      value,
      href: href || undefined,
      action,
    });
  }

  const sPlatforms = form.getAll('social_platform');
  const sUrls = form.getAll('social_url');
  const sLabels = form.getAll('social_label');

  const socials: CardSocial[] = [];
  for (let i = 0; i < sUrls.length; i++) {
    const url = String(sUrls[i] ?? '').trim();
    if (!url) continue;
    const platform = String(sPlatforms[i] ?? 'web') as CardSocial['platform'];
    const label = capitalizeWords(String(sLabels[i] ?? '').trim());
    socials.push({
      platform,
      url,
      label: label || undefined,
    });
  }

  const vcardOrg = capitalizeWords(str(form, 'vcard_org')) || company || undefined;
  const vcardTitle = capitalizeWords(str(form, 'vcard_title')) || role || undefined;

  const bankHolder = capitalizeWords(str(form, 'bank_holder'));
  const bankRut = str(form, 'bank_rut').toUpperCase();
  const bankName = capitalizeWords(str(form, 'bank_name'));
  const bankType = capitalizeWords(str(form, 'bank_type'));
  const bankNumber = str(form, 'bank_number');
  const bankEmail = str(form, 'bank_email');

  const hasBank = Boolean(bankHolder || bankRut || bankName || bankType || bankNumber || bankEmail);

  return {
    slug: str(form, 'slug'),
    template,
    firstName,
    lastName,
    initials: initials || undefined,
    avatarUrl: str(form, 'avatarUrl') || undefined,
    role,
    company: company || undefined,
    bio,
    tags,
    theme: {
      accent: str(form, 'accent', '#ff7a45'),
      accent2: str(form, 'accent2', '#ffb347'),
      accent3: str(form, 'accent3', '#e63946'),
    },
    contacts,
    socials,
    vcard: {
      phone: str(form, 'vcard_phone') || undefined,
      email: str(form, 'vcard_email') || undefined,
      organization: vcardOrg,
      title: vcardTitle,
      website: str(form, 'vcard_website') || undefined,
      address: capitalizeSentence(str(form, 'vcard_address')) || undefined,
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
    },
    brandName: str(form, 'brandName', 'CardPro.cl'),
    brandYear: Number(str(form, 'brandYear', '2027')) || 2027,
    isActive: form.get('isActive') === 'on',
  };
}
