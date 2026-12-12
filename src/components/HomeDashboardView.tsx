import {
  QrCode,
  ScanBarcode,
  IndianRupee,
  Building2,
  Palette,
  History,
  ShieldCheck,
  ArrowRight,
  Download,
} from 'lucide-react';
import type { ScanRecord, ScreenId, UserProfile } from '../types/qr';
import type { TranslationBundle } from '../i18n/translations';

interface HomeDashboardViewProps {
  t: TranslationBundle;
  profile: UserProfile | null;
  scans: ScanRecord[];
  downloadCount: number;
  onNavigate: (screen: ScreenId) => void;
}

export function HomeDashboardView({
  t,
  profile,
  scans,
  downloadCount,
  onNavigate,
}: HomeDashboardViewProps) {
  const threatCount = scans.filter((s) => s.securityStatus !== 'safe').length;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Hero Optical Command Banner */}
      <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-medium text-sky-400">
            {t.appName} · Hindi &amp; English Multilingual Suite
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance leading-tight">
            {t.home.heroTitle}
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            {t.home.heroSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('scanner')}
            className="min-h-[46px] px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <QrCode className="w-4 h-4" />
            <span>{t.home.openScanner}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('generator')}
            className="min-h-[46px] px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <span>{t.home.createQr}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4-Column Tabular KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: t.home.totalScans, value: scans.length, icon: QrCode },
          { label: t.home.generatedCodes, value: downloadCount, icon: Download },
          { label: t.home.threatsBlocked, value: threatCount, icon: ShieldCheck },
          {
            label: t.home.currentPlan,
            value: (profile?.plan || 'free').toUpperCase(),
            icon: Building2,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2"
            >
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                <span className="text-xs font-medium truncate">{kpi.label}</span>
                <Icon className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
              </div>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {kpi.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Direct Tools Grid */}
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          {t.home.quickTools}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              id: 'scanner' as const,
              title: t.nav.scanner,
              desc: 'Camera & gallery decoding with flashlight, zoom & link security shield.',
              icon: QrCode,
            },
            {
              id: 'barcode' as const,
              title: t.nav.barcode,
              desc: 'Scan EAN-13, UPC-A, Code 128, ITF, and retail logistics labels.',
              icon: ScanBarcode,
            },
            {
              id: 'upi' as const,
              title: t.nav.upi,
              desc: 'Create NPCI UPI payment QR codes with merchant name & amount.',
              icon: IndianRupee,
            },
            {
              id: 'business' as const,
              title: t.nav.business,
              desc: 'Menus, digital visiting cards, shop payment standees & promos.',
              icon: Building2,
            },
            {
              id: 'customize' as const,
              title: t.nav.customize,
              desc: 'Brand colors, logo embedding, 4K resolution & printable sheets.',
              icon: Palette,
            },
            {
              id: 'history' as const,
              title: t.nav.history,
              desc: 'Search, copy, share, and audit previous QR & barcode scans.',
              icon: History,
            },
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onNavigate(tool.id)}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-sky-500 text-left transition-colors space-y-2 group"
              >
                <div className="flex items-center justify-between">
                  <Icon className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-sky-600 transition-colors" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {tool.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {tool.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Scan Activity */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {t.home.recentScans}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
          >
            {t.home.viewAll}
          </button>
        </div>

        {scans.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            {t.home.noScansYet}
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {scans.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <div className="min-w-0 space-y-1">
                  <p className="font-mono text-xs text-slate-900 dark:text-slate-100 truncate">
                    {item.rawValue}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {item.category.toUpperCase()} · {item.format} · {item.securityStatus.toUpperCase()}
                  </p>
                </div>
                <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
                  {new Date(item.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
