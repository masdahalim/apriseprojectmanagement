import React, { useState } from 'react';
import { useApp, NavMenu } from '../../context/AppContext';
import {
  LayoutDashboard,
  CheckSquare,
  Plus,
  AlertOctagon,
  Menu,
  X,
  Building2,
  FolderKanban,
  ClipboardList,
  Compass,
  ListTodo,
  FileCheck2,
  FileText,
  CalendarDays,
  Settings,
  UserCheck
} from 'lucide-react';
import { getOverdueDays } from '../../utils/formatters';

export const BottomNav: React.FC = () => {
  const { currentMenu, setCurrentMenu, setIsQuickActionOpen, tasks, issues } = useApp();
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const overdueCount = tasks.filter((t) => t.status !== 'Selesai' && getOverdueDays(t.dueDate) > 0).length;
  const issueCount = issues.filter((i) => i.status !== 'Selesai').length;

  const moreItems: { id: NavMenu; label: string; icon: React.ElementType }[] = [
    { id: 'businesses', label: 'Bisnis', icon: Building2 },
    { id: 'projects', label: 'Proyek', icon: FolderKanban },
    { id: 'operations', label: 'Operasional', icon: ClipboardList },
    { id: 'visits', label: 'Kunjungan', icon: Compass },
    { id: 'action-plans', label: 'Rencana Tindakan', icon: ListTodo },
    { id: 'owner-decisions', label: 'Keputusan Owner', icon: FileCheck2 },
    { id: 'reports', label: 'Laporan', icon: FileText },
    { id: 'managers', label: 'Profil Manajer', icon: UserCheck },
    { id: 'calendar', label: 'Kalender', icon: CalendarDays },
    { id: 'settings', label: 'Pengaturan', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Drawer for "Lainnya" */}
      {isMoreOpen && (
        <div className="fixed inset-0 z-50 md:hidden bg-slate-900/60 backdrop-blur-xs flex flex-col justify-end">
          <div className="bg-white rounded-t-2xl p-5 max-h-[80vh] overflow-y-auto shadow-2xl border-t border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="font-bold text-slate-900 text-base">Menu Lainnya</h3>
              <button
                onClick={() => setIsMoreOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {moreItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentMenu === item.id;
                return (
                  <button
                    key={item.id}
                    id={`mobile-more-${item.id}`}
                    onClick={() => {
                      setCurrentMenu(item.id);
                      setIsMoreOpen(false);
                    }}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                      isActive
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800 font-semibold'
                        : 'bg-slate-50 border-slate-200/80 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className={`w-5 h-5 mb-1.5 ${isActive ? 'text-emerald-600' : 'text-slate-500'}`} />
                    <span className="text-xs font-medium leading-tight">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Main Bottom Bar */}
      <div
        id="mobile-bottom-nav"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-1.5 flex items-center justify-around shadow-lg print:hidden"
      >
        {/* Command Center */}
        <button
          id="btn-bottom-command-center"
          onClick={() => setCurrentMenu('command-center')}
          className={`flex flex-col items-center py-1 px-2 rounded-lg text-[10px] font-medium transition-colors ${
            currentMenu === 'command-center' ? 'text-emerald-600 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <LayoutDashboard className="w-5 h-5 mb-0.5" />
          <span>Dashboard</span>
        </button>

        {/* Tugas */}
        <button
          id="btn-bottom-tasks"
          onClick={() => setCurrentMenu('tasks')}
          className={`relative flex flex-col items-center py-1 px-2 rounded-lg text-[10px] font-medium transition-colors ${
            currentMenu === 'tasks' ? 'text-emerald-600 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <CheckSquare className="w-5 h-5 mb-0.5" />
          <span>Tugas</span>
          {overdueCount > 0 && (
            <span className="absolute top-0 right-1 w-3.5 h-3.5 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
              {overdueCount}
            </span>
          )}
        </button>

        {/* Quick Action Center Button */}
        <button
          id="btn-bottom-quick-add"
          onClick={() => setIsQuickActionOpen(true)}
          className="-mt-5 w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/40 hover:bg-emerald-700 active:scale-95 transition-all"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>

        {/* Masalah */}
        <button
          id="btn-bottom-issues"
          onClick={() => setCurrentMenu('issues')}
          className={`relative flex flex-col items-center py-1 px-2 rounded-lg text-[10px] font-medium transition-colors ${
            currentMenu === 'issues' ? 'text-emerald-600 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <AlertOctagon className="w-5 h-5 mb-0.5" />
          <span>Masalah</span>
          {issueCount > 0 && (
            <span className="absolute top-0 right-1 w-3.5 h-3.5 bg-amber-500 text-slate-950 text-[9px] font-bold rounded-full flex items-center justify-center">
              {issueCount}
            </span>
          )}
        </button>

        {/* Lainnya */}
        <button
          id="btn-bottom-more"
          onClick={() => setIsMoreOpen(true)}
          className={`flex flex-col items-center py-1 px-2 rounded-lg text-[10px] font-medium transition-colors ${
            isMoreOpen ? 'text-emerald-600 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Menu className="w-5 h-5 mb-0.5" />
          <span>Lainnya</span>
        </button>
      </div>
    </>
  );
};
