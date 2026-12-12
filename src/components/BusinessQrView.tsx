import { useMemo, useState } from 'react';
import {
  Building2,
  Package,
  Contact,
  Store,
  UtensilsCrossed,
  Star,
  Megaphone,
  Download,
  Palette,
  Printer,
} from 'lucide-react';
import { QrPreviewCanvas } from './QrPreviewCanvas';
import type { QrCustomizationState } from '../types/qr';
import { downloadQrFile } from '../utils/qrRenderer';

type BusinessPresetId =
  | 'business_profile'
  | 'product'
  | 'visiting_card'
  | 'shop_payment'
  | 'restaurant_menu'
  | 'feedback'
  | 'promo';

interface BusinessQrViewProps {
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

const BUSINESS_PRESETS: Array<{
  id: BusinessPresetId;
  label: string;
  subtitle: string;
  icon: typeof Building2;
  fg: string;
  bg: string;
}> = [
  {
    id: 'business_profile',
    label: 'Business Profile QR',
    subtitle: 'Company overview, address & hours',
    icon: Building2,
    fg: '#0F172A',
    bg: '#FFFFFF',
  },
  {
    id: 'product',
    label: 'Product & SKU QR',
    subtitle: 'Warranty, batch & authenticity link',
    icon: Package,
    fg: '#064E3B',
    bg: '#ECFDF5',
  },
  {
    id: 'visiting_card',
    label: 'Digital Visiting Card',
    subtitle: 'Instant vCard contact save',
    icon: Contact,
    fg: '#1E293B',
    bg: '#F8FAFC',
  },
  {
    id: 'shop_payment',
    label: 'Shop Payment QR',
    subtitle: 'Counter standee UPI checkout',
    icon: Store,
    fg: '#0369A1',
    bg: '#F0F9FF',
  },
  {
    id: 'restaurant_menu',
    label: 'Restaurant Menu QR',
    subtitle: 'Tabletop contactless menu link',
    icon: UtensilsCrossed,
    fg: '#451A03',
    bg: '#FFFBEB',
  },
  {
    id: 'feedback',
    label: 'Customer Feedback QR',
    subtitle: 'Google review & NPS survey',
    icon: Star,
    fg: '#7C2D12',
    bg: '#FFF7ED',
  },
  {
    id: 'promo',
    label: 'Website Promotion QR',
    subtitle: 'UTM tracked campaign landing page',
    icon: Megaphone,
    fg: '#881337',
    bg: '#FFF1F2',
  },
];

export function BusinessQrView({ onOpenStudio, onSaveGenerated }: BusinessQrViewProps) {
  const [selected, setSelected] = useState<BusinessPresetId>('restaurant_menu');
  const [brandName, setBrandName] = useState('Saffron & Stone Bistro');
  const [primaryUrl, setPrimaryUrl] = useState('https://saffronbistro.in/menu');
  const [secondaryDetail, setSecondaryDetail] = useState('Table 04');
  const [upiVpa, setUpiVpa] = useState('saffron@okicici');
  const [phone, setPhone] = useState('+919876543210');
  const [imgFailed, setImgFailed] = useState(false);

  const activeMeta = BUSINESS_PRESETS.find((p) => p.id === selected) || BUSINESS_PRESETS[0];

  const payload = useMemo(() => {
    switch (selected) {
      case 'shop_payment':
        return `upi://pay?pa=${encodeURIComponent(upiVpa)}&pn=${encodeURIComponent(brandName)}&cu=INR`;
      case 'visiting_card':
        return `BEGIN:VCARD\nVERSION:3.0\nFN:${brandName}\nTITLE:${secondaryDetail}\nTEL:${phone}\nURL:${primaryUrl}\nEND:VCARD`;
      case 'restaurant_menu':
        return `${primaryUrl}?table=${encodeURIComponent(secondaryDetail)}`;
      case 'promo':
        return `${primaryUrl}?utm_source=qr_standee&utm_campaign=${encodeURIComponent(secondaryDetail)}`;
      case 'product':
        return `${primaryUrl}?sku=${encodeURIComponent(secondaryDetail)}`;
      default:
        return primaryUrl;
    }
  }, [selected, brandName, primaryUrl, secondaryDetail, upiVpa, phone]);

  const handleExport = async () => {
    await downloadQrFile(
      {
        payload,
        fgColor: activeMeta.fg,
        bgColor: activeMeta.bg,
        size: 2048,
        logoPreset: 'store',
      },
      'png',
      `${selected}-${brandName}`
    );
    await onSaveGenerated({
      title: `${activeMeta.label}: ${brandName}`,
      qrType: selected,
      payload,
      fgColor: activeMeta.fg,
      bgColor: activeMeta.bg,
      hasLogo: true,
      resolution: 2048,
      downloadFormat: 'png',
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-3">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Business &amp; Retail QR Suite
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Ready-to-print QR architectures tailored for hospitality menus, retail counter standees, digital visiting cards, and verified product packaging.
          </p>
        </div>
        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 h-44">
          {!imgFailed ? (
            <img
              src="/src/assets/images/printable_standee_desk_1794907991520.jpg"
              alt="Tabletop commercial QR standee showcase"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-800 dark:to-slate-900">
              <Store className="w-10 h-10 text-slate-500" />
            </div>
          )}
        </div>
      </div>

      {/* 7 Business Modules */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {BUSINESS_PRESETS.map((preset) => {
          const Icon = preset.icon;
          const isSelected = selected === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => setSelected(preset.id)}
              className={`p-4 rounded-2xl border text-left transition-colors space-y-1.5 ${
                isSelected
                  ? 'bg-slate-900 dark:bg-sky-600 border-slate-900 dark:border-sky-600 text-white'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 hover:border-sky-500'
              }`}
            >
              <Icon className={`w-5 h-5 ${isSelected ? 'text-sky-300 dark:text-white' : 'text-sky-600 dark:text-sky-400'}`} />
              <p className="text-sm font-semibold">{preset.label}</p>
              <p className={`text-xs ${isSelected ? 'text-slate-300 dark:text-sky-100' : 'text-slate-500 dark:text-slate-400'}`}>
                {preset.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {activeMeta.label} Configuration
          </h2>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Brand / Store / Contact Name
            </label>
            <input
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>

          {selected === 'shop_payment' ? (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Shop UPI VPA
              </label>
              <input
                type="text"
                value={upiVpa}
                onChange={(e) => setUpiVpa(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
              />
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Destination URL
              </label>
              <input
                type="url"
                value={primaryUrl}
                onChange={(e) => setPrimaryUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {selected === 'restaurant_menu'
                  ? 'Table Number'
                  : selected === 'product'
                    ? 'SKU / Batch Code'
                    : selected === 'promo'
                      ? 'Campaign Tag'
                      : 'Role / Tagline'}
              </label>
              <input
                type="text"
                value={secondaryDetail}
                onChange={(e) => setSecondaryDetail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Business Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div
            className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col items-center text-center space-y-3"
            style={{ backgroundColor: activeMeta.bg }}
          >
            <p className="text-sm font-bold" style={{ color: activeMeta.fg }}>
              {brandName}
            </p>
            <QrPreviewCanvas
              payload={payload}
              fgColor={activeMeta.fg}
              bgColor={activeMeta.bg}
              logoPreset="store"
              size={210}
            />
            <p className="text-xs font-medium opacity-80" style={{ color: activeMeta.fg }}>
              {activeMeta.label} · {secondaryDetail}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleExport}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-sky-600 hover:bg-slate-800 dark:hover:bg-sky-500 text-white text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export Print PNG</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenStudio({
                  title: `${activeMeta.label}: ${brandName}`,
                  qrType: selected,
                  payload,
                  fgColor: activeMeta.fg,
                  bgColor: activeMeta.bg,
                  logoPreset: 'store',
                })
              }
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Palette className="w-4 h-4" />
              <span>Edit in Studio</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="w-full min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print Tabletop Standee</span>
          </button>
        </div>
      </div>
    </div>
  );
}
