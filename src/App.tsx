import { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  Download,
  History,
  Home,
  IndianRupee,
  LayoutDashboard,
  Lock,
  Menu,
  Palette,
  QrCode,
  ScanBarcode,
  Settings as SettingsIcon,
  Shield,
  User as UserIcon,
  X,
} from 'lucide-react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { TRANSLATIONS } from './i18n/translations';
import type {
  AppSettings,
  GeneratedQrRecord,
  QrCustomizationState,
  QrTemplate,
  ScanRecord,
  ScreenId,
} from './types/qr';
import { SplashView } from './components/SplashView';
import { AuthView } from './components/AuthView';
import { HomeDashboardView } from './components/HomeDashboardView';
import { ScannerView } from './components/ScannerView';
import { GeneratorView } from './components/GeneratorView';
import { UpiGeneratorView } from './components/UpiGeneratorView';
import { BusinessQrView } from './components/BusinessQrView';
import { HistoryView } from './components/HistoryView';
import { StudioCustomizeView } from './components/StudioCustomizeView';
import { DownloadsView } from './components/DownloadsView';
import { ProfilePlansView } from './components/ProfilePlansView';
import { SettingsView } from './components/SettingsView';
import { PrivacyView } from './components/PrivacyView';
import { AdminDashboardView } from './components/AdminDashboardView';

const SETTINGS_STORAGE_KEY = 'qr_scanner_pro_settings_v1';
const LOCAL_SCANS_KEY = 'qr_scanner_pro_scans_v1';
const LOCAL_DOWNLOADS_KEY = 'qr_scanner_pro_downloads_v1';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  language: 'en',
  beepOnScan: true,
  vibrateOnScan: true,
  autoSaveHistory: true,
  strictSecurityShield: true,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function QrScannerProWorkspace() {
  const { profile, loading: authLoading, authError, getToken, signInWithGoogle, logout, setProfile } =
    useAuth();

  const [screen, setScreen] = useState<ScreenId>('splash');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const [settings, setSettings] = useState<AppSettings>(() =>
    readStorage<AppSettings>(SETTINGS_STORAGE_KEY, DEFAULT_SETTINGS)
  );
  const [scans, setScans] = useState<ScanRecord[]>(() =>
    readStorage<ScanRecord[]>(LOCAL_SCANS_KEY, [])
  );
  const [downloads, setDownloads] = useState<GeneratedQrRecord[]>(() =>
    readStorage<GeneratedQrRecord[]>(LOCAL_DOWNLOADS_KEY, [])
  );
  const [templates, setTemplates] = useState<QrTemplate[]>([]);

  const [studio, setStudio] = useState<QrCustomizationState>({
    title: 'QR SCANNER PRO Asset',
    qrType: 'url',
    payload: 'https://qrscannerpro.app',
    fgColor: '#0F172A',
    bgColor: '#FFFFFF',
    logoDataUrl: null,
    logoPreset: 'none',
    resolution: 1024,
  });

  const t = TRANSLATIONS[settings.language] || TRANSLATIONS.en;

  // Apply light/dark root class
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  // Load public templates catalog
  const loadTemplates = useCallback(async () => {
    try {
      const res = await fetch('/api/templates');
      if (res.ok) {
        const data = (await res.json()) as { templates: QrTemplate[] };
        setTemplates(data.templates || []);
      }
    } catch {
      // Non-fatal offline fallback
    }
  }, []);

  useEffect(() => {
    void loadTemplates();
  }, [loadTemplates]);

  // Sync user's PostgreSQL scans & downloads when signed in
  const loadCloudData = useCallback(async () => {
    const token = await getToken();
    if (!token) return;
    try {
      const [scansRes, gensRes] = await Promise.all([
        fetch('/api/scans', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/generated', { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (scansRes.ok) {
        const data = (await scansRes.json()) as { scans: ScanRecord[] };
        setScans(data.scans || []);
      }
      if (gensRes.ok) {
        const data = (await gensRes.json()) as { items: GeneratedQrRecord[] };
        setDownloads(data.items || []);
      }
    } catch {
      // Keep local cache if network unavailable
    }
  }, [getToken]);

  useEffect(() => {
    if (profile) {
      void loadCloudData();
      if (profile.language && profile.language !== settings.language) {
        setSettings((prev) => ({ ...prev, language: profile.language }));
      }
    }
  }, [profile, loadCloudData]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleUpdateSettings = async (patch: Partial<AppSettings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    if (patch.language && profile) {
      const token = await getToken();
      if (token) {
        const res = await fetch('/api/profile', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ language: patch.language }),
        });
        if (res.ok) {
          const body = (await res.json()) as { user: typeof profile };
          setProfile(body.user);
        }
      }
    }
  };

  const handleScanCaptured = async (payload: {
    rawValue: string;
    format: string;
    category: string;
    securityStatus: 'safe' | 'warning' | 'danger';
    securityNotes: string;
    source: 'camera' | 'gallery';
  }) => {
    if (!settings.autoSaveHistory) return;

    const token = await getToken();
    if (token && profile) {
      try {
        const res = await fetch('/api/scans', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const data = (await res.json()) as { scan: ScanRecord };
          setScans((prev) => [data.scan, ...prev]);
          return;
        }
      } catch {
        // Fallback to local storage
      }
    }

    const localItem: ScanRecord = {
      id: `local-${Date.now()}`,
      ...payload,
      createdAt: new Date().toISOString(),
    };
    setScans((prev) => {
      const next = [localItem, ...prev].slice(0, 100);
      localStorage.setItem(LOCAL_SCANS_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleDeleteScan = async (id: number | string) => {
    const token = await getToken();
    if (token && profile && typeof id === 'number') {
      await fetch(`/api/scans/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
    }
    setScans((prev) => {
      const next = prev.filter((item) => item.id !== id);
      localStorage.setItem(LOCAL_SCANS_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleClearScans = async () => {
    const token = await getToken();
    if (token && profile) {
      await fetch('/api/scans', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
    }
    setScans([]);
    localStorage.removeItem(LOCAL_SCANS_KEY);
  };

  const handleSaveGenerated = async (item: {
    title: string;
    qrType: string;
    payload: string;
    fgColor: string;
    bgColor: string;
    hasLogo: boolean;
    resolution: number;
    downloadFormat: string;
  }) => {
    const token = await getToken();
    if (token && profile) {
      try {
        const res = await fetch('/api/generated', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(item),
        });
        if (res.ok) {
          const data = (await res.json()) as { item: GeneratedQrRecord };
          setDownloads((prev) => [data.item, ...prev]);
          return;
        }
      } catch {
        // Fallback to local
      }
    }

    const localItem: GeneratedQrRecord = {
      id: `local-qr-${Date.now()}`,
      ...item,
      createdAt: new Date().toISOString(),
    };
    setDownloads((prev) => {
      const next = [localItem, ...prev].slice(0, 100);
      localStorage.setItem(LOCAL_DOWNLOADS_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleDeleteGenerated = async (id: number | string) => {
    const token = await getToken();
    if (token && profile && typeof id === 'number') {
      await fetch(`/api/generated/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
    }
    setDownloads((prev) => {
      const next = prev.filter((item) => item.id !== id);
      localStorage.setItem(LOCAL_DOWNLOADS_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleUpdatePlan = async (plan: 'free' | 'premium' | 'business') => {
    const token = await getToken();
    if (!token) return;
    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ plan }),
    });
    if (res.ok) {
      const body = (await res.json()) as { user: typeof profile };
      setProfile(body.user);
    }
  };

  const handleWipeAllData = async () => {
    const token = await getToken();
    if (token && profile) {
      await fetch('/api/privacy/data', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
    }
    setScans([]);
    setDownloads([]);
    localStorage.removeItem(LOCAL_SCANS_KEY);
    localStorage.removeItem(LOCAL_DOWNLOADS_KEY);
  };

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    const ok = await signInWithGoogle();
    setSigningIn(false);
    if (ok && screen === 'auth') {
      setScreen('home');
    }
  };

  const openStudioWith = (patch: Partial<QrCustomizationState>) => {
    setStudio((prev) => ({ ...prev, ...patch }));
    setScreen('customize');
  };

  const navigate = (nextScreen: ScreenId) => {
    setScreen(nextScreen);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (screen === 'splash') {
    return <SplashView onContinue={() => setScreen('home')} />;
  }

  const SIDEBAR_ITEMS: Array<{ id: ScreenId; label: string; icon: typeof Home }> = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'scanner', label: t.nav.scanner, icon: QrCode },
    { id: 'barcode', label: t.nav.barcode, icon: ScanBarcode },
    { id: 'generator', label: t.nav.generator, icon: LayoutDashboard },
    { id: 'upi', label: t.nav.upi, icon: IndianRupee },
    { id: 'business', label: t.nav.business, icon: Building2 },
    { id: 'customize', label: t.nav.customize, icon: Palette },
    { id: 'history', label: t.nav.history, icon: History },
    { id: 'downloads', label: t.nav.downloads, icon: Download },
    { id: 'profile', label: t.nav.profile, icon: UserIcon },
    { id: 'settings', label: t.nav.settings, icon: SettingsIcon },
    { id: 'privacy', label: t.nav.privacy, icon: Lock },
    { id: 'admin', label: t.nav.admin, icon: Shield },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop 3-Zone Top Bar + Compact Mobile Top Bar */}
      <header className="sticky top-0 z-30 h-14 lg:h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 lg:px-6 flex items-center justify-between gap-8 no-print">
        {/* Zone 1: Brand Wordmark (Single line element) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="text-base lg:text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            {t.appName}
          </button>
        </div>

        {/* Zone 2: 4–5 Clean Single-Line Text Nav Links */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
          {[
            { id: 'scanner' as const, label: t.nav.scanner },
            { id: 'generator' as const, label: t.nav.generator },
            { id: 'upi' as const, label: t.nav.upi },
            { id: 'history' as const, label: t.nav.history },
            { id: 'admin' as const, label: t.nav.admin },
          ].map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => navigate(link.id)}
              className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-0.5 ${
                screen === link.id
                  ? 'text-sky-600 dark:text-sky-400 border-b-2 border-sky-600 dark:border-sky-400'
                  : ''
              }`}
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="shrink-0">
          {profile ? (
            <button
              type="button"
              onClick={() => navigate('profile')}
              className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-sky-600 hover:bg-slate-800 dark:hover:bg-sky-500 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 max-w-[160px] truncate"
            >
              {profile.displayName}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('auth')}
              disabled={authLoading}
              className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-sky-600 hover:bg-slate-800 dark:hover:bg-sky-500 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.login}
            </button>
          )}
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full border-r border-slate-200 dark:border-slate-800 p-4 overflow-y-auto flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between px-2 py-1">
                <span className="font-bold text-base tracking-tight">{t.appName}</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-1">
                {SIDEBAR_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = screen === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(item.id)}
                      className={`w-full min-h-[44px] px-3 py-2 rounded-xl text-sm font-medium flex items-center gap-3 transition-colors ${
                        active
                          ? 'bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div className="flex-1 flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-64 shrink-0 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 justify-between no-print">
          <div className="space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`w-full min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-3 transition-colors ${
                    active
                      ? 'bg-slate-900 dark:bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Screen Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 overflow-x-hidden">
          {screen === 'auth' && (
            <AuthView
              t={t}
              authError={authError}
              signingIn={signingIn}
              onGoogleSignIn={handleGoogleSignIn}
              onContinueGuest={() => navigate('home')}
            />
          )}

          {screen === 'home' && (
            <HomeDashboardView
              t={t}
              profile={profile}
              scans={scans}
              downloadCount={downloads.length}
              onNavigate={navigate}
            />
          )}

          {screen === 'scanner' && (
            <ScannerView
              mode="qr"
              t={t}
              beepEnabled={settings.beepOnScan}
              vibrateEnabled={settings.vibrateOnScan}
              strictSecurity={settings.strictSecurityShield}
              onScanCaptured={handleScanCaptured}
            />
          )}

          {screen === 'barcode' && (
            <ScannerView
              mode="barcode"
              t={t}
              beepEnabled={settings.beepOnScan}
              vibrateEnabled={settings.vibrateOnScan}
              strictSecurity={settings.strictSecurityShield}
              onScanCaptured={handleScanCaptured}
            />
          )}

          {screen === 'generator' && (
            <GeneratorView
              t={t}
              templates={templates}
              studioState={studio}
              onOpenStudio={openStudioWith}
              onSaveGenerated={handleSaveGenerated}
            />
          )}

          {screen === 'upi' && (
            <UpiGeneratorView
              t={t}
              onOpenStudio={openStudioWith}
              onSaveGenerated={handleSaveGenerated}
            />
          )}

          {screen === 'business' && (
            <BusinessQrView
              onOpenStudio={openStudioWith}
              onSaveGenerated={handleSaveGenerated}
            />
          )}

          {screen === 'customize' && (
            <StudioCustomizeView
              studio={studio}
              onChange={setStudio}
              onSaveGenerated={handleSaveGenerated}
            />
          )}

          {screen === 'history' && (
            <HistoryView
              t={t}
              scans={scans}
              onDeleteScan={handleDeleteScan}
              onClearAll={handleClearScans}
              onLaunchScanner={() => navigate('scanner')}
            />
          )}

          {screen === 'downloads' && (
            <DownloadsView
              items={downloads}
              onDelete={handleDeleteGenerated}
              onOpenStudio={openStudioWith}
              onLaunchGenerator={() => navigate('generator')}
            />
          )}

          {screen === 'profile' && (
            <ProfilePlansView
              profile={profile}
              scanCount={scans.length}
              downloadCount={downloads.length}
              onSignIn={handleGoogleSignIn}
              onSignOut={logout}
              onUpdatePlan={handleUpdatePlan}
            />
          )}

          {screen === 'settings' && (
            <SettingsView
              t={t}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              onReplaySplash={() => navigate('splash')}
            />
          )}

          {screen === 'privacy' && <PrivacyView onWipeAllData={handleWipeAllData} />}

          {screen === 'admin' && (
            <AdminDashboardView
              profile={profile}
              getToken={getToken}
              onTemplatesChanged={loadTemplates}
              onSignIn={handleGoogleSignIn}
            />
          )}
        </main>
      </div>

      {/* Mobile Fixed Bottom Thumb Navigation Bar (4 primary tabs, <= 15% total viewport height with top bar) */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-4 items-center no-print"
      >
        {[
          { id: 'home' as const, label: 'Home', icon: Home },
          { id: 'scanner' as const, label: 'Scan', icon: QrCode },
          { id: 'generator' as const, label: 'Create', icon: Palette },
          { id: 'history' as const, label: 'History', icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = screen === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigate(tab.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 ${
                active
                  ? 'text-sky-600 dark:text-sky-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <QrScannerProWorkspace />
    </AuthProvider>
  );
}
