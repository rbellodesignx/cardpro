import { defineMiddleware } from 'astro:middleware';

export const onRequest = defineMiddleware(async (context, next) => {
  const url = new URL(context.request.url);

  // Redirección canónica 301: www.vuc.cl -> vuc.cl
  if (url.hostname.toLowerCase() === 'www.vuc.cl') {
    url.hostname = 'vuc.cl';
    url.protocol = 'https:';
    return Response.redirect(url.toString(), 301);
  }

  const response = await next();

  // Preservar intactas las respuestas de redirección (Set-Cookie de login/logout)
  if (response.status >= 300 && response.status < 400) {
    return response;
  }

  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (url.pathname.startsWith('/admin')) {
    headers.set('Cache-Control', 'private, no-store');
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
});
