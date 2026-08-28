import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PIC } from '../../types';
import { StaffListSection } from './StaffListSection';
import { StaffFormModal } from './StaffFormModal';
import { StaffDetailModal } from './StaffDetailModal';
import {
  Building2,
  X,
  FolderKanban,
  CheckSquare,
  AlertOctagon,
  Compass,
  ListTodo,
  History,
  FileText,
  Clock,
  TrendingUp,
  MapPin,
  User,
  Plus,
  Users,
  Briefcase,
  Phone,
  ChevronRight
} from 'lucide-react';
import {
  calculateBusinessHealth,
  formatDateShort,
  getOverdueDays,
  sortTasksByPriority
} from '../../utils/formatters';

interface Props {
  businessId: string;
  onClose: () => void;
}

export const BusinessDetailModal: React.FC<Props> = ({ businessId, onClose }) => {
  const {
    businesses,
    projects,
    tasks,
    issues,
    visits,
    actionPlans,
    activityLogs,
    pics,
    setSelectedTaskId,
    setSelectedProjectId,
    setSelectedIssueId,
    setSelectedVisitId,
    openFormModal,
    navigateTo,
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    'ringkasan' | 'staf' | 'proyek' | 'tugas' | 'masalah' | 'kunjungan' | 'tindakan' | 'riwayat'
  >('ringkasan');

  // Staff CRUD Modals State
  const [isStaffFormOpen, setIsStaffFormOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<PIC | null>(null);
  const [selectedStaffDetail, setSelectedStaffDetail] = useState<PIC | null>(null);

  const biz = businesses.find((b) => b.id === businessId);
  if (!biz) return null;

  const stat = calculateBusinessHealth(biz.id, tasks, issues, projects);
  const bizProjects = projects.filter((p) => p.businessId === biz.id);
  const bizTasks = tasks.filter((t) => t.businessId === biz.id);
  const bizIssues = issues.filter((i) => i.businessId === biz.id);
  const bizVisits = visits.filter((v) => v.businessId === biz.id);
  const bizActionPlans = actionPlans.filter((a) => a.businessId === biz.id);
  const bizLogs = activityLogs.filter((l) => l.businessName.toLowerCase().includes(biz.name.toLowerCase()));
  const bizStaff = pics.filter((p) => p.businessId === biz.id);

  const overdueTasks = bizTasks.filter((t) => t.status !== 'Selesai' && getOverdueDays(t.dueDate) > 0);

  const handleOpenAddStaff = () => {
    setEditingStaff(null);
    setIsStaffFormOpen(true);
  };

  const handleOpenEditStaff = (staff: PIC) => {
    setEditingStaff(staff);
    setIsStaffFormOpen(true);
  };

  const handleOpenDetailStaff = (staff: PIC) => {
    setSelectedStaffDetail(staff);
  };

  return (
    <>
      <div
        id="business-detail-backdrop"
        className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 print:hidden animate-in fade-in duration-150"
        onClick={onClose}
      >
        <div
          id="business-detail-dialog"
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-2xl max-w-4xl w-full h-[90vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
        >
          {/* Modal Top Header */}
          <div className="p-5 border-b border-slate-200 bg-slate-50/70 flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-lg shadow-sm">
                {biz.name.substring(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-extrabold text-slate-900 text-lg sm:text-xl leading-tight">
                    {biz.name}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                    {biz.category}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                      stat.health === 'Bermasalah'
                        ? 'bg-rose-100 text-rose-800 border-rose-200'
                        : stat.health === 'Perlu Perhatian'
                        ? 'bg-amber-100 text-amber-800 border-amber-200'
                        : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    }`}
                  >
                    {stat.health}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-3">
                  {biz.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {biz.location}
                    </span>
                  )}
                  {biz.managerName && (
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      PIC/Manager: {biz.managerName}
                    </span>
                  )}
                  <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                    <Users className="w-3.5 h-3.5 text-emerald-600" />
                    {bizStaff.length} Staf Terdaftar
                  </span>
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Navigation Tabs (Rule 72) */}
          <div className="px-5 border-b border-slate-200 bg-white flex items-center gap-1 overflow-x-auto text-xs font-semibold select-none scrollbar-none">
            {[
              { id: 'ringkasan', label: 'Ringkasan' },
              { id: 'staf', label: `Staf & Karyawan (${bizStaff.length})` },
              { id: 'proyek', label: `Proyek (${bizProjects.length})` },
              { id: 'tugas', label: `Tugas (${bizTasks.length})` },
              { id: 'masalah', label: `Masalah (${bizIssues.length})` },
              { id: 'kunjungan', label: `Kunjungan (${bizVisits.length})` },
              { id: 'tindakan', label: `Tindakan (${bizActionPlans.length})` },
              { id: 'riwayat', label: `Riwayat Kegiatan` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-3 px-3 border-b-2 whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'border-emerald-600 text-emerald-700 font-bold'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Modal Body Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-50/40">
            {/* TAB 1: RINGKASAN */}
            {activeTab === 'ringkasan' && (
              <div className="space-y-5">
                {/* Key KPI Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                    <p className="text-[11px] text-slate-400 font-medium">Tingkat Penyelesaian</p>
                    <p className="text-2xl font-black text-emerald-700 mt-0.5">{stat.completionRate}%</p>
                    <p className="text-[10px] text-slate-500">{stat.completedTasksCount} dari {stat.totalTasksCount} tugas</p>
                  </div>
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                    <p className="text-[11px] text-slate-400 font-medium">Total Tim / Staf</p>
                    <p className="text-2xl font-black text-slate-900 mt-0.5">{bizStaff.length}</p>
                    <p className="text-[10px] text-slate-500">Karyawan terdaftar</p>
                  </div>
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                    <p className="text-[11px] text-slate-400 font-medium">Masalah Terbuka</p>
                    <p className={`text-2xl font-black mt-0.5 ${stat.openIssuesCount > 0 ? 'text-amber-700' : 'text-slate-800'}`}>
                      {stat.openIssuesCount}
                    </p>
                    <p className="text-[10px] text-slate-500">Isu belum selesai</p>
                  </div>
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                    <p className="text-[11px] text-slate-400 font-medium">Tugas Terlambat</p>
                    <p className={`text-2xl font-black mt-0.5 ${stat.overdueTasksCount > 0 ? 'text-rose-700' : 'text-slate-800'}`}>
                      {stat.overdueTasksCount}
                    </p>
                    <p className="text-[10px] text-slate-500">Melewati deadline</p>
                  </div>
                </div>

                {/* Team / Staff Highlight Preview */}
                <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-emerald-600" />
                      <span className="font-bold text-slate-900 text-xs sm:text-sm">
                        Tim Staf & PIC di {biz.name} ({bizStaff.length})
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleOpenAddStaff}
                        className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        + Tambah Staf
                      </button>
                      <button
                        onClick={() => setActiveTab('staf')}
                        className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1 pl-2 border-l border-slate-200"
                      >
                        Kelola Semua <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {bizStaff.length === 0 ? (
                    <p className="text-xs text-slate-400 py-3 text-center">
                      Belum ada staf terdaftar di unit bisnis ini. Klik "+ Tambah Staf" untuk mendaftarkan PIC / tim.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {bizStaff.slice(0, 4).map((s) => (
                        <div
                          key={s.id}
                          onClick={() => handleOpenDetailStaff(s)}
                          className="p-2.5 rounded-lg border border-slate-200 hover:border-emerald-300 bg-slate-50/50 hover:bg-white cursor-pointer transition-all flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`w-7 h-7 rounded-lg ${
                                s.avatarColor || 'bg-emerald-600'
                              } text-white flex items-center justify-center font-bold text-[11px] shrink-0`}
                            >
                              {s.name.substring(0, 2).toUpperCase()}
                            </div>
                            <div className="truncate">
                              <p className="font-bold text-slate-900 truncate">{s.name}</p>
                              <p className="text-[10px] text-slate-500 truncate">{s.role}</p>
                            </div>
                          </div>

                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full shrink-0 ml-2">
                            {s.shift ? s.shift.split(' ')[0] : 'Pagi'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Business Description */}
                {biz.description && (
                  <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs text-xs text-slate-700 space-y-1">
                    <span className="font-bold text-slate-900">Deskripsi Unit Bisnis:</span>
                    <p className="leading-relaxed">{biz.description}</p>
                  </div>
                )}

                {/* Overdue Tasks Alert in this business */}
                {overdueTasks.length > 0 && (
                  <div className="p-4 bg-rose-50 rounded-xl border border-rose-200 space-y-2">
                    <div className="flex items-center gap-2 text-rose-800 font-bold text-xs">
                      <Clock className="w-4 h-4 text-rose-600" />
                      <span>Perhatian: {overdueTasks.length} Tugas Terlambat di {biz.name}</span>
                    </div>
                    <div className="space-y-1.5">
                      {overdueTasks.map((t) => (
                        <div
                          key={t.id}
                          onClick={() => {
                            setSelectedTaskId(t.id);
                            onClose();
                            navigateTo('tasks');
                          }}
                          className="p-2.5 bg-white rounded-lg border border-rose-200 flex items-center justify-between text-xs cursor-pointer hover:border-rose-400 transition-colors"
                        >
                          <div>
                            <p className="font-semibold text-slate-900">{t.name}</p>
                            <p className="text-[11px] text-slate-500">PIC: {t.picName} • Deadline: {formatDateShort(t.dueDate)}</p>
                          </div>
                          <span className="text-[10px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full">
                            Terlambat {getOverdueDays(t.dueDate)} Hari
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: STAF & KARYAWAN */}
            {activeTab === 'staf' && (
              <StaffListSection
                businessId={biz.id}
                onOpenAddModal={handleOpenAddStaff}
                onOpenEditModal={handleOpenEditStaff}
                onOpenDetailModal={handleOpenDetailStaff}
              />
            )}

            {/* TAB 3: PROYEK */}
            {activeTab === 'proyek' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-sm">Proyek di {biz.name}</h3>
                  <button
                    onClick={() => openFormModal('project', { businessId: biz.id })}
                    className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Proyek</span>
                  </button>
                </div>

                {bizProjects.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center">Belum ada proyek untuk bisnis ini.</p>
                ) : (
                  <div className="space-y-2">
                    {bizProjects.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => {
                          setSelectedProjectId(p.id);
                          onClose();
                          navigateTo('projects');
                        }}
                        className="p-3.5 bg-white rounded-xl border border-slate-200 hover:border-emerald-300 cursor-pointer shadow-2xs transition-all flex items-center justify-between"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 text-xs sm:text-sm">{p.name}</span>
                            <span className="text-[10px] px-2 py-0.2 rounded-full font-semibold bg-slate-100 text-slate-700">
                              {p.category}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1">PIC: {p.picName} • Target: {formatDateShort(p.endDate)} • Tahap: {p.currentStage}</p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          {p.condition}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: TUGAS */}
            {activeTab === 'tugas' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-sm">Daftar Tugas di {biz.name}</h3>
                  <button
                    onClick={() => openFormModal('task', { businessId: biz.id })}
                    className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Tugas</span>
                  </button>
                </div>

                {bizTasks.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center">Belum ada tugas tercatat.</p>
                ) : (
                  <div className="space-y-2">
                    {sortTasksByPriority(bizTasks).map((t) => (
                      <div
                        key={t.id}
                        onClick={() => {
                          setSelectedTaskId(t.id);
                          onClose();
                          navigateTo('tasks');
                        }}
                        className="p-3 bg-white rounded-xl border border-slate-200 hover:border-emerald-300 cursor-pointer shadow-2xs transition-all flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{t.name}</p>
                          <p className="text-slate-500 mt-0.5">PIC: {t.picName} • Batas: {formatDateShort(t.dueDate)} • Prioritas: {t.priority}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${t.status === 'Selesai' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                          {t.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: MASALAH */}
            {activeTab === 'masalah' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-sm">Masalah & Temuan di {biz.name}</h3>
                  <button
                    onClick={() => openFormModal('issue', { businessId: biz.id })}
                    className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 bg-rose-600 text-white rounded-lg hover:bg-rose-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Masalah</span>
                  </button>
                </div>

                {bizIssues.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center">Tidak ada masalah terbuka.</p>
                ) : (
                  <div className="space-y-2">
                    {bizIssues.map((i) => (
                      <div
                        key={i.id}
                        onClick={() => {
                          setSelectedIssueId(i.id);
                          onClose();
                          navigateTo('issues');
                        }}
                        className="p-3 bg-white rounded-xl border border-slate-200 hover:border-rose-300 cursor-pointer shadow-2xs transition-all flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{i.title}</p>
                          <p className="text-slate-500 mt-0.5">Sumber: {i.source} • Tingkat: {i.priority} • Dampak: {i.impact}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-800 border border-rose-200">
                          {i.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 6: KUNJUNGAN */}
            {activeTab === 'kunjungan' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-sm">Kunjungan Lapangan di {biz.name}</h3>
                  <button
                    onClick={() => openFormModal('visit', { businessId: biz.id })}
                    className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Catat Kunjungan</span>
                  </button>
                </div>

                {bizVisits.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center">Belum ada catatan kunjungan.</p>
                ) : (
                  <div className="space-y-2">
                    {bizVisits.map((v) => (
                      <div
                        key={v.id}
                        onClick={() => {
                          setSelectedVisitId(v.id);
                          onClose();
                          navigateTo('visits');
                        }}
                        className="p-3 bg-white rounded-xl border border-slate-200 hover:border-teal-300 cursor-pointer shadow-2xs transition-all flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{v.purpose}</p>
                          <p className="text-slate-500 mt-0.5">Tanggal: {formatDateShort(v.date)} • Pengunjung: {v.visitorName}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
                          {v.generalCondition}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 7: TINDAKAN */}
            {activeTab === 'tindakan' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-sm">Rencana Tindakan Perbaikan (CAPA)</h3>
                  <button
                    onClick={() => openFormModal('action_plan', { businessId: biz.id })}
                    className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Rencana Tindakan</span>
                  </button>
                </div>

                {bizActionPlans.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center">Belum ada rencana tindakan.</p>
                ) : (
                  <div className="space-y-2">
                    {bizActionPlans.map((a) => (
                      <div
                        key={a.id}
                        className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-1.5 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">{a.correctiveAction}</span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-800 border border-indigo-200">
                            {a.status}
                          </span>
                        </div>
                        <p className="text-slate-600 text-[11px]">Temuan: {a.finding}</p>
                        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                          <span>PIC: {a.picName}</span>
                          <span>Batas Waktu: {formatDateShort(a.dueDate)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 8: RIWAYAT */}
            {activeTab === 'riwayat' && (
              <div className="space-y-2">
                <h3 className="font-bold text-slate-900 text-sm mb-3">Riwayat Aktivitas & Perubahan</h3>
                {bizLogs.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center">Belum ada riwayat aktivitas terbaru.</p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {bizLogs.map((log) => (
                      <div key={log.id} className="p-3 bg-white rounded-xl border border-slate-200 flex items-start gap-3">
                        <div className="p-1.5 rounded-md bg-slate-100 text-slate-600 mt-0.5">
                          <History className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="font-bold text-slate-900">{log.action}</span>
                            <span className="text-[10px] text-slate-400">{formatDateShort(log.timestamp)}</span>
                          </div>
                          <p className="text-slate-600 text-xs">{log.description}</p>
                          <p className="text-[10px] text-slate-400 mt-1">Oleh: {log.actorName}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Staff Form Modal */}
      <StaffFormModal
        isOpen={isStaffFormOpen}
        onClose={() => {
          setIsStaffFormOpen(false);
          setEditingStaff(null);
        }}
        initialBusinessId={biz.id}
        editStaff={editingStaff}
      />

      {/* Staff Detail Modal */}
      <StaffDetailModal
        staff={selectedStaffDetail}
        onClose={() => setSelectedStaffDetail(null)}
        onEdit={(staff) => {
          setSelectedStaffDetail(null);
          handleOpenEditStaff(staff);
        }}
      />
    </>
  );
};
