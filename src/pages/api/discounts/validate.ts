import type { APIRoute } from 'astro';
import { getDb } from '../../../lib/cards';
import { validateDiscountForOrder } from '../../../lib/discounts';

export const GET: APIRoute = async ({ url, locals }) => {
  try {
    const code = url.searchParams.get('code') ?? '';
    const plan = url.searchParams.get('plan') ?? 'pro';
    const modalidad = url.searchParams.get('modalidad') === 'unico' ? 'unico' : 'anual';

    const db = getDb(locals);
    const result = await validateDiscountForOrder(db, code, plan, modalidad);

    if (!result.ok) {
      return Response.json({ ok: false, error: result.error }, { status: 400 });
    }

    return Response.json({
      ok: true,
      code: result.record.code,
      discountType: result.record.discountType,
      discountValue: result.record.discountValue,
      originalPrice: result.originalPrice,
      discountAmount: result.discountAmount,
      finalPrice: result.finalPrice,
      label: result.label,
    });
  } catch {
    return Response.json(
      { ok: false, error: 'No se pudo validar el código en este momento.' },
      { status: 500 }
    );
  }
};
