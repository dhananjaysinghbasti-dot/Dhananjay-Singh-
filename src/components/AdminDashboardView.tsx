import { useCallback, useEffect, useState } from 'react';
import {
  Download,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trash2,
  Users,
  QrCode,
  ScanLine,
  Activity,
} from 'lucide-react';
import type { QrTemplate, UserProfile } from '../types/qr';

interface AdminAnalyticsPayload {
  metrics: {
    totalUsers: number;
    dailyActiveUsers: number;
    totalScans: number;
    totalGenerations: number;
  };
  scanCategories: Array<{ name: string; value: number }>;
  generationTypes: Array<{ name: string; value: number }>;
  securityBreakdown: { safe: number; warning: number; danger: number };
  dailyTrend: Array<{ label: string; scans: number; generations: number }>;
  users: UserProfile[];
  templates: QrTemplate[];
}

interface AdminDashboardViewProps {
  profile: UserProfile | null;
  getToken: () => Promise<string | null>;
  onTemplatesChanged: () => Promise<void>;
  onSignIn: () => Promise<void>;
}

export function AdminDashboardView({
  profile,
  getToken,
  onTemplatesChanged,
  onSignIn,
}: AdminDashboardViewProps) {
  const [data, setData] = useState<AdminAnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState('');

  // New template form
  const [tplName, setTplName] = useState('');
  const [tplCategory, setTplCategory] = useState('business');
  const [tplFg, setTplFg] = useState('#0F172A');
  const [tplBg, setTplBg] = useState('#FFFFFF');
  const [tplDesc, setTplDesc] = useState('');
  const [tplPremium, setTplPremium] = useState(false);

  const loadAnalytics = useCallback(async () => {
    const token = await getToken();
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/analytics', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || 'Unable to load admin analytics');
      }
      const json = (await res.json()) as AdminAnalyticsPayload;
      setData(json);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    if (profile?.role === 'admin') {
      void loadAnalytics();
    }
  }, [profile, loadAnalytics]);

  const handleUpdateUser = async (
    id: number,
    updates: { role?: string; plan?: string; isActive?: boolean }
  ) => {
    const token = await getToken();
    if (!token) return;
    await fetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(updates),
    });
    await loadAnalytics();
  };

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplName.trim()) return;
    const token = await getToken();
    if (!token) return;
    await fetch('/api/admin/templates', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: tplName.trim(),
        category: tplCategory,
        fgColor: tplFg,
        bgColor: tplBg,
        description: tplDesc.trim() || 'Curated brand QR template.',
        isPremium: tplPremium,
      }),
    });
    setTplName('');
    setTplDesc('');
    await loadAnalytics();
    await onTemplatesChanged();
  };

  const handleToggleTemplate = async (id: number, isActive: boolean) => {
    const token = await getToken();
    if (!token) return;
    await fetch(`/api/admin/templates/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ isActive: !isActive }),
    });
    await loadAnalytics();
    await onTemplatesChanged();
  };

  const handleDeleteTemplate = async (id: number) => {
    const token = await getToken();
    if (!token) return;
    await fetch(`/api/admin/templates/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await loadAnalytics();
    await onTemplatesChanged();
  };

  const handleExportCsv = () => {
    if (!data) return;
    const rows = [
      ['Metric', 'Value'],
      ['Total Registered Users', String(data.metrics.totalUsers)],
      ['Daily Active Users (24h)', String(data.metrics.dailyActiveUsers)],
      ['Total QR Scans', String(data.metrics.totalScans)],
      ['Total QR Generations', String(data.metrics.totalGenerations)],
      ['Safe Scans', String(data.securityBreakdown.safe)],
      ['Caution Scans', String(data.securityBreakdown.warning)],
      ['Blocked Scans', String(data.securityBreakdown.danger)],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qr-scanner-pro-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!profile) {
    return (
      <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-4">
        <ShieldAlert className="w-10 h-10 text-sky-600 mx-auto" />
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">
          Administrator Authentication Required
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Sign in with your authorized Google account to access live PostgreSQL user management, scan analytics, and QR template controls.
        </p>
        <button
          type="button"
          onClick={onSignIn}
          className="px-5 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-medium"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  if (profile.role !== 'admin') {
    return (
      <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-3">
        <ShieldAlert className="w-10 h-10 text-amber-500 mx-auto" />
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">
          Administrator Role Required
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Signed in as {profile.email} ({profile.role}). Contact a system administrator for console permissions.
        </p>
      </div>
    );
  }

  const maxTrend = Math.max(
    1,
    ...(data?.dailyTrend.map((d) => Math.max(d.scans, d.generations)) || [1])
  );

  const filteredUsers =
    data?.users.filter(
      (u) =>
        u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.displayName.toLowerCase().includes(userSearch.toLowerCase())
    ) || [];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Admin Console &amp; Analytics
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Live Cloud SQL PostgreSQL metrics, user accounts, security telemetry, and template catalog.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadAnalytics()}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium inline-flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!data}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-sky-600 text-white text-xs font-medium inline-flex items-center gap-2 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV Report</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {/* 4 KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Registered Users',
            value: data?.metrics.totalUsers ?? 0,
            icon: Users,
          },
          {
            label: 'Daily Active Users (24h)',
            value: data?.metrics.dailyActiveUsers ?? 0,
            icon: Activity,
          },
          {
            label: 'Total QR Scans',
            value: data?.metrics.totalScans ?? 0,
            icon: ScanLine,
          },
          {
            label: 'Total QR Generations',
            value: data?.metrics.totalGenerations ?? 0,
            icon: QrCode,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2"
            >
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                <span className="text-xs font-medium">{kpi.label}</span>
                <Icon className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              </div>
              <p className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {kpi.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* 7-Day Activity & Security Breakdown */}
      {data && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                7-Day Scans vs. Generations
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Sky = Scans · Slate = Generations
              </span>
            </div>
            <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
              {data.dailyTrend.map((day) => (
                <div key={day.label} className="flex flex-col items-center gap-2 h-full justify-end">
                  <div className="w-full flex items-end justify-center gap-1.5 flex-1">
                    <div
                      title={`Scans: ${day.scans}`}
                      style={{ height: `${Math.max(8, (day.scans / maxTrend) * 100)}%` }}
                      className="w-3 sm:w-4 rounded-t bg-sky-600 transition-all"
                    />
                    <div
                      title={`Generations: ${day.generations}`}
                      style={{ height: `${Math.max(8, (day.generations / maxTrend) * 100)}%` }}
                      className="w-3 sm:w-4 rounded-t bg-slate-400 dark:bg-slate-600 transition-all"
                    />
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {day.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Security Shield Breakdown
            </h2>
            <div className="space-y-3">
              {[
                { label: 'Verified Safe', val: data.securityBreakdown.safe, color: 'bg-emerald-600' },
                { label: 'Caution Flagged', val: data.securityBreakdown.warning, color: 'bg-amber-500' },
                { label: 'High Risk Blocked', val: data.securityBreakdown.danger, color: 'bg-red-600' },
              ].map((row) => {
                const total = Math.max(
                  1,
                  data.securityBreakdown.safe +
                    data.securityBreakdown.warning +
                    data.securityBreakdown.danger
                );
                const pct = Math.round((row.val / total) * 100);
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-700 dark:text-slate-300">{row.label}</span>
                      <span className="font-mono tabular-nums text-slate-500">
                        {row.val} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className={`h-full ${row.color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* User Management Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            User Management
          </h2>
          <input
            type="text"
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            placeholder="Filter users by email or name..."
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs w-full sm:w-64"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4 font-medium">User</th>
                <th className="py-3 px-4 font-medium">Role</th>
                <th className="py-3 px-4 font-medium">Plan</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Last Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4">
                    <p className="font-medium text-slate-900 dark:text-white">{u.displayName}</p>
                    <p className="text-slate-500 dark:text-slate-400">{u.email}</p>
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={u.role}
                      onChange={(e) => void handleUpdateUser(u.id, { role: e.target.value })}
                      className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700"
                    >
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={u.plan}
                      onChange={(e) => void handleUpdateUser(u.id, { plan: e.target.value })}
                      className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700"
                    >
                      <option value="free">free</option>
                      <option value="premium">premium</option>
                      <option value="business">business</option>
                    </select>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => void handleUpdateUser(u.id, { isActive: !u.isActive })}
                      className={`px-2.5 py-1 rounded-lg font-medium ${
                        u.isActive
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                          : 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Suspended'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-500">
                    {new Date(u.lastActiveAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* QR Template Management */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          QR Template Management
        </h2>

        <form onSubmit={handleCreateTemplate} className="grid grid-cols-1 sm:grid-cols-6 gap-3 items-end">
          <div className="sm:col-span-2 space-y-1">
            <label className="text-xs text-slate-500">Template Name</label>
            <input
              type="text"
              required
              value={tplName}
              onChange={(e) => setTplName(e.target.value)}
              placeholder="e.g. Royal Indigo Standee"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-slate-500">Category</label>
            <select
              value={tplCategory}
              onChange={(e) => setTplCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"
            >
              <option value="business">Business</option>
              <option value="upi">UPI</option>
              <option value="retail">Retail</option>
              <option value="social">Social</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <div className="space-y-1">
              <label className="text-xs text-slate-500">FG</label>
              <input
                type="color"
                value={tplFg}
                onChange={(e) => setTplFg(e.target.value)}
                className="w-10 h-9 rounded-lg border border-slate-200 cursor-pointer block"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-500">BG</label>
              <input
                type="color"
                value={tplBg}
                onChange={(e) => setTplBg(e.target.value)}
                className="w-10 h-9 rounded-lg border border-slate-200 cursor-pointer block"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 pb-2">
            <input
              id="tpl-premium"
              type="checkbox"
              checked={tplPremium}
              onChange={(e) => setTplPremium(e.target.checked)}
              className="rounded"
            />
            <label htmlFor="tpl-premium" className="text-xs text-slate-600 dark:text-slate-300">
              Premium
            </label>
          </div>
          <button
            type="submit"
            className="min-h-[38px] px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Template</span>
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {data?.templates.map((tpl) => (
            <div
              key={tpl.id}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-9 h-9 rounded-lg border border-slate-300 shrink-0 flex items-center justify-center text-[10px] font-mono font-bold"
                  style={{ backgroundColor: tpl.bgColor, color: tpl.fgColor }}
                >
                  QR
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {tpl.name}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {tpl.category} · {tpl.isPremium ? 'Premium' : 'Free'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleToggleTemplate(tpl.id, tpl.isActive)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${
                    tpl.isActive
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {tpl.isActive ? 'Active' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => void handleDeleteTemplate(tpl.id)}
                  aria-label="Delete template"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
