import type { APIRoute } from 'astro';
import { getMediaBucket } from '../../lib/media';

export const GET: APIRoute = async ({ params, request }) => {
  const key = params.key?.trim();
  if (!key || key.includes('..') || !key.startsWith('avatars/')) {
    return new Response('Not found', { status: 404 });
  }

  const bucket = getMediaBucket();
  if (!bucket) {
    return new Response('Media storage unavailable', { status: 503 });
  }

  const object = await bucket.get(key);
  if (!object) {
    return new Response('Not found', { status: 404 });
  }

  const ifNoneMatch = request.headers.get('if-none-match');
  if (ifNoneMatch && ifNoneMatch === object.httpEtag) {
    return new Response(null, {
      status: 304,
      headers: {
        ETag: object.httpEtag,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('ETag', object.httpEtag);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'image/webp');
  }

  return new Response(object.body, {
    status: 200,
    headers,
  });
};
