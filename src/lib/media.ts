import { env } from 'cloudflare:workers';

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  'image/webp': 'webp',
  'image/png': 'png',
  'image/jpeg': 'jpg',
};

export const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB

export function getMediaBucket(): R2Bucket | null {
  const runtimeEnv = env as unknown as { MEDIA?: R2Bucket };
  return runtimeEnv.MEDIA ?? null;
}

export function detectImageMime(bytes: Uint8Array): string | null {
  if (bytes.length < 12) return null;

  // WebP: "RIFF" .... "WEBP"
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return 'image/png';
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }

  return null;
}

export function buildAvatarObjectKey(mime: string): string | null {
  const ext = ALLOWED_IMAGE_TYPES[mime];
  if (!ext) return null;
  const id = crypto.randomUUID();
  return `avatars/${Date.now()}-${id}.${ext}`;
}

export function resolveOgImageUrl(avatarUrl: string | undefined, baseOrigin: URL): string {
  const trimmed = avatarUrl?.trim() ?? '';
  if (trimmed && !trimmed.startsWith('data:')) {
    try {
      return new URL(trimmed, baseOrigin).toString();
    } catch {
      // Fallback to default brand image
    }
  }
  return new URL('/og-vuc.png', baseOrigin).toString();
}
