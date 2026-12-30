import type { APIRoute } from 'astro';
import { isAuthenticated, verifySameOrigin } from '../../../lib/auth';
import { getCardById, getDb } from '../../../lib/cards';
import { saveCardOgImage } from '../../../lib/og-store';

export const POST: APIRoute = async ({ request, locals }) => {
  if (!verifySameOrigin(request)) {
    return Response.json({ error: 'Solicitud inválida (CSRF).' }, { status: 403 });
  }

  if (!(await isAuthenticated(request, locals))) {
    return Response.json({ error: 'No autorizado.' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      cardId?: number;
      imageDataUrl?: string;
    };

    const cardId = Number(body.cardId);
    const imageDataUrl = String(body.imageDataUrl ?? '');

    if (!Number.isFinite(cardId) || cardId <= 0 || !imageDataUrl) {
      return Response.json({ error: 'Datos incompletos.' }, { status: 400 });
    }

    const db = getDb(locals);
    const card = await getCardById(db, cardId);
    if (!card) {
      return Response.json({ error: 'Tarjeta no encontrada.' }, { status: 404 });
    }

    const saved = await saveCardOgImage(db, card.id, card.slug, imageDataUrl);
    if (!saved) {
      return Response.json(
        { error: 'Imagen OG inválida o demasiado grande.' },
        { status: 400 }
      );
    }

    return Response.json({ ok: true, slug: card.slug });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error desconocido';
    console.error(JSON.stringify({ message: 'og_save_failed', error: message }));
    return Response.json({ error: 'No se pudo guardar la imagen OG.' }, { status: 500 });
  }
};
