import { Download, Palette, QrCode, Trash2 } from 'lucide-react';
import { QrPreviewCanvas } from './QrPreviewCanvas';
import type { GeneratedQrRecord, QrCustomizationState } from '../types/qr';
import { downloadQrFile } from '../utils/qrRenderer';

interface DownloadsViewProps {
  items: GeneratedQrRecord[];
  onDelete: (id: number | string) => Promise<void>;
  onOpenStudio: (next: Partial<QrCustomizationState>) => void;
  onLaunchGenerator: () => void;
}

export function DownloadsView({
  items,
  onDelete,
  onOpenStudio,
  onLaunchGenerator,
}: DownloadsViewProps) {
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          My Downloads &amp; Saved QR Assets
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Re-export any saved QR code at high resolution or reopen it inside the Customization Studio.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-4">
          <QrCode className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              No saved QR downloads yet
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Generate and export a QR code from the Generator, UPI, or Business QR tools to archive it here.
            </p>
          </div>
          <button
            type="button"
            onClick={onLaunchGenerator}
            className="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-medium"
          >
            Create First QR Code
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {item.qrType} · {item.resolution}px · {item.downloadFormat.toUpperCase()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void onDelete(item.id)}
                    aria-label="Delete saved QR"
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-center"
                  style={{ backgroundColor: item.bgColor }}
                >
                  <QrPreviewCanvas
                    payload={item.payload}
                    fgColor={item.fgColor}
                    bgColor={item.bgColor}
                    size={150}
                  />
                </div>

                <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {item.payload}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() =>
                    void downloadQrFile(
                      {
                        payload: item.payload,
                        fgColor: item.fgColor,
                        bgColor: item.bgColor,
                        size: item.resolution,
                      },
                      'png',
                      item.title
                    )
                  }
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-sky-600 text-white text-xs font-medium inline-flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenStudio({
                      title: item.title,
                      qrType: item.qrType,
                      payload: item.payload,
                      fgColor: item.fgColor,
                      bgColor: item.bgColor,
                      resolution: item.resolution,
                    })
                  }
                  className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <Palette className="w-3.5 h-3.5" />
                  <span>Studio</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
