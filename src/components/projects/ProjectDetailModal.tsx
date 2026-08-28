import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ProjectStage, ProjectCondition } from '../../types';
import {
  FolderKanban,
  X,
  Calendar,
  User,
  Building2,
  CheckSquare,
  FileText,
  History,
  Award,
  Plus,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { formatDateIndo, formatDateShort, getOverdueDays } from '../../utils/formatters';

interface Props {
  projectId: string;
  onClose: () => void;
}

const PROJECT_STAGES: ProjectStage[] = [
  'Permintaan / Masalah',
  'Penilaian',
  'Perencanaan',
  'Persetujuan',
  'Pelaksanaan',
  'Pemantauan',
  'Verifikasi',
  'Evaluasi',
  'Ditutup',
];

export const ProjectDetailModal: React.FC<Props> = ({ projectId, onClose }) => {
  const {
    projects,
    tasks,
    activityLogs,
    updateProject,
    setSelectedTaskId,
    openFormModal,
    navigateTo,
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    'ringkasan' | 'tugas' | 'perkembangan' | 'catatan' | 'bukti' | 'evaluasi'
  >('ringkasan');

  const [managerNotes, setManagerNotes] = useState<string>('');

  const project = projects.find((p) => p.id === projectId);
  if (!project) return null;

  const projectTasks = tasks.filter((t) => t.projectId === project.id);
  const completedTasks = projectTasks.filter((t) => t.status === 'Selesai').length;
  const taskProgressPct =
    projectTasks.length > 0 ? Math.round((completedTasks / projectTasks.length) * 100) : 0;

  const overdueTasks = projectTasks.filter((t) => t.status !== 'Selesai' && getOverdueDays(t.dueDate) > 0);

  const logs = activityLogs.filter(
    (l) => l.entityId === project.id || (l.entityType === 'project' && l.entityName.includes(project.name))
  );

  const currentStageIndex = PROJECT_STAGES.indexOf(project.currentStage);

  const handleStageChange = (newStage: ProjectStage) => {
    updateProject(project.id, { currentStage: newStage });
  };

  const handleAssessmentChange = (assessment: typeof project.managerAssessment) => {
    updateProject(project.id, { managerAssessment: assessment });
  };

  const handleConditionChange = (condition: ProjectCondition) => {
    updateProject(project.id, { condition });
  };

  const handleToggleOwnerReport = () => {
    updateProject(project.id, { includeInOwnerReport: !project.includeInOwnerReport });
  };

  return (
    <div
      id="project-detail-backdrop"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 print:hidden animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        id="project-detail-dialog"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-4xl w-full h-[92vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
      >
        {/* Top Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50/80 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              <FolderKanban className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                  {project.category}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    project.priority === 'Kritis'
                      ? 'bg-rose-100 text-rose-800 border-rose-200'
                      : project.priority === 'Mendesak'
                      ? 'bg-amber-100 text-amber-800 border-amber-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  Prioritas {project.priority}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {project.condition}
                </span>
                {project.includeInOwnerReport && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                    ★ Laporan Owner
                  </span>
                )}
              </div>
              <h2 className="font-extrabold text-slate-900 text-lg sm:text-xl leading-tight">
                {project.name}
              </h2>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-1.5">
                <span className="flex items-center gap-1 font-medium text-slate-700">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  {project.businessName}
                </span>
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  PIC: <strong>{project.picName}</strong>
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Target: <strong>{formatDateShort(project.endDate)}</strong>
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 9-Stage Project Lifecycle Pipeline (Rule 17) */}
        <div className="px-5 py-3 bg-slate-900 text-white overflow-x-auto select-none scrollbar-none border-b border-slate-800">
          <div className="flex items-center justify-between min-w-[700px] gap-2 text-xs">
            {PROJECT_STAGES.map((stg, idx) => {
              const isCurrent = project.currentStage === stg;
              const isPassed = idx < currentStageIndex;

              return (
                <button
                  key={stg}
                  onClick={() => handleStageChange(stg)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all text-[11px] font-semibold ${
                    isCurrent
                      ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                      : isPassed
                      ? 'text-emerald-400 hover:bg-slate-800'
                      : 'text-slate-400 hover:bg-slate-800/60'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold ${
                      isCurrent
                        ? 'bg-slate-950 text-emerald-400'
                        : isPassed
                        ? 'bg-emerald-900 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span>{stg}</span>
                  {idx < PROJECT_STAGES.length - 1 && (
                    <span className="text-slate-600 ml-1">→</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tabs Navigation (Rule 18) */}
        <div className="px-5 border-b border-slate-200 bg-white flex items-center gap-1 overflow-x-auto text-xs font-semibold select-none scrollbar-none">
          {[
            { id: 'ringkasan', label: '1. Ringkasan' },
            { id: 'tugas', label: `2. Tugas (${completedTasks}/${projectTasks.length})` },
            { id: 'perkembangan', label: '3. Perkembangan' },
            { id: 'catatan', label: '4. Catatan Manajer' },
            { id: 'bukti', label: '5. Bukti & Hasil' },
            { id: 'evaluasi', label: '6. Evaluasi & Riwayat' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-3 px-3 border-b-2 whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-700 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-50/40 text-xs sm:text-sm">
          {/* TAB 1: RINGKASAN */}
          {activeTab === 'ringkasan' && (
            <div className="space-y-4">
              {/* Progress & Condition Controls (Rule 19) */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase">
                      Progres Otomatis Tugas ({taskProgressPct}%)
                    </span>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {completedTasks} dari {projectTasks.length} tugas selesai
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-700">Penilaian Manajer:</span>
                    <select
                      value={project.managerAssessment}
                      onChange={(e) => handleAssessmentChange(e.target.value as any)}
                      className="px-2.5 py-1 text-xs font-bold rounded-lg border border-slate-300 bg-slate-50 text-slate-800"
                    >
                      <option value="Sesuai Rencana">Sesuai Rencana</option>
                      <option value="Perlu Perhatian">Perlu Perhatian</option>
                      <option value="Terhambat">Terhambat</option>
                      <option value="Kritis">Kritis</option>
                    </select>
                  </div>
                </div>

                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: `${taskProgressPct}%` }}
                  />
                </div>
              </div>

              {/* Problem / Objective Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Latar Belakang Proyek
                  </span>
                  <p className="text-slate-700 leading-relaxed">{project.background}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1.5">
                  <span className="text-[11px] font-bold text-rose-500 uppercase tracking-wider">
                    Masalah Utama yang Diselesaikan
                  </span>
                  <p className="text-slate-700 leading-relaxed">{project.mainProblem}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1.5">
                  <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">
                    Tujuan Proyek
                  </span>
                  <p className="text-slate-700 leading-relaxed">{project.objective}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1.5">
                  <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">
                    Target Hasil Konkret
                  </span>
                  <p className="text-slate-700 leading-relaxed font-semibold">{project.targetResult}</p>
                </div>
              </div>

              {/* Dependency Chain Section if exists */}
              {(project.dependsOnProjectName || (project.dependencies && project.dependencies.length > 0)) && (
                <div className="bg-indigo-50/80 p-4 rounded-xl border border-indigo-200 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-indigo-900 uppercase tracking-wider">
                      Rantai Dependensi & Keterkaitan Proyek
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {project.dependsOnProjectName && (
                      <div className="p-2.5 bg-white rounded-lg border border-indigo-100">
                        <span className="text-[10px] text-slate-400 block font-medium">Proyek Prasyarat (Pendahulu):</span>
                        <span className="font-bold text-indigo-950 block mt-0.5">{project.dependsOnProjectName}</span>
                      </div>
                    )}
                    {project.dependencies && project.dependencies.length > 0 && (
                      <div className="p-2.5 bg-white rounded-lg border border-indigo-100">
                        <span className="text-[10px] text-slate-400 block font-medium">Mempengaruhi Proyek Penerus:</span>
                        <span className="font-bold text-indigo-950 block mt-0.5">{project.dependencies.length} Proyek Terkait</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Owner Report Inclusion Toggle (Rule 75) */}
              <div className="p-4 bg-purple-50 rounded-xl border border-purple-200 flex items-center justify-between">
                <div>
                  <p className="font-bold text-purple-950 text-xs">Masukkan ke Laporan Manajemen Owner</p>
                  <p className="text-[11px] text-purple-700">
                    Proyek ini akan otomatis ditampilkan pada Laporan Operasional untuk Owner.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleOwnerReport}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    project.includeInOwnerReport
                      ? 'bg-purple-700 text-white shadow-xs'
                      : 'bg-white text-purple-800 border border-purple-300'
                  }`}
                >
                  {project.includeInOwnerReport ? '✓ Aktif di Laporan' : '+ Masukkan Laporan'}
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: TUGAS */}
          {activeTab === 'tugas' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Daftar Tugas Proyek</h3>
                  <p className="text-xs text-slate-500">
                    {completedTasks} dari {projectTasks.length} tugas telah selesai
                  </p>
                </div>
                <button
                  onClick={() =>
                    openFormModal('task', {
                      projectId: project.id,
                      businessId: project.businessId,
                    })
                  }
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Tambah Tugas</span>
                </button>
              </div>

              {projectTasks.length === 0 ? (
                <div className="p-8 text-center bg-white rounded-xl border border-slate-200 text-slate-400">
                  <CheckSquare className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="font-semibold text-slate-700">Belum ada tugas untuk proyek ini.</p>
                  <p className="text-xs text-slate-400 mt-1">Tambahkan tugas untuk mulai memantau progres.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {projectTasks.map((t) => {
                    const isOverdue = t.status !== 'Selesai' && getOverdueDays(t.dueDate) > 0;
                    return (
                      <div
                        key={t.id}
                        onClick={() => {
                          setSelectedTaskId(t.id);
                          onClose();
                          navigateTo('tasks');
                        }}
                        className="p-3.5 bg-white rounded-xl border border-slate-200 hover:border-emerald-300 cursor-pointer shadow-2xs transition-all flex items-center justify-between text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-slate-900 text-sm">{t.name}</p>
                            <span
                              className={`px-2 py-0.2 rounded-full text-[10px] font-bold ${
                                t.priority === 'Kritis'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {t.priority}
                            </span>
                          </div>
                          <p className="text-slate-500">
                            PIC: <strong>{t.picName}</strong> • Batas: {formatDateShort(t.dueDate)}
                            {isOverdue && (
                              <span className="ml-2 font-bold text-rose-600 bg-rose-50 px-1.5 py-0.2 rounded-md">
                                Terlambat {getOverdueDays(t.dueDate)} Hari
                              </span>
                            )}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full font-bold bg-slate-100 text-slate-700 border border-slate-200">
                          {t.status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PERKEMBANGAN */}
          {activeTab === 'perkembangan' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
                <h3 className="font-bold text-slate-900 text-sm">Garis Perjalanan Milestone Proyek</h3>
                <div className="relative pl-6 space-y-4 border-l-2 border-slate-200 ml-2 py-1">
                  {PROJECT_STAGES.map((stg, idx) => {
                    const isCurrent = project.currentStage === stg;
                    const isPassed = idx < currentStageIndex;
                    return (
                      <div key={stg} className="relative">
                        <div
                          className={`absolute -left-[31px] top-0.5 w-4 h-4 rounded-full border-2 ${
                            isCurrent
                              ? 'bg-emerald-500 border-white ring-2 ring-emerald-400'
                              : isPassed
                              ? 'bg-slate-900 border-white'
                              : 'bg-white border-slate-300'
                          }`}
                        />
                        <div className="flex items-center justify-between">
                          <p
                            className={`text-xs font-bold ${
                              isCurrent
                                ? 'text-emerald-700'
                                : isPassed
                                ? 'text-slate-800'
                                : 'text-slate-400'
                            }`}
                          >
                            Tahap {idx + 1}: {stg}
                          </p>
                          {isCurrent && (
                            <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                              Sedang Aktif
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: CATATAN MANAJER */}
          {activeTab === 'catatan' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
                <h3 className="font-bold text-slate-900 text-sm">Catatan Observasi Manajer Operasional</h3>
                <textarea
                  rows={4}
                  value={managerNotes || project.notes || ''}
                  onChange={(e) => setManagerNotes(e.target.value)}
                  placeholder="Ketik catatan evaluasi, kendala teknis lapangan, arahan khusus untuk PIC..."
                  className="w-full text-xs p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden focus:bg-white"
                />
                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      updateProject(project.id, { notes: managerNotes });
                    }}
                    className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800"
                  >
                    Simpan Catatan
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: BUKTI */}
          {activeTab === 'bukti' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                <h3 className="font-bold text-slate-900 text-sm">Bukti Pengerjaan & Deliverable</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Semua bukti penyelesaian tugas yang telah diverifikasi Manajer:
                </p>
                <div className="space-y-2 pt-2">
                  {projectTasks
                    .filter((t) => t.completionProof || t.completionNote)
                    .map((t) => (
                      <div key={t.id} className="p-3 bg-emerald-50/60 rounded-lg border border-emerald-200 text-xs">
                        <p className="font-bold text-emerald-950">{t.name}</p>
                        <p className="text-slate-700 mt-1">{t.completionProof || t.completionNote}</p>
                        <p className="text-[10px] text-slate-400 mt-1">Diverifikasi oleh: {t.verifierName || 'Manajer Operasional'}</p>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: EVALUASI & RIWAYAT */}
          {activeTab === 'evaluasi' && (
            <div className="space-y-3">
              <h3 className="font-bold text-slate-900 text-sm">Riwayat Aktivitas & Perubahan Proyek</h3>
              {logs.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">Belum ada riwayat aktivitas terbaru.</p>
              ) : (
                <div className="space-y-2">
                  {logs.map((log) => (
                    <div key={log.id} className="p-3 bg-white rounded-xl border border-slate-200 flex items-start gap-3">
                      <div className="p-1.5 rounded-md bg-blue-50 text-blue-700 mt-0.5">
                        <History className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1 text-xs">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="font-bold text-slate-900">{log.action}</span>
                          <span className="text-[10px] text-slate-400">{formatDateShort(log.timestamp)}</span>
                        </div>
                        <p className="text-slate-600">{log.description}</p>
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
  );
};
