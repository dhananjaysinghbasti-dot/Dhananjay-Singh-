import { useCallback, useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import jsQR from 'jsqr';
import {
  Camera,
  CameraOff,
  Copy,
  ExternalLink,
  Flashlight,
  ImagePlus,
  QrCode,
  ScanBarcode,
  Share2,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  ZoomIn,
  ZoomOut,
  Check,
  RefreshCw,
} from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import { analyzeScannedContent } from '../utils/securityAnalyzer';
import type { SecurityReport } from '../utils/securityAnalyzer';
import { playScanBeep } from '../utils/qrRenderer';

interface ScannerViewProps {
  mode: 'qr' | 'barcode';
  t: TranslationBundle;
  beepEnabled: boolean;
  vibrateEnabled: boolean;
  strictSecurity: boolean;
  onScanCaptured: (payload: {
    rawValue: string;
    format: string;
    category: string;
    securityStatus: 'safe' | 'warning' | 'danger';
    securityNotes: string;
    source: 'camera' | 'gallery';
  }) => Promise<void>;
}

interface CameraDeviceInfo {
  id: string;
  label: string;
}

const BARCODE_FORMATS = [
  Html5QrcodeSupportedFormats.EAN_13,
  Html5QrcodeSupportedFormats.EAN_8,
  Html5QrcodeSupportedFormats.UPC_A,
  Html5QrcodeSupportedFormats.UPC_E,
  Html5QrcodeSupportedFormats.CODE_128,
  Html5QrcodeSupportedFormats.CODE_39,
  Html5QrcodeSupportedFormats.ITF,
  Html5QrcodeSupportedFormats.CODABAR,
  Html5QrcodeSupportedFormats.PDF_417,
  Html5QrcodeSupportedFormats.AZTEC,
  Html5QrcodeSupportedFormats.DATA_MATRIX,
];

const QR_FORMATS = [
  Html5QrcodeSupportedFormats.QR_CODE,
  ...BARCODE_FORMATS,
];

export function ScannerView({
  mode,
  t,
  beepEnabled,
  vibrateEnabled,
  strictSecurity,
  onScanCaptured,
}: ScannerViewProps) {
  const scannerRegionId = mode === 'barcode' ? 'barcode-reader-region' : 'qr-reader-region';
  const html5QrRef = useRef<Html5Qrcode | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [scanning, setScanning] = useState(false);
  const [cameras, setCameras] = useState<CameraDeviceInfo[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [hardwareZoomSupported, setHardwareZoomSupported] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [lastResult, setLastResult] = useState<{
    rawValue: string;
    format: string;
    source: 'camera' | 'gallery';
    report: SecurityReport;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmExternalOpen, setConfirmExternalOpen] = useState(false);

  const stopCamera = useCallback(async () => {
    const instance = html5QrRef.current;
    if (instance) {
      try {
        if (instance.isScanning) {
          await instance.stop();
        }
        instance.clear();
      } catch {
        // Ignore cleanup errors on unmount
      }
    }
    setScanning(false);
    setTorchOn(false);
    setTorchSupported(false);
    setHardwareZoomSupported(false);
  }, []);

  useEffect(() => {
    return () => {
      void stopCamera();
    };
  }, [stopCamera, mode]);

  const handleDecoded = useCallback(
    async (decodedText: string, formatName: string, source: 'camera' | 'gallery') => {
      if (beepEnabled) playScanBeep();
      if (vibrateEnabled && navigator.vibrate) {
        navigator.vibrate(60);
      }

      const report = analyzeScannedContent(decodedText, formatName);
      setLastResult({
        rawValue: decodedText,
        format: formatName,
        source,
        report,
      });
      setConfirmExternalOpen(false);

      await onScanCaptured({
        rawValue: decodedText,
        format: formatName,
        category: report.category,
        securityStatus: report.status,
        securityNotes: report.notes.join(' | '),
        source,
      });

      if (source === 'camera') {
        await stopCamera();
      }
    },
    [beepEnabled, vibrateEnabled, onScanCaptured, stopCamera]
  );

  const startCamera = useCallback(async () => {
    setCameraError(null);
    setLastResult(null);

    try {
      const devices = await Html5Qrcode.getCameras();
      if (!devices || devices.length === 0) {
        setCameraError('No camera device detected on this device. Use "Scan from Gallery" below.');
        return;
      }

      const mapped = devices.map((d, idx) => ({
        id: d.id,
        label: d.label || `Camera ${idx + 1}`,
      }));
      setCameras(mapped);

      const preferred =
        selectedCameraId ||
        mapped.find((c) => /back|rear|environment/i.test(c.label))?.id ||
        mapped[0].id;
      setSelectedCameraId(preferred);

      await stopCamera();

      const formatsToSupport = mode === 'barcode' ? BARCODE_FORMATS : QR_FORMATS;
      const qr = new Html5Qrcode(scannerRegionId, {
        formatsToSupport,
        verbose: false,
      });
      html5QrRef.current = qr;

      await qr.start(
        preferred,
        {
          fps: 12,
          qrbox:
            mode === 'barcode'
              ? { width: 290, height: 130 }
              : { width: 240, height: 240 },
          aspectRatio: 1.333,
        },
        (decodedText, result) => {
          const fmt = result?.result?.format?.formatName || (mode === 'barcode' ? 'BARCODE' : 'QR_CODE');
          void handleDecoded(decodedText, fmt, 'camera');
        },
        () => {
          // Frame did not decode — expected while scanning continuously
        }
      );

      setScanning(true);

      // Inspect capabilities for torch & hardware zoom
      try {
        const capabilities = qr.getRunningTrackCapabilities() as MediaTrackCapabilities & {
          torch?: boolean;
          zoom?: { min: number; max: number };
        };
        setTorchSupported(Boolean(capabilities?.torch));
        setHardwareZoomSupported(Boolean(capabilities?.zoom));
      } catch {
        setTorchSupported(false);
        setHardwareZoomSupported(false);
      }
    } catch (error: unknown) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Camera access was denied or unavailable.';
      setCameraError(
        `${msg} — Check browser camera permissions in Settings or scan an image from your gallery.`
      );
      setScanning(false);
    }
  }, [mode, scannerRegionId, selectedCameraId, stopCamera, handleDecoded]);

  const toggleTorch = async () => {
    const qr = html5QrRef.current;
    if (!qr || !scanning || !torchSupported) return;
    const next = !torchOn;
    try {
      await qr.applyVideoConstraints({
        advanced: [{ torch: next } as unknown as MediaTrackConstraintSet],
      });
      setTorchOn(next);
    } catch {
      setCameraError('Flashlight control is not supported by this browser track.');
    }
  };

  const handleZoomChange = async (nextZoom: number) => {
    const clamped = Math.min(Math.max(nextZoom, 1), 3);
    setZoom(clamped);
    const qr = html5QrRef.current;
    if (qr && scanning && hardwareZoomSupported) {
      try {
        await qr.applyVideoConstraints({
          advanced: [{ zoom: clamped } as unknown as MediaTrackConstraintSet],
        });
      } catch {
        // Digital CSS zoom still scales the viewfinder cleanly
      }
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCameraError(null);

    try {
      const tempScanner = new Html5Qrcode(scannerRegionId, {
        formatsToSupport: mode === 'barcode' ? BARCODE_FORMATS : QR_FORMATS,
        verbose: false,
      });
      try {
        const decoded = await tempScanner.scanFileV2(file, false);
        const fmt = decoded?.result?.format?.formatName || (mode === 'barcode' ? 'BARCODE' : 'QR_CODE');
        await handleDecoded(decoded.decodedText, fmt, 'gallery');
        tempScanner.clear();
        return;
      } catch {
        tempScanner.clear();
        // Fallback to jsQR canvas decode for clean QR images
        const imgUrl = URL.createObjectURL(file);
        const img = new Image();
        img.onload = async () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0);
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imgData.data, imgData.width, imgData.height);
            if (code?.data) {
              await handleDecoded(code.data, 'QR_CODE', 'gallery');
              URL.revokeObjectURL(imgUrl);
              return;
            }
          }
          URL.revokeObjectURL(imgUrl);
          setCameraError('No readable QR code or barcode was found in the selected image.');
        };
        img.onerror = () => {
          URL.revokeObjectURL(imgUrl);
          setCameraError('Could not load the selected image file.');
        };
        img.src = imgUrl;
      }
    } catch {
      setCameraError('Could not scan the uploaded image.');
    } finally {
      e.target.value = '';
    }
  };

  const handleCopy = async () => {
    if (!lastResult) return;
    await navigator.clipboard.writeText(lastResult.rawValue);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleShare = async () => {
    if (!lastResult) return;
    if (navigator.share) {
      await navigator.share({
        title: 'QR SCANNER PRO Result',
        text: lastResult.rawValue,
      }).catch(() => {});
    } else {
      await handleCopy();
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {mode === 'barcode' ? t.scanner.barcodeTitle : t.scanner.title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {t.scanner.permissionHint}
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {!scanning ? (
            <button
              type="button"
              onClick={startCamera}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Camera className="w-4 h-4" />
              <span>{t.scanner.startCamera}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopCamera}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-medium transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <CameraOff className="w-4 h-4" />
              <span>{t.scanner.stopCamera}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm font-medium transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <ImagePlus className="w-4 h-4" />
            <span>{t.scanner.uploadGallery}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleGalleryUpload}
            className="hidden"
          />
        </div>
      </div>

      {cameraError && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <p className="text-sm text-amber-900 dark:text-amber-200">{cameraError}</p>
          </div>
          <button
            type="button"
            onClick={startCamera}
            className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Camera Viewport & Optical Controls */}
        <div className="lg:col-span-7 bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              {mode === 'barcode' ? (
                <ScanBarcode className="w-4 h-4 text-sky-400" />
              ) : (
                <QrCode className="w-4 h-4 text-sky-400" />
              )}
              <span>
                {scanning ? t.scanner.autoDetect : 'Optical Standby'} ·{' '}
                {mode === 'barcode' ? '1D/2D Barcodes' : 'QR + Multi-Format'}
              </span>
            </div>

            {cameras.length > 1 && (
              <select
                value={selectedCameraId}
                onChange={(e) => setSelectedCameraId(e.target.value)}
                aria-label="Select camera device"
                className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5"
              >
                {cameras.map((cam) => (
                  <option key={cam.id} value={cam.id}>
                    {cam.label}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="relative min-h-[320px] sm:min-h-[380px] flex items-center justify-center bg-slate-900/90 overflow-hidden">
            <div
              id={scannerRegionId}
              style={{ transform: !hardwareZoomSupported ? `scale(${zoom})` : undefined }}
              className="w-full max-w-lg transition-transform duration-150"
            />
            {!scanning && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center pointer-events-none">
                <div
                  className={`border-2 border-dashed border-sky-400/50 rounded-2xl flex items-center justify-center mb-4 ${
                    mode === 'barcode' ? 'w-64 h-28' : 'w-44 h-44'
                  }`}
                >
                  {mode === 'barcode' ? (
                    <ScanBarcode className="w-12 h-12 text-sky-400/70" />
                  ) : (
                    <QrCode className="w-12 h-12 text-sky-400/70" />
                  )}
                </div>
                <p className="text-sm font-medium text-slate-200">
                  Camera viewfinder ready
                </p>
                <p className="text-xs text-slate-400 mt-1 max-w-xs">
                  Click &ldquo;{t.scanner.startCamera}&rdquo; for live optical detection or upload an image from your gallery.
                </p>
              </div>
            )}
          </div>

          {/* Optical Controls Bar: Flashlight + Zoom */}
          <div className="p-4 border-t border-slate-800 bg-slate-950 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={toggleTorch}
              disabled={!scanning || !torchSupported}
              title={
                torchSupported
                  ? 'Toggle flashlight'
                  : 'Flashlight requires mobile camera hardware with torch support'
              }
              className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                torchOn
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-900 border border-slate-700 text-slate-200 hover:bg-slate-800 disabled:opacity-45'
              }`}
            >
              <Flashlight className="w-4 h-4" />
              <span>
                {t.scanner.flashlight}: {torchOn ? 'ON' : 'OFF'}
              </span>
            </button>

            <div className="flex items-center gap-2.5 flex-1 max-w-xs">
              <button
                type="button"
                onClick={() => void handleZoomChange(zoom - 0.25)}
                aria-label="Zoom out"
                className="min-w-[36px] min-h-[36px] rounded-lg bg-slate-900 border border-slate-700 text-slate-200 flex items-center justify-center hover:bg-slate-800"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <input
                type="range"
                min={1}
                max={3}
                step={0.1}
                value={zoom}
                onChange={(e) => void handleZoomChange(parseFloat(e.target.value))}
                aria-label={t.scanner.zoom}
                className="w-full accent-sky-500"
              />
              <button
                type="button"
                onClick={() => void handleZoomChange(zoom + 0.25)}
                aria-label="Zoom in"
                className="min-w-[36px] min-h-[36px] rounded-lg bg-slate-900 border border-slate-700 text-slate-200 flex items-center justify-center hover:bg-slate-800"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono tabular-nums text-slate-300 w-10 text-right">
                {zoom.toFixed(1)}x
              </span>
            </div>
          </div>
        </div>

        {/* Security Inspection & Action Panel */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {t.scanner.securityCheck}
            </h2>
            {lastResult && (
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {lastResult.format} · {lastResult.source}
              </span>
            )}
          </div>

          {!lastResult ? (
            <div className="py-10 text-center space-y-3">
              <ShieldCheck className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Awaiting QR or Barcode Input
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                Scanned payloads are inspected for phishing, unencrypted HTTP, shorteners, and executable schemes before any action runs.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Security Verdict */}
              <div
                className={`p-4 rounded-xl border flex items-start gap-3 ${
                  lastResult.report.status === 'danger'
                    ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900 text-red-900 dark:text-red-200'
                    : lastResult.report.status === 'warning'
                      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                      : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-900 dark:text-emerald-200'
                }`}
              >
                {lastResult.report.status === 'danger' ? (
                  <ShieldX className="w-5 h-5 shrink-0 mt-0.5" />
                ) : lastResult.report.status === 'warning' ? (
                  <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                ) : (
                  <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <p className="text-sm font-semibold">{lastResult.report.headline}</p>
                  <ul className="text-xs space-y-1 opacity-90">
                    {lastResult.report.notes.map((n, i) => (
                      <li key={i}>{n}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Raw Payload */}
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Decoded Payload
                </span>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-xs text-slate-800 dark:text-slate-200 break-all max-h-32 overflow-y-auto">
                  {lastResult.rawValue}
                </div>
              </div>

              {/* Action Controls */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied' : t.scanner.copyResult}</span>
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{t.scanner.shareResult}</span>
                </button>
              </div>

              {lastResult.report.canOpenExternal && lastResult.report.externalUrl && (
                <div className="pt-2 space-y-2">
                  {strictSecurity && !confirmExternalOpen ? (
                    <button
                      type="button"
                      onClick={() => setConfirmExternalOpen(true)}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-sky-600 hover:bg-slate-800 dark:hover:bg-sky-500 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>{t.scanner.openLink}</span>
                    </button>
                  ) : (
                    <a
                      href={lastResult.report.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Confirm &amp; Launch Destination</span>
                    </a>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={startCamera}
                className="w-full min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium transition-colors"
              >
                {t.scanner.scanAnother}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
