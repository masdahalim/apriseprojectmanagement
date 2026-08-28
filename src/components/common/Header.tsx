import React from 'react';
import { useApp } from '../../context/AppContext';
import { Search, Bell, Plus, ShieldCheck, Calendar, Sparkles } from 'lucide-react';
import { formatDateIndo } from '../../utils/formatters';

export const Header: React.FC = () => {
  const {
    notifications,
    setIsSearchOpen,
    setIsNotificationOpen,
    setIsQuickActionOpen,
    tasks,
    decisions,
    activeManager,
    setCurrentMenu
  } = useApp();

  const unreadNotifs = notifications.filter((n) => !n.isRead);
  const pendingVerifications = tasks.filter((t) => t.status === 'Menunggu Verifikasi').length;
  const pendingDecisions = decisions.filter((d) => d.status === 'Menunggu Keputusan').length;

  const getInitials = (name?: string) => {
    if (!name) return 'MO';
    const parts = name.replace(/^(dr\.|drg\.|ir\.|prof\.)\s*/i, '').trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <header
      id="app-header"
      className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 py-3 transition-colors print:hidden"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Left Branding for Mobile / Subtitle for Desktop */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-sm tracking-wider shadow-sm shadow-emerald-200">
              AP
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-slate-900 tracking-tight text-base sm:text-lg">
                  APRISE
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-xs font-semibold bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200">
                  Project Management
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden md:block">
                Project Management Aprise • Pusat Kendali Operasional
              </p>
            </div>
          </div>
        </div>

        {/* Center / Search bar trigger */}
        <div className="flex-1 max-w-md hidden sm:block">
          <button
            id="header-search-trigger"
            onClick={() => setIsSearchOpen(true)}
            className="w-full flex items-center justify-between px-3.5 py-1.5 text-sm bg-slate-100/80 hover:bg-slate-200/70 text-slate-500 rounded-lg border border-slate-200/80 transition-all text-left group"
          >
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
              <span>Cari proyek, tugas, bisnis, masalah, PIC...</span>
            </div>
            <kbd className="hidden lg:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[11px] font-mono text-slate-500 bg-white rounded border border-slate-300 shadow-2xs">
              Ctrl+K
            </kbd>
          </button>
        </div>

        {/* Right Action buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mobile search icon */}
          <button
            id="mobile-search-btn"
            onClick={() => setIsSearchOpen(true)}
            className="sm:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            title="Cari"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Quick Action Button */}
          <button
            id="btn-quick-action"
            onClick={() => setIsQuickActionOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm shadow-emerald-200 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">+ Aksi Cepat</span>
            <span className="sm:hidden">Tambah</span>
          </button>

          {/* Notification Button */}
          <button
            id="btn-notifications-drawer"
            onClick={() => setIsNotificationOpen(true)}
            className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            title="Pusat Pemberitahuan"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifs.length > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-rose-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white animate-pulse">
                {unreadNotifs.length}
              </span>
            )}
          </button>

          {/* User Tag / Manager Profile Switcher */}
          <button
            id="header-user-profile-btn"
            onClick={() => setCurrentMenu('managers')}
            className="hidden xl:flex items-center gap-2.5 pl-3 border-l border-slate-200 hover:bg-slate-50 p-1.5 rounded-xl transition-colors cursor-pointer group text-left"
            title="Buka Pengaturan Akun Manajer"
          >
            <div
              className={`w-8 h-8 rounded-full ${
                activeManager?.avatarColor || 'bg-emerald-600'
              } text-white font-medium text-xs flex items-center justify-center shadow-2xs shrink-0`}
            >
              {getInitials(activeManager?.name)}
            </div>
            <div className="text-left text-xs min-w-0">
              <p className="font-semibold text-slate-900 leading-tight truncate group-hover:text-emerald-600 transition-colors">
                {activeManager?.name || 'Manajer Operasional'}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {activeManager?.role || 'APRISE Group'}
              </p>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};
