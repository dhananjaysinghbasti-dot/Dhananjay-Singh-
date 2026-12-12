import { useMemo, useState } from 'react';
import {
  Copy,
  ExternalLink,
  Search,
  Share2,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  Trash2,
  Check,
  ScanLine,
} from 'lucide-react';
import type { ScanRecord } from '../types/qr';
import type { TranslationBundle } from '../i18n/translations';

interface HistoryViewProps {
  t: TranslationBundle;
  scans: ScanRecord[];
  onDeleteScan: (id: number | string) => Promise<void>;
  onClearAll: () => Promise<void>;
  onLaunchScanner: () => void;
}

export function HistoryView({
  t,
  scans,
  onDeleteScan,
  onClearAll,
  onLaunchScanner,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<number | string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scans.filter((item) => {
      if (categoryFilter === 'flagged' && item.securityStatus === 'safe') return false;
      if (
        categoryFilter !== 'all' &&
        categoryFilter !== 'flagged' &&
        item.category !== categoryFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.rawValue.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.format.toLowerCase().includes(q)
      );
    });
  }, [scans, query, categoryFilter]);

  const handleCopy = async (id: number | string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const handleShare = async (text: string) => {
    if (navigator.share) {
      await navigator.share({ title: 'QR Scan Result', text }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(text);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {t.nav.history}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {scans.length} recorded scans · Search, copy, share, or delete records anytime.
          </p>
        </div>

        {scans.length > 0 && (
          <div>
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-medium inline-flex items-center gap-2 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>{t.common.deleteAll}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await onClearAll();
                    setConfirmClear(false);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-medium"
                >
                  Confirm Delete All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.common.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
          {[
            { id: 'all', label: 'All' },
            { id: 'url', label: 'URLs' },
            { id: 'upi', label: 'UPI' },
            { id: 'wifi', label: 'Wi-Fi' },
            { id: 'barcode', label: 'Barcodes' },
            { id: 'flagged', label: 'Flagged' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategoryFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === tab.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* History List */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-4">
          <ScanLine className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {scans.length === 0 ? 'No scan records yet' : 'No matching scan records'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {scans.length === 0
                ? 'Start the live QR or Barcode scanner to record verified results.'
                : 'Try adjusting your search query or category filter.'}
            </p>
          </div>
          {scans.length === 0 && (
            <button
              type="button"
              onClick={onLaunchScanner}
              className="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-medium"
            >
              {t.home.openScanner}
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
          {filtered.map((item) => {
            const isUrl =
              item.rawValue.startsWith('https://') || item.rawValue.startsWith('http://');
            return (
              <div
                key={item.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    {item.securityStatus === 'danger' ? (
                      <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 font-medium">
                        <ShieldX className="w-3.5 h-3.5" />
                        <span>Blocked</span>
                      </span>
                    ) : item.securityStatus === 'warning' ? (
                      <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>Caution</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Safe</span>
                      </span>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="uppercase font-mono">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{item.format}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <p className="font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 break-all">
                    {item.rawValue}
                  </p>
                  {item.securityNotes && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.securityNotes}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {isUrl && item.securityStatus !== 'danger' && (
                    <a
                      href={item.rawValue}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open URL"
                      className="min-w-[40px] min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleCopy(item.id, item.rawValue)}
                    title="Copy payload"
                    className="min-w-[40px] min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleShare(item.rawValue)}
                    title="Share"
                    className="min-w-[40px] min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDeleteScan(item.id)}
                    title="Delete record"
                    className="min-w-[40px] min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
