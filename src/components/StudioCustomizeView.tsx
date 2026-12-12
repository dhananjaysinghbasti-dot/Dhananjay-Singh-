import { useRef, useState } from 'react';
import {
  Download,
  ImagePlus,
  Printer,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Check,
} from 'lucide-react';
import { QrPreviewCanvas } from './QrPreviewCanvas';
import type { QrCustomizationState } from '../types/qr';
import { downloadQrFile, getContrastRatio } from '../utils/qrRenderer';

interface StudioCustomizeViewProps {
  studio: QrCustomizationState;
  onChange: (next: QrCustomizationState) => void;
  onSaveGenerated: (item: {
    title: string;
    qrType: string;
    payload: string;
    fgColor: string;
    bgColor: string;
    hasLogo: boolean;
    resolution: number;
    downloadFormat: string;
  }) => Promise<void>;
}

const COLOR_SWATCHES = [
  '#0F172A',
  '#0369A1',
  '#064E3B',
  '#451A03',
  '#881337',
  '#4338CA',
];

const BG_SWATCHES = [
  '#FFFFFF',
  '#F8FAFC',
  '#FFFBEB',
  '#ECFDF5',
  '#F0F9FF',
  '#FFF1F2',
];

export function StudioCustomizeView({
  studio,
  onChange,
  onSaveGenerated,
}: StudioCustomizeViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [exportedFormat, setExportedFormat] = useState<string | null>(null);

  const contrast = getContrastRatio(studio.fgColor, studio.bgColor);
  const contrastGood = contrast >= 4.5;

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({ ...studio, logoDataUrl: reader.result, logoPreset: 'none' });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleExport = async (format: 'png' | 'jpg' | 'svg') => {
    await downloadQrFile(
      {
        payload: studio.payload,
        fgColor: studio.fgColor,
        bgColor: studio.bgColor,
        size: studio.resolution,
        logoDataUrl: studio.logoDataUrl,
        logoPreset: studio.logoPreset,
      },
      format,
      studio.title
    );

    await onSaveGenerated({
      title: studio.title,
      qrType: studio.qrType,
      payload: studio.payload,
      fgColor: studio.fgColor,
      bgColor: studio.bgColor,
      hasLogo: Boolean(studio.logoDataUrl || studio.logoPreset !== 'none'),
      resolution: studio.resolution,
      downloadFormat: format,
    });

    setExportedFormat(format.toUpperCase());
    window.setTimeout(() => setExportedFormat(null), 2200);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          QR Customization Studio
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Configure high-contrast foreground/background modules, embed brand logos with Level-H error correction, and export up to 4096px print-ready assets.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls Panel */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Label / Asset Title
              </label>
              <input
                type="text"
                value={studio.title}
                onChange={(e) => onChange({ ...studio, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Export Resolution
              </label>
              <select
                value={studio.resolution}
                onChange={(e) => onChange({ ...studio, resolution: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm tabular-nums"
              >
                <option value={512}>512 × 512 px (Web / Icon)</option>
                <option value={1024}>1024 × 1024 px (HD Standard)</option>
                <option value={2048}>2048 × 2048 px (Print 300 DPI)</option>
                <option value={4096}>4096 × 4096 px (4K Poster)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Encoded QR Payload
            </label>
            <textarea
              rows={2}
              value={studio.payload}
              onChange={(e) => onChange({ ...studio, payload: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono"
            />
          </div>

          {/* Colors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="space-y-2.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                QR Module Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={studio.fgColor}
                  onChange={(e) => onChange({ ...studio, fgColor: e.target.value })}
                  aria-label="QR Foreground Color"
                  className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                />
                <input
                  type="text"
                  value={studio.fgColor}
                  onChange={(e) => onChange({ ...studio, fgColor: e.target.value })}
                  className="flex-1 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono"
                />
              </div>
              <div className="flex items-center gap-2">
                {COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onChange({ ...studio, fgColor: hex })}
                    aria-label={`Select foreground ${hex}`}
                    className="w-6 h-6 rounded-md border border-slate-300 dark:border-slate-700"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                QR Background Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={studio.bgColor}
                  onChange={(e) => onChange({ ...studio, bgColor: e.target.value })}
                  aria-label="QR Background Color"
                  className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                />
                <input
                  type="text"
                  value={studio.bgColor}
                  onChange={(e) => onChange({ ...studio, bgColor: e.target.value })}
                  className="flex-1 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono"
                />
              </div>
              <div className="flex items-center gap-2">
                {BG_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onChange({ ...studio, bgColor: hex })}
                    aria-label={`Select background ${hex}`}
                    className="w-6 h-6 rounded-md border border-slate-300 dark:border-slate-700"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Contrast Readability Check */}
          <div
            className={`p-3 rounded-xl border text-xs flex items-center gap-2.5 ${
              contrastGood
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
                : 'bg-amber-50 dark:bg-amber-950/35 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
            }`}
          >
            {contrastGood ? (
              <ShieldCheck className="w-4 h-4 shrink-0" />
            ) : (
              <ShieldAlert className="w-4 h-4 shrink-0" />
            )}
            <span>
              Optical Contrast Ratio: <strong className="font-mono tabular-nums">{contrast.toFixed(1)}:1</strong> —{' '}
              {contrastGood
                ? 'Optimal contrast for mobile cameras.'
                : 'Low contrast may slow camera scanning; darken modules or lighten background.'}
            </span>
          </div>

          {/* Brand Logo Embedding */}
          <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Center Company Logo / Emblem (Error Correction H)
              </span>
              {(studio.logoDataUrl || studio.logoPreset !== 'none') && (
                <button
                  type="button"
                  onClick={() => onChange({ ...studio, logoDataUrl: null, logoPreset: 'none' })}
                  className="text-xs text-red-600 hover:underline inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Logo</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-sky-600 text-white text-xs font-medium inline-flex items-center gap-2"
              >
                <ImagePlus className="w-4 h-4" />
                <span>Upload Brand Logo</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />

              {(['none', 'shield', 'rupee', 'store', 'wifi'] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onChange({ ...studio, logoPreset: preset, logoDataUrl: null })}
                  className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-medium capitalize transition-colors ${
                    studio.logoPreset === preset && !studio.logoDataUrl
                      ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {preset === 'none' ? 'No Emblem' : preset}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Print & Export Preview */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div
            className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col items-center text-center space-y-4"
            style={{ backgroundColor: studio.bgColor }}
          >
            <p className="text-sm font-bold tracking-tight" style={{ color: studio.fgColor }}>
              {studio.title}
            </p>
            <QrPreviewCanvas
              payload={studio.payload}
              fgColor={studio.fgColor}
              bgColor={studio.bgColor}
              logoDataUrl={studio.logoDataUrl}
              logoPreset={studio.logoPreset}
              size={250}
            />
            <p className="text-[11px] font-mono opacity-75" style={{ color: studio.fgColor }}>
              {studio.resolution}×{studio.resolution}px · ECC Level H
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => void handleExport('png')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-sky-600 hover:bg-slate-800 dark:hover:bg-sky-500 text-white text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download PNG</span>
            </button>
            <button
              type="button"
              onClick={() => void handleExport('jpg')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download JPG</span>
            </button>
            <button
              type="button"
              onClick={() => void handleExport('svg')}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Vector SVG</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Printable Sheet</span>
            </button>
          </div>

          {exportedFormat && (
            <div className="flex items-center justify-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              <Check className="w-4 h-4" />
              <span>{exportedFormat} exported &amp; saved to My Downloads</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
