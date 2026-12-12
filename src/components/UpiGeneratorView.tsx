import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Copy,
  Download,
  ExternalLink,
  IndianRupee,
  Palette,
  Share2,
  Check,
} from 'lucide-react';
import { QrPreviewCanvas } from './QrPreviewCanvas';
import type { QrCustomizationState } from '../types/qr';
import type { TranslationBundle } from '../i18n/translations';
import { downloadQrFile } from '../utils/qrRenderer';

interface UpiGeneratorViewProps {
  t: TranslationBundle;
  onOpenStudio: (next: Partial<QrCustomizationState>) => void;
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

const PRESET_AMOUNTS = ['100', '250', '500', '1000', '2500'];

export function UpiGeneratorView({
  t,
  onOpenStudio,
  onSaveGenerated,
}: UpiGeneratorViewProps) {
  const [upiId, setUpiId] = useState('merchant@okaxis');
  const [merchantName, setMerchantName] = useState('Basti Electronics Store');
  const [amount, setAmount] = useState('500');
  const [note, setNote] = useState('Invoice Payment');
  const [saved, setSaved] = useState(false);
  const [copiedUpiId, setCopiedUpiId] = useState(false);

  const isVpaValid = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/.test(upiId.trim());

  const upiUri = useMemo(() => {
    const params = new URLSearchParams({
      pa: upiId.trim() || 'merchant@upi',
      pn: merchantName.trim() || 'Merchant',
      cu: 'INR',
    });
    if (amount.trim() && Number(amount) > 0) {
      params.set('am', Number(amount).toFixed(2));
    }
    if (note.trim()) {
      params.set('tn', note.trim());
    }
    return `upi://pay?${params.toString()}`;
  }, [upiId, merchantName, amount, note]);

  const handleSaveDownload = async () => {
    await downloadQrFile(
      {
        payload: upiUri,
        fgColor: '#0369A1',
        bgColor: '#FFFFFF',
        size: 1024,
        logoPreset: 'rupee',
      },
      'png',
      `upi-${merchantName}`
    );
    await onSaveGenerated({
      title: `UPI: ${merchantName}${amount ? ` (₹${amount})` : ''}`,
      qrType: 'upi',
      payload: upiUri,
      fgColor: '#0369A1',
      bgColor: '#FFFFFF',
      hasLogo: true,
      resolution: 1024,
      downloadFormat: 'png',
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  const handleCopyUpiId = async () => {
    const value = upiId.trim();
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedUpiId(true);
    window.setTimeout(() => setCopiedUpiId(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: `Pay ${merchantName} via UPI`,
        text: `UPI Payment Link (${upiId}): ${upiUri}`,
      }).catch(() => {});
    } else {
      await handleCopyUpiId();
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          {t.upi.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {t.upi.subtitle}
        </p>
      </div>

      {/* Mandatory Compliance Banner */}
      <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800 flex items-start gap-3.5">
        <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-sm font-semibold text-amber-950 dark:text-amber-100">
            {t.upi.disclaimerTitle}
          </p>
          <p className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
            {t.upi.disclaimerBody}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.upi.upiIdLabel}
              </label>
              <span
                className={`text-xs font-medium ${
                  isVpaValid ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600'
                }`}
              >
                {isVpaValid ? 'Valid VPA Syntax' : 'Check format (name@bank)'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="name@okicici"
                className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
              />
              <button
                type="button"
                onClick={handleCopyUpiId}
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors whitespace-nowrap"
              >
                {copiedUpiId ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600 dark:text-emerald-400">UPI ID Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy UPI ID</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.upi.merchantLabel}
            </label>
            <input
              type="text"
              value={merchantName}
              onChange={(e) => setMerchantName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.upi.amountLabel}
            </label>
            <div className="relative">
              <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Open amount if blank"
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono tabular-nums"
              />
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {PRESET_AMOUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(preset)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono tabular-nums border transition-colors ${
                    amount === preset
                      ? 'bg-sky-600 border-sky-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-sky-500'
                  }`}
                >
                  ₹{preset}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setAmount('')}
                className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                  amount === ''
                    ? 'bg-sky-600 border-sky-600 text-white'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                Open Amount
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.upi.noteLabel}
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={80}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {merchantName || 'Merchant'}
              </p>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {upiId} · {amount ? `₹${Number(amount).toFixed(2)}` : 'Any Amount'}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onOpenStudio({
                  title: `UPI - ${merchantName}`,
                  qrType: 'upi',
                  payload: upiUri,
                  fgColor: '#0369A1',
                  bgColor: '#FFFFFF',
                  logoPreset: 'rupee',
                })
              }
              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
            >
              <Palette className="w-3.5 h-3.5" />
              <span>Studio</span>
            </button>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center">
            <QrPreviewCanvas
              payload={upiUri}
              fgColor="#0369A1"
              bgColor="#FFFFFF"
              logoPreset="rupee"
              size={240}
            />
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-[11px] text-slate-600 dark:text-slate-400 break-all">
            {upiUri}
          </div>

          <div className="space-y-2.5">
            <a
              href={upiUri}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>{t.upi.openUpiApp}</span>
            </a>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleSaveDownload}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>{t.upi.saveImage}</span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Share2 className="w-4 h-4" />
                <span>Share URI</span>
              </button>
            </div>
          </div>

          {saved && (
            <div className="flex items-center justify-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              <Check className="w-4 h-4" />
              <span>UPI QR saved &amp; exported</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
