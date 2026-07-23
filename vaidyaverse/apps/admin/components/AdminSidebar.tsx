'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { AlertTriangle, LogOut, Menu, Shield, X } from 'lucide-react';
import { ADMIN_NAV_SECTIONS, type AdminNavItem } from './adminNav';

interface AdminSidebarProps {
  pendingStudents?: number;
  pendingDoctors?: number;
  activeReports?: number;
  pendingBoosts?: number;
  emergencyLockActive?: boolean;
}

export function AdminSidebar({
  pendingStudents = 0,
  pendingDoctors = 0,
  activeReports = 0,
  pendingBoosts = 0,
  emergencyLockActive = false,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const getBadge = (item: AdminNavItem): number | undefined => {
    switch (item.badgeKey) {
      case 'pendingStudents':
        return pendingStudents > 0 ? pendingStudents : undefined;
      case 'pendingDoctors':
        return pendingDoctors > 0 ? pendingDoctors : undefined;
      case 'activeReports':
        return activeReports > 0 ? activeReports : undefined;
      case 'pendingBoosts':
        return pendingBoosts > 0 ? pendingBoosts : undefined;
      default:
        return undefined;
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/auth/logout', { method: 'POST', credentials: 'include' });
    window.location.href = '/';
  };

  const renderNavItem = (item: AdminNavItem) => {
    const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
    const badge = getBadge(item);

    return (
      <a
        key={item.id}
        href={item.href}
        aria-current={isActive ? 'page' : undefined}
        onClick={() => setIsMobileOpen(false)}
        className="flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2.5 transition-all hover:bg-white/[0.04]"
        style={{
          background: isActive
            ? item.isEmergency
              ? 'rgba(255,82,82,0.12)'
              : 'rgba(15,252,190,0.1)'
            : 'transparent',
          border: isActive
            ? item.isEmergency
              ? '1px solid rgba(255,82,82,0.22)'
              : '1px solid rgba(15,252,190,0.18)'
            : '1px solid transparent',
        }}
      >
        <item.icon
          className="h-4 w-4 flex-shrink-0"
          style={{
            color: item.isEmergency ? '#FF5252' : isActive ? '#0FFCBE' : '#64748B',
          }}
        />
        <span
          className="flex-1 text-sm leading-tight"
          style={{
            color: item.isEmergency ? '#FF8A8A' : isActive ? '#0FFCBE' : '#CBD5E1',
            fontWeight: isActive ? 600 : 500,
          }}
        >
          {item.label}
        </span>
        {badge !== undefined && (
          <span
            className="min-w-[22px] rounded-full px-1.5 py-0.5 text-center text-xs font-semibold"
            style={{
              background: item.id === 'reports'
                ? 'rgba(255,82,82,0.2)'
                : 'rgba(255,179,0,0.2)',
              color: item.id === 'reports' ? '#FF5252' : '#FFB300',
            }}
          >
            {badge}
          </span>
        )}
      </a>
    );
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="border-b px-6 py-5" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
        <div className="flex items-center gap-3">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{
              background: 'linear-gradient(135deg, #0FFCBE22, #7C4DFF22)',
              border: '1px solid rgba(15,252,190,0.3)',
            }}
          >
            <Shield className="h-4 w-4" style={{ color: '#0FFCBE' }} />
          </div>
          <div>
            <div className="font-sora text-sm font-bold" style={{ color: '#0FFCBE' }}>
              VaidyaVerse
            </div>
            <div className="text-xs" style={{ color: '#64748B' }}>
              Super Admin
            </div>
          </div>
        </div>
      </div>

      {emergencyLockActive && (
        <div
          className="emergency-active mx-3 mt-3 flex items-center gap-2 rounded-xl p-3"
          style={{ background: 'rgba(255,82,82,0.15)', border: '1px solid rgba(255,82,82,0.3)' }}
        >
          <AlertTriangle className="h-4 w-4 flex-shrink-0" style={{ color: '#FF5252' }} />
          <span className="text-xs font-semibold" style={{ color: '#FF5252' }}>
            EMERGENCY LOCK ACTIVE
          </span>
        </div>
      )}

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Admin sections">
        {ADMIN_NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            <div
              className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em]"
              style={{ color: '#475569' }}
            >
              {section.label}
            </div>
            <div className="space-y-1">{section.items.map(renderNavItem)}</div>
          </div>
        ))}
      </nav>

      <div className="border-t p-3" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
        <a
          href="/dashboard/emergency-lock"
          onClick={() => setIsMobileOpen(false)}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 transition-all"
          style={{
            background: emergencyLockActive
              ? 'rgba(0,230,118,0.1)'
              : 'rgba(255,82,82,0.1)',
            border: emergencyLockActive
              ? '1px solid rgba(0,230,118,0.2)'
              : '1px solid rgba(255,82,82,0.2)',
          }}
        >
          <AlertTriangle
            className="h-4 w-4"
            style={{ color: emergencyLockActive ? '#00E676' : '#FF5252' }}
          />
          <span
            className="text-sm font-semibold"
            style={{ color: emergencyLockActive ? '#00E676' : '#FF5252' }}
          >
            {emergencyLockActive ? 'Manage Lock' : 'Emergency Lock'}
          </span>
        </a>

        <button
          onClick={handleLogout}
          className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 transition-all hover:bg-white/[0.04]"
          style={{ color: '#64748B' }}
        >
          <LogOut className="h-4 w-4" />
          <span className="text-sm">Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className="sticky top-0 hidden h-screen w-72 flex-col lg:flex"
        style={{
          background: '#0A1628',
          borderRight: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <SidebarContent />
      </aside>

      <button
        className="fixed left-4 top-4 z-50 rounded-xl p-2 lg:hidden"
        style={{ background: '#0A1628', border: '1px solid rgba(255,255,255,0.1)' }}
        onClick={() => setIsMobileOpen((open) => !open)}
        aria-label={isMobileOpen ? 'Close admin navigation' : 'Open admin navigation'}
      >
        {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {isMobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setIsMobileOpen(false)} />
          <aside
            className="absolute left-0 top-0 h-full w-80 max-w-[86vw]"
            style={{ background: '#0A1628', borderRight: '1px solid rgba(255,255,255,0.08)' }}
          >
            <SidebarContent />
          </aside>
        </div>
      )}
    </>
  );
}
