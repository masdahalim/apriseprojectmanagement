import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  History,
  Search,
  Filter,
  Building2,
  FolderKanban,
  CheckSquare,
  AlertOctagon,
  Compass,
  FileCheck2,
  ListTodo,
  User,
  Clock
} from 'lucide-react';
import { formatDateIndo, formatDateShort } from '../../utils/formatters';

export const ActivityLogView: React.FC = () => {
  const { activityLogs, businesses } = useApp();
  const [filterType, setFilterType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredLogs = activityLogs.filter((log) => {
    if (filterType !== 'ALL' && log.entityType !== filterType) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        log.description.toLowerCase().includes(q) ||
        log.actorName.toLowerCase().includes(q) ||
        log.businessName.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  const getEntityIcon = (type: string) => {
    switch (type) {
      case 'project':
        return <FolderKanban className="w-4 h-4 text-blue-600" />;
      case 'task':
        return <CheckSquare className="w-4 h-4 text-emerald-600" />;
      case 'issue':
        return <AlertOctagon className="w-4 h-4 text-amber-600" />;
      case 'visit':
        return <Compass className="w-4 h-4 text-teal-600" />;
      case 'decision':
        return <FileCheck2 className="w-4 h-4 text-purple-600" />;
      case 'action_plan':
        return <ListTodo className="w-4 h-4 text-indigo-600" />;
      default:
        return <Building2 className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div id="activity-log-view" className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Riwayat Aktivitas Operasional
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Jejak audit seluruh perubahan status, penyelesaian tugas, dan verifikasi ({activityLogs.length} Entri)
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari aktivitas, pelaku, unit bisnis..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:bg-white outline-hidden"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-none pb-1 sm:pb-0 text-xs">
          {[
            { id: 'ALL', label: 'Semua Aktivitas' },
            { id: 'task', label: 'Tugas' },
            { id: 'project', label: 'Proyek' },
            { id: 'issue', label: 'Masalah' },
            { id: 'decision', label: 'Keputusan' },
            { id: 'visit', label: 'Kunjungan' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilterType(f.id)}
              className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all ${
                filterType === f.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Log Feed */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="divide-y divide-slate-100">
          {filteredLogs.map((log) => (
            <div
              key={log.id}
              className="p-4 hover:bg-slate-50/80 transition-colors flex items-start gap-3.5 text-xs sm:text-sm"
            >
              <div className="p-2 rounded-xl bg-slate-100 shrink-0 mt-0.5">
                {getEntityIcon(log.entityType)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{log.action}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                      {log.businessName}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                    <Clock className="w-3 h-3" />
                    {formatDateIndo(log.timestamp, true)}
                  </span>
                </div>

                <p className="text-slate-600 text-xs leading-relaxed">{log.description}</p>

                <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                  <User className="w-3 h-3" />
                  Dilakukan oleh: <strong className="text-slate-600">{log.actorName}</strong>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
