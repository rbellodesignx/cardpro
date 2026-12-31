import type { APIRoute } from 'astro';
import { incrementCardMetric, isValidMetric } from '../../lib/analytics';
import { getDb } from '../../lib/cards';

const BOT_UA_RE = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegrambot|preview/i;

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const ua = request.headers.get('user-agent') ?? '';
    if (BOT_UA_RE.test(ua)) {
      return new Response(null, { status: 204 });
    }

    const rawText = await request.text();
    if (!rawText || rawText.length > 256) {
      return new Response(null, { status: 204 });
    }

    const payload = JSON.parse(rawText) as { cardId?: unknown; metric?: unknown };
    const cardId = Number(payload.cardId);
    const metric = String(payload.metric ?? '');

    if (!Number.isFinite(cardId) || cardId <= 0 || !isValidMetric(metric)) {
      return new Response(null, { status: 204 });
    }

    const db = getDb(locals);
    await incrementCardMetric(db, cardId, metric);
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 204 });
  }
};
