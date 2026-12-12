import { useState } from 'react';
import { Check, LogOut, ShieldCheck, User as UserIcon } from 'lucide-react';
import type { UserProfile } from '../types/qr';

interface ProfilePlansViewProps {
  profile: UserProfile | null;
  scanCount: number;
  downloadCount: number;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onUpdatePlan: (plan: 'free' | 'premium' | 'business') => Promise<void>;
}

const PLANS: Array<{
  id: 'free' | 'premium' | 'business';
  audience: string;
  name: string;
  price: string;
  limits: string[];
}> = [
  {
    id: 'free',
    audience: 'For personal everyday scanning',
    name: 'Free Starter',
    price: '₹0 / month',
    limits: [
      'Unlimited QR & Barcode scanning',
      'Standard 512px & 1024px PNG/JPG export',
      'URL Security Shield inspection',
      'Ad-supported free utility access',
    ],
  },
  {
    id: 'premium',
    audience: 'For creators & power users',
    name: 'Premium Pro',
    price: '₹249 / month',
    limits: [
      'Ad-free scanning & generation workspace',
      'Custom brand logo embedding (Level H)',
      'Up to 4096px 4K Print & Vector SVG export',
      'Cloud PostgreSQL sync across devices',
    ],
  },
  {
    id: 'business',
    audience: 'For shops, restaurants & teams',
    name: 'Business Suite',
    price: '₹899 / month',
    limits: [
      'All 7 Business & Standee QR templates',
      'Custom branding & multi-table menu packs',
      'Admin analytics & CSV/JSON export reports',
      'Priority template catalog access',
    ],
  },
];

export function ProfilePlansView({
  profile,
  scanCount,
  downloadCount,
  onSignIn,
  onSignOut,
  onUpdatePlan,
}: ProfilePlansViewProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [updatingPlan, setUpdatingPlan] = useState<string | null>(null);

  const avatarSrc =
    profile?.photoUrl || '/src/assets/images/avatar_admin_profile_1794907992008.jpg';

  const handlePlanSelect = async (planId: 'free' | 'premium' | 'business') => {
    setUpdatingPlan(planId);
    await onUpdatePlan(planId);
    setUpdatingPlan(null);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Account Summary */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 shrink-0">
            {!imgFailed ? (
              <img
                src={avatarSrc}
                alt={profile?.displayName || 'User profile'}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <UserIcon className="w-7 h-7 text-slate-500" />
              </div>
            )}
          </div>
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              {profile ? profile.displayName : 'Guest Workspace'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {profile ? (
                <>
                  {profile.email} · Role: <span className="capitalize">{profile.role}</span> · Plan:{' '}
                  <span className="capitalize font-medium text-sky-600 dark:text-sky-400">
                    {profile.plan}
                  </span>
                </>
              ) : (
                'Sign in with Google to persist profile, scan history, and plan tier in PostgreSQL.'
              )}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {scanCount} scans recorded · {downloadCount} QR assets saved
            </p>
          </div>
        </div>

        <div>
          {profile ? (
            <button
              type="button"
              onClick={onSignOut}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium inline-flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium inline-flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Sign in with Google</span>
            </button>
          )}
        </div>
      </div>

      {/* Monetization Plans */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
            Subscription &amp; Business Plans
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Select a workspace tier matching your personal scanning or commercial branding requirements.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PLANS.map((plan) => {
            const isCurrent = (profile?.plan || 'free') === plan.id;
            return (
              <div
                key={plan.id}
                className={`rounded-2xl border p-6 flex flex-col justify-between space-y-6 ${
                  isCurrent
                    ? 'bg-slate-900 text-white border-slate-900 dark:border-sky-500'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100'
                }`}
              >
                <div className="space-y-4">
                  <div className="space-y-1">
                    <p className={`text-xs ${isCurrent ? 'text-sky-300' : 'text-slate-500 dark:text-slate-400'}`}>
                      {plan.audience}
                    </p>
                    <h3 className="text-lg font-bold">{plan.name}</h3>
                    <p className="text-2xl font-bold font-mono tabular-nums pt-1">{plan.price}</p>
                  </div>

                  <ul className="space-y-2.5 pt-3 border-t border-slate-200/20">
                    {plan.limits.map((lim) => (
                      <li key={lim} className="flex items-start gap-2.5 text-xs">
                        <Check className={`w-4 h-4 shrink-0 mt-0.5 ${isCurrent ? 'text-sky-400' : 'text-sky-600'}`} />
                        <span>{lim}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={isCurrent || !profile || updatingPlan === plan.id}
                  onClick={() => void handlePlanSelect(plan.id)}
                  className={`w-full min-h-[44px] px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
                    isCurrent
                      ? 'bg-sky-600 text-white cursor-default'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white disabled:opacity-50'
                  }`}
                >
                  {isCurrent
                    ? 'Current Active Plan'
                    : !profile
                      ? 'Sign in to Switch Plan'
                      : updatingPlan === plan.id
                        ? 'Updating...'
                        : `Switch to ${plan.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
