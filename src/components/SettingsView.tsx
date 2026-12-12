import { useEffect, useState } from 'react';
import { Camera, Globe, Moon, ShieldCheck, Sun, Volume2, RotateCcw } from 'lucide-react';
import type { AppSettings, LanguageCode } from '../types/qr';
import { LANGUAGE_NAMES } from '../i18n/translations';
import type { TranslationBundle } from '../i18n/translations';

interface SettingsViewProps {
  t: TranslationBundle;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  onReplaySplash: () => void;
}

export function SettingsView({
  t,
  settings,
  onUpdateSettings,
  onReplaySplash,
}: SettingsViewProps) {
  const [cameraPermission, setCameraPermission] = useState<string>('checking');

  useEffect(() => {
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions
        .query({ name: 'camera' as PermissionName })
        .then((status) => {
          setCameraPermission(status.state);
          status.onchange = () => setCameraPermission(status.state);
        })
        .catch(() => setCameraPermission('prompt'));
    } else {
      setCameraPermission('prompt');
    }
  }, []);

  const requestCameraPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach((tr) => tr.stop());
      setCameraPermission('granted');
    } catch {
      setCameraPermission('denied');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          {t.nav.settings}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Configure multilingual display, visual theme, optical scanner alerts, and browser camera permissions.
        </p>
      </div>

      {/* Language & Theme */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Globe className="w-5 h-5 text-sky-600 dark:text-sky-400 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {t.common.languageLabel}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Default Hindi &amp; English with instant regional switching.
              </p>
            </div>
          </div>
          <select
            value={settings.language}
            onChange={(e) =>
              void onUpdateSettings({ language: e.target.value as LanguageCode })
            }
            aria-label={t.common.languageLabel}
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm font-medium"
          >
            {(Object.keys(LANGUAGE_NAMES) as LanguageCode[]).map((code) => (
              <option key={code} value={code}>
                {LANGUAGE_NAMES[code]}
              </option>
            ))}
          </select>
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            {settings.theme === 'dark' ? (
              <Moon className="w-5 h-5 text-sky-400 mt-0.5" />
            ) : (
              <Sun className="w-5 h-5 text-amber-500 mt-0.5" />
            )}
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Appearance Theme
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch between Daylight Paper and Slate Dark Mode.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => void onUpdateSettings({ theme: 'light' })}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                settings.theme === 'light'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              Light
            </button>
            <button
              type="button"
              onClick={() => void onUpdateSettings({ theme: 'dark' })}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                settings.theme === 'dark'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              Dark
            </button>
          </div>
        </div>
      </div>

      {/* Scanner & Security Preferences */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
        {[
          {
            key: 'beepOnScan' as const,
            icon: Volume2,
            title: 'Audible Scan Chime',
            desc: 'Play a crisp optical tone immediately upon QR or barcode decode.',
          },
          {
            key: 'vibrateOnScan' as const,
            icon: Camera,
            title: 'Haptic Vibration Feedback',
            desc: 'Trigger short haptic pulse on supported mobile hardware.',
          },
          {
            key: 'autoSaveHistory' as const,
            icon: RotateCcw,
            title: 'Auto-Save Scan History',
            desc: 'Record decoded payloads locally and sync to PostgreSQL when signed in.',
          },
          {
            key: 'strictSecurityShield' as const,
            icon: ShieldCheck,
            title: 'Strict Link Confirmation Shield',
            desc: 'Always require two-step security confirmation before opening any scanned URL.',
          },
        ].map((item) => {
          const Icon = item.icon;
          const active = settings[item.key];
          return (
            <div key={item.key} className="p-5 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Icon className="w-5 h-5 text-slate-500 dark:text-slate-400 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={active}
                onClick={() => void onUpdateSettings({ [item.key]: !active })}
                className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                  active ? 'bg-sky-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    active ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>

      {/* Camera Permission Manager */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            Browser Camera Permission Status
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Current state: <strong className="capitalize">{cameraPermission}</strong>
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={requestCameraPermission}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-sky-600 text-white text-xs font-medium"
          >
            Test / Grant Camera
          </button>
          <button
            type="button"
            onClick={onReplaySplash}
            className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium"
          >
            Preview Splash
          </button>
        </div>
      </div>
    </div>
  );
}
