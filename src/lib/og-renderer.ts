import type { AvatarShape, CardTemplate } from './cards';

export interface OgRenderData {
  slug: string;
  template: CardTemplate | string;
  firstName: string;
  lastName: string;
  initials?: string;
  avatarUrl?: string;
  avatarShape?: AvatarShape;
  role: string;
  company?: string;
  bio?: string;
  accent: string;
  accent2: string;
  accent3: string;
}

interface TemplateVisuals {
  isLight: boolean;
  bgStart: string;
  bgEnd: string;
  cardStart: string;
  cardEnd: string;
  cardBorder: string;
  fg: string;
  muted: string;
  avatarBg: string;
  dividerLine: string;
  pillBg: string;
  pillBorder: string;
  topBar?: boolean;
  inkFrame?: boolean;
}

function getTemplateVisuals(template: string): TemplateVisuals {
  switch (template) {
    case 'minimal-light':
      return {
        isLight: true,
        bgStart: '#f8f6f1',
        bgEnd: '#e6dfd1',
        cardStart: '#ffffff',
        cardEnd: '#fdfbf7',
        cardBorder: 'rgba(24, 24, 27, 0.12)',
        fg: '#18181b',
        muted: '#52525b',
        avatarBg: '#f4f1ea',
        dividerLine: 'rgba(24, 24, 27, 0.12)',
        pillBg: 'rgba(24, 24, 27, 0.04)',
        pillBorder: 'rgba(24, 24, 27, 0.1)',
      };
    case 'corporate-pro':
      return {
        isLight: false,
        bgStart: '#060a13',
        bgEnd: '#0f1f3d',
        cardStart: '#0f172a',
        cardEnd: '#0b1221',
        cardBorder: 'rgba(148, 163, 184, 0.24)',
        fg: '#f8fafc',
        muted: '#94a3b8',
        avatarBg: '#162238',
        dividerLine: 'rgba(148, 163, 184, 0.2)',
        pillBg: 'rgba(148, 163, 184, 0.09)',
        pillBorder: 'rgba(148, 163, 184, 0.2)',
        topBar: true,
      };
    case 'emerald-glass':
      return {
        isLight: false,
        bgStart: '#04120e',
        bgEnd: '#0b2b20',
        cardStart: '#0a251c',
        cardEnd: '#061812',
        cardBorder: 'rgba(110, 231, 183, 0.22)',
        fg: '#ecfdf5',
        muted: '#9dc5b6',
        avatarBg: '#0e3226',
        dividerLine: 'rgba(110, 231, 183, 0.18)',
        pillBg: 'rgba(110, 231, 183, 0.08)',
        pillBorder: 'rgba(110, 231, 183, 0.2)',
      };
    case 'sunset-gradient':
      return {
        isLight: false,
        bgStart: '#160b20',
        bgEnd: '#3b1236',
        cardStart: '#28112d',
        cardEnd: '#190b1d',
        cardBorder: 'rgba(255, 255, 255, 0.16)',
        fg: '#fdf2f8',
        muted: '#cbb1c9',
        avatarBg: '#321638',
        dividerLine: 'rgba(255, 255, 255, 0.15)',
        pillBg: 'rgba(255, 255, 255, 0.07)',
        pillBorder: 'rgba(255, 255, 255, 0.15)',
      };
    case 'monochrome-ink':
      return {
        isLight: true,
        bgStart: '#ffffff',
        bgEnd: '#e4e4e7',
        cardStart: '#ffffff',
        cardEnd: '#fafafa',
        cardBorder: '#09090b',
        fg: '#09090b',
        muted: '#52525b',
        avatarBg: '#09090b',
        dividerLine: 'rgba(9, 9, 11, 0.16)',
        pillBg: '#f4f4f5',
        pillBorder: 'rgba(9, 9, 11, 0.18)',
        inkFrame: true,
      };
    case 'rose-velvet':
      return {
        isLight: true,
        bgStart: '#fff5f7',
        bgEnd: '#f5dde4',
        cardStart: '#ffffff',
        cardEnd: '#fdf2f5',
        cardBorder: 'rgba(212, 80, 121, 0.28)',
        fg: '#3b1526',
        muted: '#7a4b60',
        avatarBg: '#fce7ee',
        dividerLine: 'rgba(212, 80, 121, 0.22)',
        pillBg: 'rgba(212, 80, 121, 0.08)',
        pillBorder: 'rgba(212, 80, 121, 0.22)',
      };
    case 'steel-forge':
      return {
        isLight: false,
        bgStart: '#111216',
        bgEnd: '#262930',
        cardStart: '#1d2026',
        cardEnd: '#14161a',
        cardBorder: 'rgba(234, 179, 8, 0.35)',
        fg: '#f4f4f5',
        muted: '#a1a1aa',
        avatarBg: '#272a32',
        dividerLine: 'rgba(234, 179, 8, 0.24)',
        pillBg: 'rgba(255, 255, 255, 0.06)',
        pillBorder: 'rgba(234, 179, 8, 0.24)',
        topBar: true,
      };
    case 'terra-craft':
      return {
        isLight: true,
        bgStart: '#f3ece1',
        bgEnd: '#e1cfba',
        cardStart: '#faf5ee',
        cardEnd: '#efe5d6',
        cardBorder: 'rgba(180, 90, 60, 0.32)',
        fg: '#331d15',
        muted: '#6e4f40',
        avatarBg: '#ebdcc9',
        dividerLine: 'rgba(180, 90, 60, 0.24)',
        pillBg: 'rgba(180, 90, 60, 0.09)',
        pillBorder: 'rgba(180, 90, 60, 0.22)',
      };
    case 'lumen-dark':
    default:
      return {
        isLight: false,
        bgStart: '#0a0a0f',
        bgEnd: '#1b1418',
        cardStart: '#1c1c28',
        cardEnd: '#13131c',
        cardBorder: 'rgba(255, 255, 255, 0.14)',
        fg: '#f5f0e8',
        muted: '#a29bb0',
        avatarBg: '#1a1a24',
        dividerLine: 'rgba(255, 255, 255, 0.12)',
        pillBg: 'rgba(255, 255, 255, 0.06)',
        pillBorder: 'rgba(255, 255, 255, 0.12)',
      };
  }
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    return `rgba(255, 122, 69, ${alpha})`;
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('/')) {
      img.crossOrigin = 'anonymous';
    }
    const timer = window.setTimeout(() => resolve(null), 2500);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      if (lines.length === maxLines - 1) {
        current = word;
        break;
      }
      current = word;
    }
  }

  // Asegurar que la última línea quepa con elipsis si es necesario
  const consumedWords = lines.join(' ').split(/\s+/).filter(Boolean).length;
  const remaining = words.slice(consumedWords).join(' ');
  let lastLine = remaining || current;

  if (ctx.measureText(lastLine).width > maxWidth) {
    while (lastLine.length > 0 && ctx.measureText(`${lastLine}…`).width > maxWidth) {
      lastLine = lastLine.slice(0, -1).trimEnd();
    }
    lastLine = `${lastLine}…`;
  }

  if (lastLine) lines.push(lastLine);
  return lines.slice(0, maxLines);
}

export async function renderCardOgDataUrl(
  data: OgRenderData,
  existingImg?: HTMLImageElement | null
): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      await Promise.all([
        document.fonts.load('600 72px "Fraunces"'),
        document.fonts.load('italic 500 72px "Fraunces"'),
        document.fonts.load('italic 500 30px "Fraunces"'),
        document.fonts.load('600 26px "Space Grotesk"'),
        document.fonts.load('400 24px "Space Grotesk"'),
      ]);
      await document.fonts.ready;
    } catch {
      // Continuar con fuentes disponibles
    }
  }

  const W = 1200;
  const H = 630;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D no disponible.');

  const tpl = getTemplateVisuals(data.template);
  const accent = data.accent || '#ff7a45';
  const accent2 = data.accent2 || '#ffb347';
  const accent3 = data.accent3 || '#e63946';

  // 1. Fondo atmosférico exterior
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, tpl.bgStart);
  bgGrad.addColorStop(1, tpl.bgEnd);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  if (!tpl.inkFrame) {
    const glow1 = ctx.createRadialGradient(180, 90, 20, 180, 90, 520);
    glow1.addColorStop(0, hexToRgba(accent, tpl.isLight ? 0.2 : 0.34));
    glow1.addColorStop(1, 'transparent');
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, W, H);

    const glow2 = ctx.createRadialGradient(W - 140, H - 80, 20, W - 140, H - 80, 500);
    glow2.addColorStop(0, hexToRgba(accent3, tpl.isLight ? 0.14 : 0.28));
    glow2.addColorStop(1, 'transparent');
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, W, H);

    const glow3 = ctx.createRadialGradient(W * 0.55, H * 0.4, 10, W * 0.55, H * 0.4, 420);
    glow3.addColorStop(0, hexToRgba(accent2, tpl.isLight ? 0.1 : 0.12));
    glow3.addColorStop(1, 'transparent');
    ctx.fillStyle = glow3;
    ctx.fillRect(0, 0, W, H);
  }

  // 2. Tarjeta flotante principal
  const cx = 64;
  const cy = 54;
  const cw = W - cx * 2;
  const ch = H - cy * 2;
  const cr = tpl.inkFrame ? 28 : tpl.topBar ? 34 : 42;

  // Sombra exterior
  ctx.save();
  if (tpl.inkFrame) {
    ctx.fillStyle = '#09090b';
    roundedRectPath(ctx, cx + 14, cy + 14, cw, ch, cr);
    ctx.fill();
  } else {
    ctx.shadowColor = tpl.isLight ? 'rgba(24, 24, 27, 0.16)' : 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 60;
    ctx.shadowOffsetY = 24;
    ctx.fillStyle = tpl.cardStart;
    roundedRectPath(ctx, cx, cy, cw, ch, cr);
    ctx.fill();
  }
  ctx.restore();

  // Relleno y recorte de la tarjeta
  ctx.save();
  roundedRectPath(ctx, cx, cy, cw, ch, cr);
  ctx.clip();

  const cardGrad = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch);
  cardGrad.addColorStop(0, tpl.cardStart);
  cardGrad.addColorStop(1, tpl.cardEnd);
  ctx.fillStyle = cardGrad;
  ctx.fillRect(cx, cy, cw, ch);

  // Resplandor sutil interior
  if (!tpl.inkFrame) {
    const innerGlow = ctx.createRadialGradient(cx + 160, cy + 110, 10, cx + 160, cy + 110, 460);
    innerGlow.addColorStop(0, hexToRgba(accent, tpl.isLight ? 0.08 : 0.16));
    innerGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = innerGlow;
    ctx.fillRect(cx, cy, cw, ch);
  }

  // Barra superior de marca
  if (tpl.topBar) {
    const barGrad = ctx.createLinearGradient(cx, cy, cx + cw, cy);
    barGrad.addColorStop(0, accent);
    barGrad.addColorStop(0.5, accent2);
    barGrad.addColorStop(1, accent3);
    ctx.fillStyle = barGrad;
    ctx.fillRect(cx, cy, cw, 11);
  } else if (!tpl.inkFrame) {
    const lineGrad = ctx.createLinearGradient(cx, cy, cx + cw, cy);
    lineGrad.addColorStop(0, 'transparent');
    lineGrad.addColorStop(0.5, hexToRgba(accent2, 0.72));
    lineGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = lineGrad;
    ctx.fillRect(cx, cy, cw, 3);
  }

  ctx.restore();

  // Borde de la tarjeta
  roundedRectPath(ctx, cx, cy, cw, ch, cr);
  ctx.strokeStyle = tpl.cardBorder;
  ctx.lineWidth = tpl.inkFrame ? 4 : 2;
  ctx.stroke();

  // 3. Avatar / Logo a la izquierda
  const isSquare = data.avatarShape === 'square' || data.template === 'corporate-pro';
  const avatarSize = 186;
  const ax = cx + 76;
  const ay = cy + 116;
  const aRadius = isSquare ? 40 : avatarSize / 2;

  // Anillo exterior punteado
  ctx.save();
  ctx.setLineDash([10, 9]);
  ctx.strokeStyle = hexToRgba(tpl.inkFrame ? '#09090b' : accent2, tpl.isLight ? 0.45 : 0.52);
  ctx.lineWidth = 2.5;
  roundedRectPath(ctx, ax - 14, ay - 14, avatarSize + 28, avatarSize + 28, isSquare ? 48 : (avatarSize + 28) / 2);
  ctx.stroke();
  ctx.restore();

  // Marco degradado del avatar
  const ringGrad = ctx.createLinearGradient(ax, ay, ax + avatarSize, ay + avatarSize);
  ringGrad.addColorStop(0, accent);
  ringGrad.addColorStop(1, accent3);
  ctx.fillStyle = ringGrad;
  roundedRectPath(ctx, ax, ay, avatarSize, avatarSize, aRadius);
  ctx.fill();

  // Fondo interior del avatar
  const pad = 7;
  const ix = ax + pad;
  const iy = ay + pad;
  const isize = avatarSize - pad * 2;
  const ir = isSquare ? 34 : isize / 2;

  ctx.save();
  roundedRectPath(ctx, ix, iy, isize, isize, ir);
  ctx.clip();

  ctx.fillStyle = tpl.avatarBg;
  ctx.fillRect(ix, iy, isize, isize);

  let avatarImg: HTMLImageElement | null = null;
  if (existingImg && existingImg.complete && existingImg.naturalWidth > 0) {
    avatarImg = existingImg;
  } else if (data.avatarUrl) {
    avatarImg = await loadImage(data.avatarUrl);
  }

  let drewPhoto = false;
  if (avatarImg && avatarImg.naturalWidth > 0 && avatarImg.naturalHeight > 0) {
    try {
      // object-fit: cover
      const scale = Math.max(isize / avatarImg.naturalWidth, isize / avatarImg.naturalHeight);
      const dw = avatarImg.naturalWidth * scale;
      const dh = avatarImg.naturalHeight * scale;
      const dx = ix + (isize - dw) / 2;
      const dy = iy + (isize - dh) / 2;
      ctx.drawImage(avatarImg, dx, dy, dw, dh);
      // Verificar que no esté tainted por CORS
      ctx.getImageData(ix + 1, iy + 1, 1, 1);
      drewPhoto = true;
    } catch {
      ctx.fillStyle = tpl.avatarBg;
      ctx.fillRect(ix, iy, isize, isize);
    }
  }

  if (!drewPhoto) {
    const first = (data.firstName || '').trim();
    const last = (data.lastName || '').trim();
    const rawInitials = (data.initials?.trim() || `${first.charAt(0)}${last.charAt(0)}`).toUpperCase();
    const ch1 = rawInitials.slice(0, 1);
    const chRest = rawInitials.slice(1);

    ctx.font = '500 68px "Fraunces", Georgia, serif';
    ctx.textBaseline = 'middle';
    const w1 = ctx.measureText(ch1).width;
    const w2 = ctx.measureText(chRest).width;
    const totalW = w1 + w2;
    const startX = ix + (isize - totalW) / 2;
    const midY = iy + isize / 2 + 4;

    ctx.textAlign = 'left';
    ctx.fillStyle = tpl.inkFrame ? '#ffffff' : tpl.fg;
    ctx.fillText(ch1, startX, midY);

    ctx.fillStyle = tpl.inkFrame ? '#a1a1aa' : tpl.isLight ? accent : accent2;
    ctx.fillText(chRest, startX + w1, midY);
  }
  ctx.restore();

  // 4. Columna derecha: Nombre, Cargo, Empresa y Bio breve
  const textX = ax + avatarSize + 64;
  const maxTextW = cx + cw - 72 - textX;

  // Etiqueta discreta superior
  ctx.font = '600 17px "Space Grotesk", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = tpl.isLight ? accent : accent2;
  ctx.fillText('TARJETA DIGITAL', textX, cy + 120);

  // Nombre y Apellido (escala dinámica para evitar desbordes)
  const firstName = (data.firstName || '').trim();
  const lastName = (data.lastName || '').trim();

  let nameFontSize = 72;
  while (nameFontSize > 44) {
    ctx.font = `600 ${nameFontSize}px "Fraunces", Georgia, serif`;
    const wFirst = ctx.measureText(firstName).width;
    ctx.font = `italic 400 ${nameFontSize}px "Fraunces", Georgia, serif`;
    const wLast = lastName ? ctx.measureText(lastName).width + 18 : 0;
    if (wFirst + wLast <= maxTextW) break;
    nameFontSize -= 2;
  }

  const nameY = cy + 196;
  ctx.font = `600 ${nameFontSize}px "Fraunces", Georgia, serif`;
  ctx.fillStyle = tpl.fg;
  ctx.fillText(firstName, textX, nameY);
  const wFirstFinal = ctx.measureText(firstName).width;

  if (lastName) {
    ctx.font = `italic 400 ${nameFontSize}px "Fraunces", Georgia, serif`;
    ctx.fillStyle = tpl.inkFrame ? '#52525b' : tpl.isLight ? accent : accent2;
    ctx.fillText(lastName, textX + wFirstFinal + Math.round(nameFontSize * 0.22), nameY);
  }

  // Cargo · Empresa
  const roleParts = [data.role?.trim(), data.company?.trim()].filter(Boolean);
  const roleText = roleParts.join(' · ').toUpperCase();
  ctx.font = '600 22px "Space Grotesk", system-ui, sans-serif';
  ctx.fillStyle = tpl.muted;
  const roleLines = wrapLines(ctx, roleText, maxTextW, 1);
  if (roleLines[0]) {
    ctx.fillText(roleLines[0], textX, nameY + 46);
  }

  // Separador corto con punto de acento
  const divY = nameY + 76;
  ctx.fillStyle = hexToRgba(tpl.inkFrame ? '#09090b' : accent2, 0.9);
  ctx.beginPath();
  ctx.arc(textX + 5, divY, 4.5, 0, Math.PI * 2);
  ctx.fill();

  const shortLineGrad = ctx.createLinearGradient(textX + 18, divY, textX + 200, divY);
  shortLineGrad.addColorStop(0, hexToRgba(accent2, 0.55));
  shortLineGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = shortLineGrad;
  ctx.fillRect(textX + 18, divY - 1, 182, 2);

  // Bio breve (hasta 2 líneas)
  const bio = (data.bio || '').trim();
  if (bio) {
    ctx.font = '400 24px "Space Grotesk", system-ui, sans-serif';
    ctx.fillStyle = tpl.isLight ? 'rgba(24, 24, 27, 0.78)' : 'rgba(245, 240, 232, 0.78)';
    const bioLines = wrapLines(ctx, bio, maxTextW, 2);
    bioLines.forEach((line, i) => {
      ctx.fillText(line, textX, divY + 42 + i * 34);
    });
  }

  // 5. Footer dentro de la tarjeta: slug a la izquierda · "Un producto VUC.cl" a la derecha
  const footerLineY = cy + ch - 84;
  ctx.fillStyle = tpl.dividerLine;
  ctx.fillRect(cx + 64, footerLineY, cw - 128, 1.5);

  const footerTextY = cy + ch - 34;

  // Enlace corto en píldora sutil a la izquierda
  const slugLabel = `vuc.cl/${(data.slug || 'tu-tarjeta').trim()}`;
  ctx.font = '500 21px "Space Grotesk", system-ui, sans-serif';
  const slugMetrics = ctx.measureText(slugLabel);
  const pillW = slugMetrics.width + 32;
  const pillH = 38;
  const pillX = cx + 64;
  const pillY = footerTextY - 27;

  ctx.fillStyle = tpl.pillBg;
  roundedRectPath(ctx, pillX, pillY, pillW, pillH, 19);
  ctx.fill();
  ctx.strokeStyle = tpl.pillBorder;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = tpl.muted;
  ctx.textAlign = 'left';
  ctx.fillText(slugLabel, pillX + 16, footerTextY - 1);

  // Marca inferior derecha: "Un producto VUC.cl"
  const brandWord = 'VUC.cl';
  const prefixText = 'Un producto ';

  ctx.font = 'italic 600 30px "Fraunces", Georgia, serif';
  const brandW = ctx.measureText(brandWord).width;
  ctx.font = '500 22px "Space Grotesk", system-ui, sans-serif';
  const prefixW = ctx.measureText(prefixText).width;

  const rightEdge = cx + cw - 64;
  const brandX = rightEdge - brandW;
  const prefixX = brandX - prefixW;

  ctx.fillStyle = tpl.muted;
  ctx.fillText(prefixText, prefixX, footerTextY);

  ctx.font = 'italic 600 30px "Fraunces", Georgia, serif';
  const brandGrad = ctx.createLinearGradient(brandX, footerTextY - 26, rightEdge, footerTextY + 4);
  if (tpl.isLight) {
    brandGrad.addColorStop(0, '#18181b');
    brandGrad.addColorStop(0.55, accent);
    brandGrad.addColorStop(1, accent3);
  } else {
    brandGrad.addColorStop(0, '#fff7ed');
    brandGrad.addColorStop(0.48, accent2);
    brandGrad.addColorStop(1, accent);
  }
  ctx.fillStyle = brandGrad;
  ctx.fillText(brandWord, brandX, footerTextY + 1);

  return canvas.toDataURL('image/jpeg', 0.92);
}
