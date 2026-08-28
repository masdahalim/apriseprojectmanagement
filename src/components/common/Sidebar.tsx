import React from 'react';
import { useApp, NavMenu } from '../../context/AppContext';
import {
  LayoutDashboard,
  Building2,
  FolderKanban,
  CheckSquare,
  ClipboardList,
  Compass,
  AlertOctagon,
  ListTodo,
  FileCheck2,
  FileText,
  Settings,
  CalendarDays,
  ShieldCheck,
  Flame,
  Clock,
  UserCheck,
  ChevronRight
} from 'lucide-react';
import { getOverdueDays } from '../../utils/formatters';

interface MenuItem {
  id: NavMenu;
  label: string;
  icon: React.ElementType;
  badge?: number;
  badgeType?: 'danger' | 'warning' | 'info';
}

export const Sidebar: React.FC = () => {
  const { currentMenu, setCurrentMenu, tasks, issues, decisions, activeManager } = useApp();

  const overdueTasksCount = tasks.filter((t) => t.status !== 'Selesai' && getOverdueDays(t.dueDate) > 0).length;
  const verificationCount = tasks.filter((t) => t.status === 'Menunggu Verifikasi').length;
  const openIssuesCount = issues.filter((i) => i.status !== 'Selesai').length;
  const pendingDecisionsCount = decisions.filter((d) => d.status === 'Menunggu Keputusan').length;

  const menuItems: MenuItem[] = [
    { id: 'command-center', label: 'Project Management', icon: LayoutDashboard },
    { id: 'businesses', label: 'Bisnis', icon: Building2 },
    { id: 'projects', label: 'Proyek', icon: FolderKanban },
    {
      id: 'tasks',
      label: 'Tugas',
      icon: CheckSquare,
      badge: overdueTasksCount > 0 ? overdueTasksCount : undefined,
      badgeType: 'danger',
    },
    { id: 'operations', label: 'Operasional', icon: ClipboardList },
    { id: 'visits', label: 'Kunjungan', icon: Compass },
    {
      id: 'issues',
      label: 'Masalah & Temuan',
      icon: AlertOctagon,
      badge: openIssuesCount > 0 ? openIssuesCount : undefined,
      badgeType: 'warning',
    },
    {
      id: 'action-plans',
      label: 'Rencana Tindakan',
      icon: ListTodo,
      badge: verificationCount > 0 ? verificationCount : undefined,
      badgeType: 'warning',
    },
    {
      id: 'owner-decisions',
      label: 'Keputusan Owner',
      icon: FileCheck2,
      badge: pendingDecisionsCount > 0 ? pendingDecisionsCount : undefined,
      badgeType: 'danger',
    },
    { id: 'reports', label: 'Laporan', icon: FileText },
    { id: 'managers', label: 'Profil Manajer', icon: UserCheck },
    { id: 'calendar', label: 'Kalender', icon: CalendarDays },
    { id: 'settings', label: 'Pengaturan', icon: Settings },
  ];

  const getInitials = (name?: string) => {
    if (!name) return 'MO';
    const parts = name.replace(/^(dr\.|drg\.|ir\.|prof\.)\s*/i, '').trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <aside
      id="app-sidebar"
      className="hidden md:flex flex-col w-64 bg-slate-900 text-slate-200 min-h-screen border-r border-slate-800 shrink-0 select-none print:hidden"
    >
      {/* Brand Header */}
      <div className="px-5 py-5 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-500 flex items-center justify-center text-slate-950 font-black text-base shadow-md shadow-emerald-950">
            AP
          </div>
          <div>
            <h1 className="font-extrabold text-white text-base tracking-tight leading-tight">
              APRISE
            </h1>
            <p className="text-[11px] text-emerald-400 font-medium">Project Management</p>
          </div>
        </div>
      </div>

      {/* Main Navigation Items */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto custom-scrollbar">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Menu Operasional
        </div>

        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentMenu === item.id;

          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              onClick={() => setCurrentMenu(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-xs font-semibold'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge !== undefined && item.badge > 0 && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    item.badgeType === 'danger'
                      ? 'bg-rose-500 text-white'
                      : item.badgeType === 'warning'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-emerald-500 text-white'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Quick Status Pill in Sidebar */}
      <div className="p-3 mx-3 mb-3 bg-slate-800/80 rounded-xl border border-slate-700/60">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
          <span className="font-semibold text-slate-300 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            Status Hari Ini
          </span>
          <span className="text-[10px] text-emerald-400 font-mono">Live</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div className="bg-slate-900/80 p-1.5 rounded-md">
            <p className="text-slate-400 text-[10px]">Terlambat</p>
            <p className="font-bold text-rose-400 text-xs">{overdueTasksCount} Tugas</p>
          </div>
          <div className="bg-slate-900/80 p-1.5 rounded-md">
            <p className="text-slate-400 text-[10px]">Verifikasi</p>
            <p className="font-bold text-amber-400 text-xs">{verificationCount} Item</p>
          </div>
        </div>
      </div>

      {/* User Footer (Interactive Profile Switcher) */}
      <button
        id="sidebar-user-profile-btn"
        onClick={() => setCurrentMenu('managers')}
        className={`p-3.5 mx-3 mb-3 rounded-xl border border-slate-800 bg-slate-950/70 hover:bg-slate-800/80 hover:border-slate-700 transition-all flex items-center gap-3 text-left cursor-pointer group ${
          currentMenu === 'managers' ? 'ring-2 ring-emerald-500' : ''
        }`}
        title="Buka Pengaturan Profil Manajer"
      >
        <div
          className={`w-9 h-9 rounded-xl ${
            activeManager?.avatarColor || 'bg-emerald-600'
          } text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm`}
        >
          {getInitials(activeManager?.name)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-white truncate group-hover:text-emerald-400 transition-colors">
            {activeManager?.name || 'Manajer Operasional'}
          </p>
          <p className="text-[10px] text-slate-400 truncate">
            {activeManager?.role || 'APRISE Operational'}
          </p>
        </div>
        <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-300 shrink-0" />
      </button>
    </aside>
  );
};
