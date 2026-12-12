import { useMemo, useState } from 'react';
import {
  Globe,
  MessageSquare,
  Phone,
  Mail,
  Wifi,
  Contact,
  IndianRupee,
  MapPin,
  Share2,
  Building2,
  Download,
  Palette,
  Printer,
  Check,
  Copy,
} from 'lucide-react';
import { QrPreviewCanvas } from './QrPreviewCanvas';
import type { QrCustomizationState, QrTemplate } from '../types/qr';
import type { TranslationBundle } from '../i18n/translations';
import { downloadQrFile } from '../utils/qrRenderer';

type GeneratorTypeId =
  | 'url'
  | 'text'
  | 'phone'
  | 'email'
  | 'whatsapp'
  | 'wifi'
  | 'vcard'
  | 'upi'
  | 'maps'
  | 'social'
  | 'business';

interface GeneratorViewProps {
  t: TranslationBundle;
  templates: QrTemplate[];
  studioState: QrCustomizationState;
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

const QR_TYPES: Array<{ id: GeneratorTypeId; label: string; icon: typeof Globe }> = [
  { id: 'url', label: 'Website URL', icon: Globe },
  { id: 'text', label: 'Text & Note', icon: MessageSquare },
  { id: 'phone', label: 'Mobile Number', icon: Phone },
  { id: 'email', label: 'Email Address', icon: Mail },
  { id: 'whatsapp', label: 'WhatsApp Link', icon: MessageSquare },
  { id: 'wifi', label: 'Wi-Fi Password', icon: Wifi },
  { id: 'vcard', label: 'Contact vCard', icon: Contact },
  { id: 'upi', label: 'UPI Payment ID', icon: IndianRupee },
  { id: 'maps', label: 'Google Maps', icon: MapPin },
  { id: 'social', label: 'Social Profile', icon: Share2 },
  { id: 'business', label: 'Business Info', icon: Building2 },
];

export function GeneratorView({
  t,
  templates,
  studioState,
  onOpenStudio,
  onSaveGenerated,
}: GeneratorViewProps) {
  const [activeType, setActiveType] = useState<GeneratorTypeId>('url');
  const [fgColor, setFgColor] = useState(studioState.fgColor || '#0F172A');
  const [bgColor, setBgColor] = useState(studioState.bgColor || '#FFFFFF');
  const [savedToast, setSavedToast] = useState(false);
  const [copiedPayload, setCopiedPayload] = useState(false);

  // Form fields for all 11 QR types
  const [urlInput, setUrlInput] = useState('https://qrscannerpro.app');
  const [textInput, setTextInput] = useState('Welcome to QR SCANNER PRO');
  const [phoneInput, setPhoneInput] = useState('+919876543210');
  const [emailTo, setEmailTo] = useState('hello@company.com');
  const [emailSubject, setEmailSubject] = useState('Product Inquiry');
  const [emailBody, setEmailBody] = useState('Hello, I scanned your QR code.');
  const [waPhone, setWaPhone] = useState('919876543210');
  const [waText, setWaText] = useState('Hi! I would like to know more.');
  const [wifiSsid, setWifiSsid] = useState('Office_Guest_5G');
  const [wifiPass, setWifiPass] = useState('SecurePass2026');
  const [wifiAuth, setWifiAuth] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [vcName, setVcName] = useState('Aarav Sharma');
  const [vcOrg, setVcOrg] = useState('Apex Digital Studio');
  const [vcPhone, setVcPhone] = useState('+919876543210');
  const [vcEmail, setVcEmail] = useState('aarav@apexstudio.in');
  const [vcWeb, setVcWeb] = useState('https://apexstudio.in');
  const [upiVpa, setUpiVpa] = useState('merchant@okicici');
  const [upiName, setUpiName] = useState('Apex Retail Store');
  const [upiAmount, setUpiAmount] = useState('');
  const [mapLat, setMapLat] = useState('28.6139');
  const [mapLng, setMapLng] = useState('77.2090');
  const [mapQuery, setMapQuery] = useState('');
  const [socialPlatform, setSocialPlatform] = useState('instagram.com/');
  const [socialHandle, setSocialHandle] = useState('qrscannerpro');
  const [bizName, setBizName] = useState('Apex Coffee Roasters');
  const [bizHours, setBizHours] = useState('Mon-Sun 08:00-22:00');
  const [bizPhone, setBizPhone] = useState('+919811223344');
  const [bizAddress, setBizAddress] = useState('Connaught Place, New Delhi');

  const computed = useMemo(() => {
    switch (activeType) {
      case 'url': {
        const val = urlInput.trim();
        return {
          title: val.replace(/^https?:\/\//, '').slice(0, 48) || 'Website QR',
          payload: /^https?:\/\//i.test(val) ? val : `https://${val}`,
        };
      }
      case 'text':
        return { title: textInput.slice(0, 40) || 'Text QR', payload: textInput || ' ' };
      case 'phone':
        return { title: `Call ${phoneInput}`, payload: `tel:${phoneInput.replace(/\s+/g, '')}` };
      case 'email':
        return {
          title: `Email ${emailTo}`,
          payload: `mailto:${emailTo}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`,
        };
      case 'whatsapp':
        return {
          title: `WhatsApp ${waPhone}`,
          payload: `https://wa.me/${waPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(waText)}`,
        };
      case 'wifi':
        return {
          title: `Wi-Fi: ${wifiSsid}`,
          payload: `WIFI:T:${wifiAuth};S:${wifiSsid};P:${wifiAuth === 'nopass' ? '' : wifiPass};H:false;;`,
        };
      case 'vcard':
        return {
          title: `vCard: ${vcName}`,
          payload: [
            'BEGIN:VCARD',
            'VERSION:3.0',
            `FN:${vcName}`,
            `ORG:${vcOrg}`,
            `TEL:${vcPhone}`,
            `EMAIL:${vcEmail}`,
            `URL:${vcWeb}`,
            'END:VCARD',
          ].join('\n'),
        };
      case 'upi': {
        const params = new URLSearchParams({ pa: upiVpa, pn: upiName, cu: 'INR' });
        if (upiAmount.trim()) params.set('am', upiAmount.trim());
        return { title: `UPI: ${upiName}`, payload: `upi://pay?${params.toString()}` };
      }
      case 'maps':
        return {
          title: mapQuery.trim() ? `Map: ${mapQuery}` : `Map (${mapLat}, ${mapLng})`,
          payload: mapQuery.trim()
            ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`
            : `https://www.google.com/maps?q=${mapLat},${mapLng}`,
        };
      case 'social':
        return {
          title: `@${socialHandle}`,
          payload: `https://${socialPlatform}${socialHandle.replace(/^@/, '')}`,
        };
      case 'business':
        return {
          title: bizName,
          payload: `${bizName}\nHours: ${bizHours}\nPhone: ${bizPhone}\nAddress: ${bizAddress}`,
        };
    }
  }, [
    activeType,
    urlInput,
    textInput,
    phoneInput,
    emailTo,
    emailSubject,
    emailBody,
    waPhone,
    waText,
    wifiSsid,
    wifiPass,
    wifiAuth,
    vcName,
    vcOrg,
    vcPhone,
    vcEmail,
    vcWeb,
    upiVpa,
    upiName,
    upiAmount,
    mapLat,
    mapLng,
    mapQuery,
    socialPlatform,
    socialHandle,
    bizName,
    bizHours,
    bizPhone,
    bizAddress,
  ]);

  const handleDownload = async (format: 'png' | 'jpg' | 'svg') => {
    await downloadQrFile(
      {
        payload: computed.payload,
        fgColor,
        bgColor,
        size: 1024,
      },
      format,
      computed.title
    );
    await onSaveGenerated({
      title: computed.title,
      qrType: activeType,
      payload: computed.payload,
      fgColor,
      bgColor,
      hasLogo: false,
      resolution: 1024,
      downloadFormat: format,
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          {t.nav.generator}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Build precision QR codes across 11 standard formats with live canvas rendering and instant export.
        </p>
      </div>

      {/* Format Selector Tabs */}
      <div className="flex flex-wrap gap-2">
        {QR_TYPES.map((item) => {
          const Icon = item.icon;
          const active = activeType === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveType(item.id)}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-slate-900 dark:bg-sky-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Area */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          {activeType === 'url' && (
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Destination Website URL
              </label>
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
          )}

          {activeType === 'text' && (
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Plain Text or Message
              </label>
              <textarea
                rows={4}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>
          )}

          {activeType === 'phone' && (
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Mobile / Telephone Number
              </label>
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
              />
            </div>
          )}

          {activeType === 'email' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Recipient Email</label>
                <input
                  type="email"
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Subject</label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Message Body</label>
                <textarea
                  rows={3}
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
            </div>
          )}

          {activeType === 'whatsapp' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  WhatsApp Number (with country code)
                </label>
                <input
                  type="tel"
                  value={waPhone}
                  onChange={(e) => setWaPhone(e.target.value)}
                  placeholder="919876543210"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Pre-filled Message
                </label>
                <textarea
                  rows={3}
                  value={waText}
                  onChange={(e) => setWaText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
            </div>
          )}

          {activeType === 'wifi' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Network Name (SSID)</label>
                <input
                  type="text"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Security Type</label>
                  <select
                    value={wifiAuth}
                    onChange={(e) => setWifiAuth(e.target.value as 'WPA' | 'WEP' | 'nopass')}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                  >
                    <option value="WPA">WPA / WPA2 / WPA3</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">Open (No Password)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Password</label>
                  <input
                    type="text"
                    disabled={wifiAuth === 'nopass'}
                    value={wifiPass}
                    onChange={(e) => setWifiPass(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono disabled:opacity-50"
                  />
                </div>
              </div>
            </div>
          )}

          {activeType === 'vcard' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Full Name</label>
                <input
                  type="text"
                  value={vcName}
                  onChange={(e) => setVcName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Organization</label>
                <input
                  type="text"
                  value={vcOrg}
                  onChange={(e) => setVcOrg(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Phone</label>
                <input
                  type="tel"
                  value={vcPhone}
                  onChange={(e) => setVcPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Email</label>
                <input
                  type="email"
                  value={vcEmail}
                  onChange={(e) => setVcEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Website</label>
                <input
                  type="url"
                  value={vcWeb}
                  onChange={(e) => setVcWeb(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
            </div>
          )}

          {activeType === 'upi' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">UPI ID (VPA)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={upiVpa}
                    onChange={(e) => setUpiVpa(e.target.value)}
                    className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(upiVpa.trim());
                      setCopiedPayload(true);
                      window.setTimeout(() => setCopiedPayload(false), 1800);
                    }}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 shrink-0 transition-colors whitespace-nowrap"
                  >
                    {copiedPayload ? (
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
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Payee Name</label>
                <input
                  type="text"
                  value={upiName}
                  onChange={(e) => setUpiName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Fixed Amount (optional INR)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={upiAmount}
                  onChange={(e) => setUpiAmount(e.target.value)}
                  placeholder="Leave blank for open amount"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
                />
              </div>
            </div>
          )}

          {activeType === 'maps' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Place / Store Search Query (optional)
                </label>
                <input
                  type="text"
                  value={mapQuery}
                  onChange={(e) => setMapQuery(e.target.value)}
                  placeholder="e.g. India Gate New Delhi"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Latitude</label>
                  <input
                    type="text"
                    value={mapLat}
                    onChange={(e) => setMapLat(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Longitude</label>
                  <input
                    type="text"
                    value={mapLng}
                    onChange={(e) => setMapLng(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {activeType === 'social' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Platform</label>
                <select
                  value={socialPlatform}
                  onChange={(e) => setSocialPlatform(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                >
                  <option value="instagram.com/">Instagram</option>
                  <option value="x.com/">X (Twitter)</option>
                  <option value="linkedin.com/in/">LinkedIn</option>
                  <option value="youtube.com/@">YouTube</option>
                  <option value="facebook.com/">Facebook</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Username / Handle</label>
                <input
                  type="text"
                  value={socialHandle}
                  onChange={(e) => setSocialHandle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
            </div>
          )}

          {activeType === 'business' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Business Name</label>
                <input
                  type="text"
                  value={bizName}
                  onChange={(e) => setBizName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Operating Hours</label>
                <input
                  type="text"
                  value={bizHours}
                  onChange={(e) => setBizHours(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Support Phone</label>
                <input
                  type="tel"
                  value={bizPhone}
                  onChange={(e) => setBizPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Location Address</label>
                <input
                  type="text"
                  value={bizAddress}
                  onChange={(e) => setBizAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>
            </div>
          )}

          {/* Quick Templates from PostgreSQL */}
          {templates.length > 0 && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Apply Curated Style Preset
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {templates.slice(0, 6).map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setFgColor(tpl.fgColor);
                      setBgColor(tpl.bgColor);
                    }}
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-sky-500 text-left transition-colors flex items-center gap-2.5"
                  >
                    <span
                      className="w-5 h-5 rounded-md border border-slate-300 shrink-0"
                      style={{ background: tpl.fgColor }}
                    />
                    <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                      {tpl.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Live QR Preview Card */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white truncate">
              {computed.title}
            </h2>
            <button
              type="button"
              onClick={() =>
                onOpenStudio({
                  title: computed.title,
                  qrType: activeType,
                  payload: computed.payload,
                  fgColor,
                  bgColor,
                })
              }
              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Palette className="w-3.5 h-3.5" />
              <span>{t.common.customizeStyle}</span>
            </button>
          </div>

          <div
            className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-center"
            style={{ backgroundColor: bgColor }}
          >
            <QrPreviewCanvas
              payload={computed.payload}
              fgColor={fgColor}
              bgColor={bgColor}
              size={240}
            />
          </div>

          <div className="text-xs font-mono text-slate-500 dark:text-slate-400 break-all bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 max-h-24 overflow-y-auto">
            {computed.payload}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => void handleDownload('png')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-sky-600 hover:bg-slate-800 dark:hover:bg-sky-500 text-white text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>{t.common.downloadPng}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleDownload('jpg')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>{t.common.downloadJpg}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleDownload('svg')}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>{t.common.downloadSvg}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>{t.common.printQr}</span>
            </button>
          </div>

          {savedToast && (
            <div className="flex items-center justify-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              <Check className="w-4 h-4" />
              <span>Exported &amp; saved to My Downloads</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
