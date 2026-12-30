import type { APIRoute } from 'astro';
import { getDb, normalizeSlug } from '../../lib/cards';
import { base64ToUint8Array, getCardOgImage } from '../../lib/og-store';

export const GET: APIRoute = async ({ params, request, url }) => {
  const rawFile = params.file?.trim() ?? '';
  const slugPart = rawFile.replace(/\.(jpe?g|png)$/i, '');
  const slug = normalizeSlug(slugPart);

  if (!slug) {
    return Response.redirect(new URL('/og-vuc.png', url).toString(), 302);
  }

  const db = getDb();
  const og = await getCardOgImage(db, slug);

  if (!og) {
    return Response.redirect(new URL('/og-vuc.png', url).toString(), 302);
  }

  const etag = `"og-${og.cardId}-${og.version}"`;
  const ifNoneMatch = request.headers.get('if-none-match');
  if (ifNoneMatch && ifNoneMatch === etag) {
    return new Response(null, {
      status: 304,
      headers: {
        ETag: etag,
        'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800',
      },
    });
  }

  const bytes = base64ToUint8Array(og.base64Data);
  const bodyBuffer = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength
  ) as ArrayBuffer;

  return new Response(bodyBuffer, {
    status: 200,
    headers: {
      'Content-Type': og.contentType,
      'Content-Length': String(bytes.byteLength),
      ETag: etag,
      'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800',
    },
  });
};
