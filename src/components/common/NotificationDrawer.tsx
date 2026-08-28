import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Bell,
  CheckCheck,
  AlertTriangle,
  AlertOctagon,
  Info,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { formatDateIndo } from '../../utils/formatters';

export const NotificationDrawer: React.FC = () => {
  const {
    isNotificationOpen,
    setIsNotificationOpen,
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    setSelectedTaskId,
    setSelectedDecisionId,
    setCurrentMenu,
  } = useApp();

  if (!isNotificationOpen) return null;

  return (
    <div
      id="notification-drawer-backdrop"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end print:hidden animate-in fade-in duration-150"
      onClick={() => setIsNotificationOpen(false)}
    >
      <div
        id="notification-drawer-card"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200"
      >
        {/* Drawer Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-100 text-emerald-700">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-base">Pusat Pemberitahuan</h2>
              <p className="text-xs text-slate-500">Peringatan dan eskalasi operasional</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              id="btn-mark-all-read"
              onClick={markAllNotificationsAsRead}
              className="p-1.5 text-xs text-slate-600 hover:text-emerald-700 hover:bg-slate-100 rounded-lg flex items-center gap-1 font-medium transition-colors"
              title="Tandai semua dibaca"
            >
              <CheckCheck className="w-4 h-4" />
              <span className="hidden sm:inline">Tandai Dibaca</span>
            </button>
            <button
              onClick={() => setIsNotificationOpen(false)}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-emerald-400" />
              <p className="font-semibold text-slate-700">Semua Terkendali</p>
              <p className="text-xs text-slate-400 mt-1">Tidak ada pemberitahuan baru saat ini.</p>
            </div>
          ) : (
            notifications.map((notif) => {
              const isUrgent = notif.type === 'urgent';
              const isWarning = notif.type === 'warning';
              const isInfo = notif.type === 'info';

              return (
                <div
                  key={notif.id}
                  id={`notification-item-${notif.id}`}
                  onClick={() => {
                    markNotificationAsRead(notif.id);
                    if (notif.linkType === 'task' || notif.linkType === 'verification') {
                      if (notif.targetId) setSelectedTaskId(notif.targetId);
                      setCurrentMenu('tasks');
                    } else if (notif.linkType === 'decision') {
                      if (notif.targetId) setSelectedDecisionId(notif.targetId);
                      setCurrentMenu('owner-decisions');
                    }
                    setIsNotificationOpen(false);
                  }}
                  className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                    !notif.isRead
                      ? isUrgent
                        ? 'bg-rose-50/80 border-rose-200 hover:bg-rose-100/60'
                        : isWarning
                        ? 'bg-amber-50/80 border-amber-200 hover:bg-amber-100/60'
                        : 'bg-emerald-50/80 border-emerald-200 hover:bg-emerald-100/60'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 shrink-0">
                      {isUrgent && <AlertOctagon className="w-4 h-4 text-rose-600" />}
                      {isWarning && <AlertTriangle className="w-4 h-4 text-amber-600" />}
                      {isInfo && <Info className="w-4 h-4 text-emerald-600" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <p
                          className={`text-xs font-bold ${
                            !notif.isRead ? 'text-slate-900' : 'text-slate-700'
                          }`}
                        >
                          {notif.title}
                        </p>
                        {!notif.isRead && (
                          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed mb-2">
                        {notif.message}
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDateIndo(notif.createdAt, true)}
                        </span>
                        <span className="text-emerald-700 font-semibold hover:underline">
                          Buka Detail →
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
