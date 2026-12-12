import { useState } from 'react';
import { Lock, ShieldCheck, Trash2, Check } from 'lucide-react';

interface PrivacyViewProps {
  onWipeAllData: () => Promise<void>;
}

export function PrivacyView({ onWipeAllData }: PrivacyViewProps) {
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [wipedSuccess, setWipedSuccess] = useState(false);

  const handleWipe = async () => {
    await onWipeAllData();
    setConfirmWipe(false);
    setWipedSuccess(true);
    window.setTimeout(() => setWipedSuccess(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          Privacy Policy &amp; Data Governance
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Effective November 2026 · Transparent optical processing and user-controlled data deletion.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Lock className="w-4 h-4 text-sky-600" />
            <span>1. On-Device Optical Processing</span>
          </h2>
          <p>
            QR SCANNER PRO decodes QR codes, 1D/2D barcodes, and gallery images strictly inside your browser using local WebRTC camera streams and client-side decoding libraries. Video frames and uploaded gallery photos are never uploaded to external servers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-sky-600" />
            <span>2. Security Inspection &amp; Anti-Execution Policy</span>
          </h2>
          <p>
            Scanned payloads are never executed automatically. Before opening any website, the built-in Security Shield inspects URLs for raw IP hosts, punycode spoofing, unencrypted HTTP, shortened redirectors, and executable file extensions.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            3. UPI Payment Intents &amp; Verification Disclaimer
          </h2>
          <p>
            UPI QR codes generated or scanned in this application use the standard NPCI <code className="font-mono text-xs">upi://pay</code> URI specification. QR SCANNER PRO does not process funds or verify transaction completion. Merchants must always verify payment settlement directly through their authorized bank or payment gateway dashboard.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            4. Storage &amp; Right to Erasure
          </h2>
          <p>
            When signed in with Google, your scan history and saved QR configurations are stored in encrypted PostgreSQL storage linked strictly to your Firebase UID. Guest sessions store history solely in browser localStorage.
          </p>
        </section>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Erase All Cloud &amp; Local History
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Permanently remove all saved scans and generated QR downloads from this account.
            </p>
          </div>

          {!confirmWipe ? (
            <button
              type="button"
              onClick={() => setConfirmWipe(true)}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-medium inline-flex items-center gap-2 shrink-0"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete All My Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleWipe}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-red-700 text-white text-xs font-medium"
              >
                Confirm Permanent Erase
              </button>
              <button
                type="button"
                onClick={() => setConfirmWipe(false)}
                className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {wipedSuccess && (
          <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            <Check className="w-4 h-4" />
            <span>All local and cloud scan/generation records have been permanently deleted.</span>
          </div>
        )}
      </div>
    </div>
  );
}
