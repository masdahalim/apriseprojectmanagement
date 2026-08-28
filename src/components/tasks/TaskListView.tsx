import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Task, TaskStatus } from '../../types';
import { TaskDetailModal } from './TaskDetailModal';
import { TaskKanbanBoard } from './TaskKanbanBoard';
import {
  CheckSquare,
  Plus,
  Search,
  Filter,
  Columns,
  List,
  Clock,
  Building2,
  User,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  FolderKanban
} from 'lucide-react';
import { formatDateShort, getOverdueDays, isToday, sortTasksByPriority } from '../../utils/formatters';

export const TaskListView: React.FC = () => {
  const {
    tasks,
    businesses,
    selectedTaskId,
    setSelectedTaskId,
    openFormModal,
    openVerificationModal,
    updateTask,
  } = useApp();

  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [filterQuick, setFilterQuick] = useState<'all' | 'today' | 'overdue' | 'verification' | 'completed'>('all');
  const [filterBiz, setFilterBiz] = useState<string>('ALL');
  const [filterPriority, setFilterPriority] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Filter logic
  const filteredTasks = tasks.filter((t) => {
    // Quick filter
    if (filterQuick === 'today' && (!isToday(t.dueDate) || t.status === 'Selesai')) return false;
    if (filterQuick === 'overdue' && (t.status === 'Selesai' || getOverdueDays(t.dueDate) <= 0)) return false;
    if (filterQuick === 'verification' && t.status !== 'Menunggu Verifikasi') return false;
    if (filterQuick === 'completed' && t.status !== 'Selesai') return false;

    // Dropdown filters
    if (filterBiz !== 'ALL' && t.businessId !== filterBiz) return false;
    if (filterPriority !== 'ALL' && t.priority !== filterPriority) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        t.name.toLowerCase().includes(q) ||
        t.businessName.toLowerCase().includes(q) ||
        t.picName.toLowerCase().includes(q) ||
        (t.projectName && t.projectName.toLowerCase().includes(q));
      if (!match) return false;
    }

    return true;
  });

  const sortedTasks = sortTasksByPriority(filteredTasks);

  return (
    <div id="task-list-view" className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Tugas Operasional APRISE
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manajemen penugasan, batas waktu, pengerjaan langkah, dan verifikasi ({tasks.length} Tugas)
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg flex items-center gap-1 font-semibold transition-all ${
                viewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Tampilan Tabel"
            >
              <List className="w-4 h-4" />
              <span className="hidden sm:inline">Tabel</span>
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-lg flex items-center gap-1 font-semibold transition-all ${
                viewMode === 'kanban' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Tampilan Kanban Board"
            >
              <Columns className="w-4 h-4" />
              <span className="hidden sm:inline">Papan Kanban</span>
            </button>
          </div>

          <button
            id="btn-create-task-main"
            onClick={() => openFormModal('task')}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>+ Buat Tugas</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar (Rule 20) */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
        {/* Quick Filter Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none text-xs">
          {[
            { id: 'all', label: `Semua Tugas (${tasks.length})` },
            { id: 'today', label: 'Hari Ini' },
            { id: 'overdue', label: 'Terlambat' },
            { id: 'verification', label: 'Menunggu Verifikasi' },
            { id: 'completed', label: 'Selesai' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilterQuick(f.id as any)}
              className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all ${
                filterQuick === f.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Search & Dropdowns */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari tugas, PIC, unit bisnis..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:bg-white outline-hidden"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={filterBiz}
              onChange={(e) => setFilterBiz(e.target.value)}
              className="px-3 py-2 bg-slate-100 rounded-xl text-xs font-semibold text-slate-700 border border-slate-200 outline-hidden"
            >
              <option value="ALL">Semua Bisnis</option>
              {businesses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>

            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="px-3 py-2 bg-slate-100 rounded-xl text-xs font-semibold text-slate-700 border border-slate-200 outline-hidden"
            >
              <option value="ALL">Semua Prioritas</option>
              <option value="Kritis">Kritis</option>
              <option value="Mendesak">Mendesak</option>
              <option value="Normal">Normal</option>
              <option value="Rendah">Rendah</option>
            </select>
          </div>
        </div>
      </div>

      {/* View Content */}
      {viewMode === 'table' ? (
        /* TABLE VIEW */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Nama Tugas</th>
                  <th className="py-3 px-3">Unit Bisnis</th>
                  <th className="py-3 px-3">PIC</th>
                  <th className="py-3 px-3">Batas Waktu</th>
                  <th className="py-3 px-3">Progres</th>
                  <th className="py-3 px-3">Prioritas</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedTasks.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      <CheckSquare className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                      <p className="font-semibold text-slate-700">Tidak ada tugas ditemukan</p>
                      <p className="text-xs text-slate-400">Coba ubah filter atau tambahkan tugas baru.</p>
                    </td>
                  </tr>
                ) : (
                  sortedTasks.map((t) => {
                    const isOverdue = t.status !== 'Selesai' && getOverdueDays(t.dueDate) > 0;
                    const isPendingVerif = t.status === 'Menunggu Verifikasi';

                    return (
                      <tr
                        key={t.id}
                        onClick={() => setSelectedTaskId(t.id)}
                        className="hover:bg-slate-50/90 cursor-pointer transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <div className="max-w-[280px]">
                            <p className="font-bold text-slate-900 truncate">{t.name}</p>
                            {t.projectName && (
                              <p className="text-[11px] text-blue-600 truncate mt-0.5">
                                ↳ {t.projectName}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-slate-600 font-medium whitespace-nowrap">
                          {t.businessName}
                        </td>
                        <td className="py-3 px-3 text-slate-800 font-semibold whitespace-nowrap">
                          {t.picName}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className={isOverdue ? 'text-rose-600 font-bold' : 'text-slate-600'}>
                            {formatDateShort(t.dueDate)}
                          </span>
                          {isOverdue && (
                            <span className="block text-[10px] font-bold text-rose-600">
                              Terlambat {getOverdueDays(t.dueDate)}h
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-emerald-500 rounded-full"
                                style={{ width: `${t.progress}%` }}
                              />
                            </div>
                            <span className="font-mono font-bold text-slate-700">{t.progress}%</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              t.priority === 'Kritis'
                                ? 'bg-rose-100 text-rose-800'
                                : t.priority === 'Mendesak'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {t.priority}
                          </span>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                              t.status === 'Selesai'
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                                : isPendingVerif
                                ? 'bg-amber-100 text-amber-800 border-amber-200 animate-pulse'
                                : 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            {t.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          {isPendingVerif ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openVerificationModal('task', t);
                              }}
                              className="px-2.5 py-1 text-xs font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 rounded-lg transition-colors"
                            >
                              Verifikasi
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedTaskId(t.id);
                              }}
                              className="px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                            >
                              Buka
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* KANBAN BOARD VIEW WITH DRAG AND DROP */
        <TaskKanbanBoard
          tasks={sortedTasks}
          onSelectTask={(id) => setSelectedTaskId(id)}
        />
      )}

      {/* Task Detail Modal */}
      {selectedTaskId && (
        <TaskDetailModal
          taskId={selectedTaskId}
          onClose={() => setSelectedTaskId(null)}
        />
      )}
    </div>
  );
};
