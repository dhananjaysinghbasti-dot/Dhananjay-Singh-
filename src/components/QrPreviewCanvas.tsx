import { useEffect, useRef } from 'react';
import { renderCustomQrToCanvas } from '../utils/qrRenderer';

interface QrPreviewCanvasProps {
  payload: string;
  fgColor?: string;
  bgColor?: string;
  size?: number;
  logoDataUrl?: string | null;
  logoPreset?: 'none' | 'shield' | 'rupee' | 'store' | 'wifi';
  className?: string;
}

export function QrPreviewCanvas({
  payload,
  fgColor = '#0F172A',
  bgColor = '#FFFFFF',
  size = 320,
  logoDataUrl = null,
  logoPreset = 'none',
  className = '',
}: QrPreviewCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;

    renderCustomQrToCanvas(canvas, {
      payload,
      fgColor,
      bgColor,
      size: Math.max(size, 320),
      logoDataUrl,
      logoPreset,
    }).catch(() => {
      if (!cancelled) {
        // Ignore transient invalid payload edge cases while typing
      }
    });

    return () => {
      cancelled = true;
    };
  }, [payload, fgColor, bgColor, size, logoDataUrl, logoPreset]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, maxWidth: '100%', height: 'auto' }}
      className={`block rounded-xl ${className}`}
      aria-label="Generated QR Code preview"
    />
  );
}
