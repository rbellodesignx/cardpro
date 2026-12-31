import type { APIRoute } from 'astro';
import { getDb, normalizeSlug, VALID_TEMPLATE_IDS } from '../../lib/cards';
import { incrementDiscountUse, validateDiscountForOrder } from '../../lib/discounts';
import { createCardRequest } from '../../lib/requests';
import { formatClp, VISIBLE_PRICING_PLANS } from '../../lib/site-data';

const VALID_PLAN_IDS = new Set(VISIBLE_PRICING_PLANS.map((p) => p.id));
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const form = await request.formData();

    // Campo honeypot anti-spam (si viene relleno por bot, responder ok silenciosamente)
    const websiteTrap = String(form.get('website_hp') ?? '').trim();
    if (websiteTrap) {
      return Response.json({ ok: true, id: 0 });
    }

    const rawPlan = String(form.get('plan') ?? 'pro').trim();
    const plan = VALID_PLAN_IDS.has(rawPlan) ? rawPlan : 'pro';
    const modalidad = String(form.get('modalidad') ?? 'anual') === 'unico' ? 'unico' : 'anual';

    const rawTemplate = String(form.get('template') ?? 'lumen-dark').trim();
    const template = VALID_TEMPLATE_IDS.includes(rawTemplate as never)
      ? rawTemplate
      : 'lumen-dark';

    const fullName = String(form.get('fullName') ?? '').trim().slice(0, 120);
    const role = String(form.get('role') ?? '').trim().slice(0, 120);
    const company = String(form.get('company') ?? '').trim().slice(0, 120);
    const email = String(form.get('email') ?? '').trim().slice(0, 150);
    const phone = String(form.get('phone') ?? '').trim().slice(0, 40);
    const desiredSlug = normalizeSlug(String(form.get('desiredSlug') ?? '').trim()).slice(0, 60);
    const billingType = String(form.get('billingType') ?? 'boleta') === 'factura' ? 'factura' : 'boleta';
    const couponRaw = String(form.get('couponCode') ?? '').trim();
    let notes = String(form.get('notes') ?? '').trim().slice(0, 1200);
    const consentAccepted = form.get('consent') === 'on' || form.get('consent') === 'true';

    if (!fullName || !role || !phone || !email) {
      return Response.json(
        { error: 'Completa tu nombre, cargo, WhatsApp/teléfono y correo.' },
        { status: 400 }
      );
    }

    if (!EMAIL_RE.test(email)) {
      return Response.json({ error: 'Ingresa un correo electrónico válido.' }, { status: 400 });
    }

    if (!consentAccepted) {
      return Response.json(
        { error: 'Debes aceptar la Política de Privacidad y Ley de Datos para enviar tu solicitud.' },
        { status: 400 }
      );
    }

    const db = getDb(locals);
    let appliedCoupon: { code: string; label: string; finalPrice: number } | null = null;

    if (couponRaw) {
      const check = await validateDiscountForOrder(db, couponRaw, plan, modalidad);
      if (check.ok) {
        appliedCoupon = {
          code: check.record.code,
          label: check.label,
          finalPrice: check.finalPrice,
        };
        const couponTag = `[Cupón: ${check.record.code} · ${check.label} · Total ${formatClp(check.finalPrice)}]`;
        notes = notes ? `${couponTag} ${notes}` : couponTag;
        await incrementDiscountUse(db, check.record.id);
      }
    }

    const id = await createCardRequest(db, {
      plan,
      template,
      fullName,
      role,
      company: company || undefined,
      email,
      phone,
      desiredSlug: desiredSlug || undefined,
      billingType,
      notes: notes || undefined,
      consentAccepted: true,
    });

    return Response.json({ ok: true, id, coupon: appliedCoupon });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error desconocido';
    console.error(JSON.stringify({ message: 'card_request_failed', error: message }));
    return Response.json(
      { error: 'No se pudo registrar la solicitud. Intenta enviarnos un WhatsApp directo.' },
      { status: 500 }
    );
  }
};
