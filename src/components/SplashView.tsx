import { useEffect } from 'react';
import { QrCode, ArrowRight, ShieldCheck } from 'lucide-react';

interface SplashViewProps {
  onContinue: () => void;
}

export function SplashView({ onContinue }: SplashViewProps) {
  useEffect(() => {
    const timer = window.setTimeout(onContinue, 950);
    return () => window.clearTimeout(timer);
  }, [onContinue]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white px-6">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="mx-auto w-20 h-20 rounded-2xl bg-sky-500/10 border border-sky-400/30 flex items-center justify-center">
          <QrCode className="w-10 h-10 text-sky-400" strokeWidth={1.75} />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">QR SCANNER PRO</h1>
          <p className="text-sm text-slate-400">
            Precision Optical Scanner · UPI &amp; Business QR Studio
          </p>
        </div>
        <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-sky-400" />
          <span>In-browser optical verification active</span>
        </div>
        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-sm font-medium text-white transition-colors whitespace-nowrap"
        >
          <span>Launch Workspace</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
