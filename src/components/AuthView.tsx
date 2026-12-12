import { ShieldCheck, QrCode, Cloud, Smartphone, ArrowRight } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';

interface AuthViewProps {
  t: TranslationBundle;
  authError: string | null;
  signingIn: boolean;
  onGoogleSignIn: () => Promise<void>;
  onContinueGuest: () => void;
}

export function AuthView({
  t,
  authError,
  signingIn,
  onGoogleSignIn,
  onContinueGuest,
}: AuthViewProps) {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        <div className="bg-slate-900 text-white rounded-2xl p-8 flex flex-col justify-between border border-slate-800">
          <div className="space-y-6">
            <div className="w-12 h-12 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center">
              <QrCode className="w-6 h-6 text-sky-400" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold tracking-tight text-balance">
                {t.appName}
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                {t.tagline}
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-8 border-t border-slate-800 mt-8">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-white">Pre-Launch Security Shield</p>
                <p className="text-xs text-slate-400">
                  Every QR link and UPI intent is inspected before opening external apps.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Cloud className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-white">PostgreSQL Cloud Sync</p>
                <p className="text-xs text-slate-400">
                  Persist scan history, high-resolution downloads, and business templates across devices.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Smartphone className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-white">Hindi, English &amp; Regional Support</p>
                <p className="text-xs text-slate-400">
                  Instant UI switching across English, Hindi, Marathi, Spanish, and French.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 border border-slate-200 dark:border-slate-800 flex flex-col justify-center space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Account Access
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Sign in with Google to sync scan history, custom QR downloads, and admin controls, or continue directly as a guest.
            </p>
          </div>

          {authError && (
            <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
              {authError}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              disabled={signingIn}
              onClick={onGoogleSignIn}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-sky-600 hover:bg-slate-800 dark:hover:bg-sky-500 text-white text-sm font-medium transition-colors flex items-center justify-center gap-2.5 disabled:opacity-60"
            >
              <span>{signingIn ? 'Connecting...' : t.common.signInGoogle}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onContinueGuest}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 text-sm font-medium transition-colors"
            >
              {t.common.continueGuest}
            </button>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Camera processing runs locally inside your browser. Raw video frames are never transmitted or stored on our servers.
          </p>
        </div>
      </div>
    </div>
  );
}
