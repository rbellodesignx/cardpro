import type { APIRoute } from 'astro';
import { isAuthenticated, verifySameOrigin } from '../../../lib/auth';
import {
  buildAvatarObjectKey,
  detectImageMime,
  getMediaBucket,
  MAX_AVATAR_BYTES,
} from '../../../lib/media';

export const POST: APIRoute = async ({ request, locals }) => {
  if (!verifySameOrigin(request)) {
    return Response.json({ error: 'Solicitud inválida (CSRF).' }, { status: 403 });
  }

  if (!(await isAuthenticated(request, locals))) {
    return Response.json({ error: 'No autorizado.' }, { status: 401 });
  }

  const bucket = getMediaBucket();
  if (!bucket) {
    return Response.json(
      { error: 'Almacenamiento R2 (MEDIA) no disponible en este entorno.' },
      { status: 503 }
    );
  }

  try {
    const form = await request.formData();
    const file = form.get('file');

    if (!(file instanceof File)) {
      return Response.json({ error: 'No se recibió ningún archivo de imagen.' }, { status: 400 });
    }

    if (file.size <= 0 || file.size > MAX_AVATAR_BYTES) {
      return Response.json(
        { error: 'La imagen supera el límite máximo permitido (2 MB).' },
        { status: 413 }
      );
    }

    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const detectedMime = detectImageMime(bytes);
    const key = detectedMime ? buildAvatarObjectKey(detectedMime) : null;

    if (!detectedMime || !key) {
      return Response.json(
        { error: 'Formato no soportado. Usa imágenes WebP, PNG o JPG.' },
        { status: 415 }
      );
    }

    await bucket.put(key, buffer, {
      httpMetadata: {
        contentType: detectedMime,
        cacheControl: 'public, max-age=31536000, immutable',
      },
    });

    return Response.json({
      url: `/media/${key}`,
      key,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error desconocido';
    console.error(JSON.stringify({ message: 'media_upload_failed', error: message }));
    return Response.json({ error: 'No se pudo subir la imagen.' }, { status: 500 });
  }
};
