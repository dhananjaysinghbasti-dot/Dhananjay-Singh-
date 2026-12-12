import QRCode from 'qrcode';

export interface RenderQrOptions {
  payload: string;
  fgColor: string;
  bgColor: string;
  size: number;
  logoDataUrl?: string | null;
  logoPreset?: 'none' | 'shield' | 'rupee' | 'store' | 'wifi';
}

function drawPresetEmblem(
  ctx: CanvasRenderingContext2D,
  preset: 'shield' | 'rupee' | 'store' | 'wifi',
  cx: number,
  cy: number,
  size: number,
  fgColor: string,
  bgColor: string
) {
  const half = size / 2;
  ctx.save();
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(cx - half - size * 0.14, cy - half - size * 0.14, size * 1.28, size * 1.28, size * 0.22);
  ctx.fill();

  ctx.fillStyle = fgColor;
  ctx.beginPath();
  ctx.roundRect(cx - half, cy - half, size, size, size * 0.18);
  ctx.fill();

  ctx.fillStyle = bgColor;
  ctx.strokeStyle = bgColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (preset === 'rupee') {
    ctx.font = `700 ${Math.round(size * 0.58)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('₹', cx, cy + size * 0.03);
  } else if (preset === 'shield') {
    ctx.font = `700 ${Math.round(size * 0.44)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('QR', cx, cy + size * 0.03);
  } else if (preset === 'store') {
    ctx.font = `700 ${Math.round(size * 0.44)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('PRO', cx, cy + size * 0.03);
  } else if (preset === 'wifi') {
    ctx.lineWidth = Math.max(2, size * 0.08);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy + size * 0.16, size * 0.28, Math.PI * 1.2, Math.PI * 1.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy + size * 0.16, size * 0.16, Math.PI * 1.2, Math.PI * 1.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy + size * 0.2, size * 0.05, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export async function renderCustomQrToCanvas(
  canvas: HTMLCanvasElement,
  options: RenderQrOptions
): Promise<void> {
  const safePayload = options.payload.trim() || 'https://qrscannerpro.app';
  const size = Math.min(Math.max(options.size, 256), 4096);

  await QRCode.toCanvas(canvas, safePayload, {
    width: size,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: options.fgColor || '#0F172A',
      light: options.bgColor || '#FFFFFF',
    },
  });

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const logoSize = Math.round(size * 0.2);
  const cx = size / 2;
  const cy = size / 2;

  if (options.logoDataUrl) {
    await new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const pad = Math.round(logoSize * 0.15);
        ctx.save();
        ctx.fillStyle = options.bgColor || '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(
          cx - logoSize / 2 - pad,
          cy - logoSize / 2 - pad,
          logoSize + pad * 2,
          logoSize + pad * 2,
          Math.round(logoSize * 0.18)
        );
        ctx.fill();
        ctx.drawImage(img, cx - logoSize / 2, cy - logoSize / 2, logoSize, logoSize);
        ctx.restore();
        resolve();
      };
      img.onerror = () => resolve();
      img.src = options.logoDataUrl as string;
    });
  } else if (options.logoPreset && options.logoPreset !== 'none') {
    drawPresetEmblem(
      ctx,
      options.logoPreset,
      cx,
      cy,
      logoSize,
      options.fgColor || '#0F172A',
      options.bgColor || '#FFFFFF'
    );
  }
}

export async function downloadQrFile(
  options: RenderQrOptions,
  format: 'png' | 'jpg' | 'svg',
  filenameBase: string
): Promise<void> {
  const cleanName =
    filenameBase
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-|-$/g, '') || 'qr-scanner-pro';

  if (format === 'svg') {
    const svgString = await QRCode.toString(options.payload.trim() || 'https://qrscannerpro.app', {
      type: 'svg',
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: options.fgColor || '#0F172A',
        light: options.bgColor || '#FFFFFF',
      },
    });
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${cleanName}.svg`;
    link.click();
    URL.revokeObjectURL(url);
    return;
  }

  const offscreen = document.createElement('canvas');
  await renderCustomQrToCanvas(offscreen, options);
  const mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
  const dataUrl = offscreen.toDataURL(mime, 0.96);
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `${cleanName}.${format}`;
  link.click();
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [15, 23, 42];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [r, g, b];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = relativeLuminance(hexToRgb(hex1));
  const l2 = relativeLuminance(hexToRgb(hex2));
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

export function playScanBeep(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
  } catch {
    // Ignore audio errors when blocked by autoplay policy
  }
}
