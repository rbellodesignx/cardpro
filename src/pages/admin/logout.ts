import type { APIRoute } from 'astro';
import { clearSessionCookie, verifySameOrigin } from '../../lib/auth';

export const POST: APIRoute = async ({ request }) => {
  if (!verifySameOrigin(request)) {
    return new Response('Solicitud inválida', { status: 403 });
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: '/admin/login',
      'Set-Cookie': clearSessionCookie(request),
    },
  });
};
