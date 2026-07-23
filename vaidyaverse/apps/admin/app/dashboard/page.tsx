'use client';

import { useEffect, useState } from 'react';
import { Activity, AlertTriangle, FileText, Flag, Loader2, Stethoscope, TrendingUp, UserCheck, Users } from 'lucide-react';
import { AdminSidebar } from '../../components/AdminSidebar';

interface DashboardData {
  counts: {
    pendingStudents: number;
    pendingDoctors: number;
    posts: number;
    activeReports: number;
    pendingBoosts: number;
    users: number;
  };
  emergencyLockActive: boolean;
  recentActivity: Array<Record<string, unknown> & { id: string }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const response = await fetch('/api/admin/dashboard', { credentials: 'include', cache: 'no-store' });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error?.message || 'Unable to load dashboard.');
        setData(result.data);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Unable to load dashboard.');
      }
    })();
  }, []);

  const counts = data?.counts;
  const stats = [
    { label: 'Pending students', value: counts?.pendingStudents ?? 0, icon: UserCheck, color: '#0FFCBE' },
    { label: 'Pending doctors', value: counts?.pendingDoctors ?? 0, icon: Stethoscope, color: '#448AFF' },
    { label: 'Published posts', value: counts?.posts ?? 0, icon: FileText, color: '#00E676' },
    { label: 'Active reports', value: counts?.activeReports ?? 0, icon: Flag, color: '#FF5252' },
    { label: 'Pending boosts', value: counts?.pendingBoosts ?? 0, icon: TrendingUp, color: '#FFB300' },
    { label: 'Users', value: counts?.users ?? 0, icon: Users, color: '#7C4DFF' },
  ];

  return (
    <div className="flex min-h-screen" style={{ background: '#050D1A' }}>
      <AdminSidebar
        pendingStudents={counts?.pendingStudents}
        pendingDoctors={counts?.pendingDoctors}
        activeReports={counts?.activeReports}
        pendingBoosts={counts?.pendingBoosts}
        emergencyLockActive={data?.emergencyLockActive}
      />
      <main className="min-w-0 flex-1 p-6 pt-20 lg:p-8">
        <h1 className="font-sora text-2xl font-bold text-white">Dashboard</h1>
        <p className="mt-2 text-sm text-slate-400">Live persisted platform status. No sample records are displayed.</p>

        {error && (
          <div className="mt-5 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            <AlertTriangle className="h-4 w-4" /> {error}
          </div>
        )}

        {!data && !error ? (
          <div className="mt-10 flex items-center gap-3 text-slate-400"><Loader2 className="h-5 w-5 animate-spin" /> Loading persisted data...</div>
        ) : (
          <>
            <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-lg border border-white/10 bg-[#0A1628] p-4">
                  <stat.icon className="h-5 w-5" style={{ color: stat.color }} />
                  <div className="mt-3 text-2xl font-bold" style={{ color: stat.color }}>{stat.value}</div>
                  <div className="mt-1 text-xs text-slate-500">{stat.label}</div>
                </div>
              ))}
            </section>

            <section className="mt-6 rounded-lg border border-white/10 bg-[#0A1628] p-5">
              <div className="flex items-center gap-2"><Activity className="h-5 w-5 text-[#0FFCBE]" /><h2 className="font-semibold text-white">Recent admin activity</h2></div>
              {data?.recentActivity.length ? (
                <div className="mt-4 space-y-2">
                  {data.recentActivity.map((entry) => (
                    <div key={entry.id} className="rounded-lg border border-white/5 bg-white/[0.02] p-3">
                      <div className="text-sm text-white">{String(entry.action ?? 'Admin action')}</div>
                      <div className="mt-1 text-xs text-slate-500">{String(entry.timestamp ?? '')}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-slate-400">No admin actions have been recorded yet.</p>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
