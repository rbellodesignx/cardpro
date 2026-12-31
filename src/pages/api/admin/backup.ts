import type { APIRoute } from 'astro';
import { isAuthenticated } from '../../../lib/auth';
import { getDb, listCards } from '../../../lib/cards';
import { listClients, listSubscriptionsMap } from '../../../lib/clients';
import { listDiscountCodes } from '../../../lib/discounts';
import { listCardRequests } from '../../../lib/requests';
import { getSiteSettings } from '../../../lib/settings';

export const GET: APIRoute = async ({ request, locals }) => {
  if (!(await isAuthenticated(request, locals))) {
    return Response.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const db = getDb(locals);
    const [cards, clients, subsMap, requests, discounts, settings] = await Promise.all([
      listCards(db, false),
      listClients(db),
      listSubscriptionsMap(db),
      listCardRequests(db),
      listDiscountCodes(db),
      getSiteSettings(db),
    ]);

    const payload = {
      exportedAt: new Date().toISOString(),
      brand: 'VUC.cl',
      counts: {
        cards: cards.length,
        clients: clients.length,
        subscriptions: subsMap.size,
        requests: requests.length,
        discountCodes: discounts.length,
      },
      cards,
      clients,
      subscriptions: Array.from(subsMap.values()),
      requests,
      discountCodes: discounts,
      siteSettings: settings,
    };

    const dateStr = new Date().toISOString().slice(0, 10);
    return new Response(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="vuc-backup-${dateStr}.json"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error desconocido';
    return Response.json({ error: message }, { status: 500 });
  }
};
