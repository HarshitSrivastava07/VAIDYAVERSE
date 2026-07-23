import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  Brain,
  CreditCard,
  FileText,
  Flag,
  LayoutDashboard,
  MessageSquare,
  Shield,
  Star,
  Stethoscope,
  Trash2,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';

export interface AdminNavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  badgeKey?: 'pendingStudents' | 'pendingDoctors' | 'activeReports' | 'pendingBoosts';
  isEmergency?: boolean;
}

export interface AdminNavSection {
  label: string;
  items: AdminNavItem[];
}

export const ADMIN_NAV_SECTIONS: AdminNavSection[] = [
  {
    label: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Review Queues',
    items: [
      {
        id: 'student-verification',
        label: 'Student Verification',
        href: '/dashboard/verifications/students',
        icon: UserCheck,
        badgeKey: 'pendingStudents',
      },
      {
        id: 'doctor-verification',
        label: 'Doctor Verification',
        href: '/dashboard/verifications/doctors',
        icon: Stethoscope,
        badgeKey: 'pendingDoctors',
      },
      { id: 'posts', label: 'Posts', href: '/dashboard/posts', icon: FileText },
      {
        id: 'reports',
        label: 'Reports',
        href: '/dashboard/reports',
        icon: Flag,
        badgeKey: 'activeReports',
      },
      { id: 'messages', label: 'Message Review', href: '/dashboard/messages', icon: MessageSquare },
    ],
  },
  {
    label: 'Platform',
    items: [
      { id: 'quiz', label: 'Quiz Management', href: '/dashboard/quiz', icon: Brain },
      { id: 'payments', label: 'Payments', href: '/dashboard/payments', icon: CreditCard },
      {
        id: 'boosts',
        label: 'Boost Approval',
        href: '/dashboard/boosts',
        icon: TrendingUp,
        badgeKey: 'pendingBoosts',
      },
      { id: 'users', label: 'Users', href: '/dashboard/users', icon: Users },
      {
        id: 'quality-scores',
        label: 'Doctor Quality Score',
        href: '/dashboard/quality-scores',
        icon: Star,
      },
    ],
  },
  {
    label: 'Security',
    items: [
      { id: 'audit-logs', label: 'Security Logs', href: '/dashboard/security-logs', icon: Shield },
      {
        id: 'deletions',
        label: 'Data Deletion Requests',
        href: '/dashboard/deletions',
        icon: Trash2,
      },
      {
        id: 'emergency-lock',
        label: 'Emergency Lock Mode',
        href: '/dashboard/emergency-lock',
        icon: AlertTriangle,
        isEmergency: true,
      },
    ],
  },
];

export const ADMIN_NAV_ITEMS = ADMIN_NAV_SECTIONS.flatMap((section) => section.items);
