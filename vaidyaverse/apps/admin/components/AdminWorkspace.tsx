'use client';

import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Loader2, RefreshCw } from 'lucide-react';
import { AdminSidebar } from './AdminSidebar';
import { WORKSPACE_DEFINITIONS, type WorkspaceAction } from '../lib/workspace-config';

type PlatformRecord = Record<string, unknown> & { id: string };

interface WorkspaceResponse {
  records: PlatformRecord[];
  metrics: Array<{ label: string; value: number }>;
}

const tones = {
  primary: { color: '#0FFCBE', background: 'rgba(15,252,190,0.1)' },
  success: { color: '#00E676', background: 'rgba(0,230,118,0.1)' },
  warning: { color: '#FFB300', background: 'rgba(255,179,0,0.1)' },
  danger: { color: '#FF5252', background: 'rgba(255,82,82,0.1)' },
};

function firstText(record: PlatformRecord, keys: string[], fallback: string) {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string' && value.trim()) return value;
  }
  return fallback;
}

function recordTitle(record: PlatformRecord) {
  return firstText(record, ['fullName', 'displayName', 'caseTitle', 'question', 'reason', 'action', 'plan'], record.id);
}

function recordStatus(record: PlatformRecord) {
  if (typeof record.status === 'string') return record.status;
  if (typeof record.verificationStatus === 'string') return record.verificationStatus;
  if (record.isBanned === true) return 'banned';
  if (record.isSuspended === true) return 'suspended';
  if (record.isHidden === true) return 'hidden';
  if (record.isVerified === true || record.isApproved === true) return 'approved';
  return 'active';
}

function recordMeta(record: PlatformRecord) {
  const parts = [
    record.targetType && record.targetId ? `${record.targetType}: ${record.targetId}` : null,
    record.email,
    record.course,
    record.specialization,
    record.category,
    record.role,
    record.createdAt ?? record.submittedAt ?? record.timestamp,
  ].filter((value) => value !== null && value !== undefined && String(value).trim());
  return parts.map(String).join(' | ') || `ID: ${record.id}`;
}

export function AdminWorkspace({ section }: { section: string }) {
  const definition = WORKSPACE_DEFINITIONS[section];
  const [data, setData] = useState<WorkspaceResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const response = await fetch(`/api/admin/workspaces/${section}`, {
        credentials: 'include',
        cache: 'no-store',
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message || 'Unable to load records.');
      setData(result.data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load records.');
    }
  }, [section]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!definition) {
    return <div className="p-8 text-white">Unknown admin section.</div>;
  }

  const runAction = async (record: PlatformRecord, action: WorkspaceAction) => {
    const reason = action.requiresReason
      ? window.prompt(`Reason for “${action.label}”:`)
      : null;
    if (action.requiresReason && !reason?.trim()) return;

    const actionKey = `${record.id}:${action.id}`;
    setPendingAction(actionKey);
    setError(null);
    try {
      const response = await fetch(`/api/admin/workspaces/${section}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recordId: record.id, action: action.id, reason }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message || 'Action failed.');
      setData(result.data);
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Action failed.');
    } finally {
      setPendingAction(null);
    }
  };

  const lockActive = data?.records[0]?.emergencyLockMode === true;

  return (
    <div className="flex min-h-screen" style={{ background: '#050D1A' }}>
      <AdminSidebar emergencyLockActive={lockActive} />
      <main className="min-w-0 flex-1 p-6 pt-20 lg:p-8">
        <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-sora text-2xl font-bold text-white">{definition.title}</h1>
            <p className="mt-2 max-w-3xl text-sm text-slate-400">{definition.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => void load()}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-slate-300"
            aria-label="Refresh records"
            title="Refresh records"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </header>

        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            <AlertTriangle className="h-4 w-4" /> {error}
          </div>
        )}

        {!data ? (
          <div className="flex items-center gap-3 py-12 text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin" /> Loading persisted data...
          </div>
        ) : (
          <>
            <section className="mb-6 grid gap-3 sm:grid-cols-3">
              {data.metrics.map((metric) => (
                <div key={metric.label} className="rounded-lg border border-white/10 bg-[#0A1628] p-4">
                  <div className="text-xs text-slate-500">{metric.label}</div>
                  <div className="mt-2 text-2xl font-bold" style={{ color: definition.accent }}>{metric.value}</div>
                </div>
              ))}
            </section>

            {data.records.length === 0 ? (
              <div className="rounded-lg border border-white/10 bg-[#0A1628] px-6 py-14 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-slate-600" />
                <h2 className="mt-3 font-semibold text-white">No records</h2>
                <p className="mt-1 text-sm text-slate-400">This section will update when the app creates real records.</p>
              </div>
            ) : (
              <section className="space-y-3">
                {data.records.map((record) => (
                  <article key={record.id} className="rounded-lg border border-white/10 bg-[#0A1628] p-4">
                    <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-semibold text-white">{recordTitle(record)}</h2>
                          <span className="rounded-full bg-white/5 px-2 py-1 text-xs text-slate-300">{recordStatus(record)}</span>
                          {record.isPriority === true && (
                            <span className="rounded-full bg-red-500/10 px-2 py-1 text-xs text-red-300">Priority</span>
                          )}
                        </div>
                        <p className="mt-2 break-words text-xs text-slate-400">{recordMeta(record)}</p>
                        {typeof record.description === 'string' && record.description && (
                          <p className="mt-2 text-sm text-slate-300">{record.description}</p>
                        )}
                      </div>
                      {definition.actions.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {definition.actions.map((action) => {
                            const actionKey = `${record.id}:${action.id}`;
                            const tone = tones[action.tone];
                            return (
                              <button
                                key={action.id}
                                type="button"
                                disabled={pendingAction !== null}
                                onClick={() => void runAction(record, action)}
                                className="rounded-lg border px-3 py-2 text-xs font-semibold disabled:opacity-50"
                                style={{ color: tone.color, background: tone.background, borderColor: `${tone.color}44` }}
                              >
                                {pendingAction === actionKey ? 'Working...' : action.label}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
