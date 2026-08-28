import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ProjectDetailModal } from './ProjectDetailModal';
import { ProjectGanttChart } from './ProjectGanttChart';
import {
  FolderKanban,
  Plus,
  Search,
  Filter,
  ArrowRight,
  Clock,
  Calendar,
  Building2,
  User,
  CheckCircle2,
  AlertTriangle,
  LayoutGrid,
  Layers,
  Link as LinkIcon,
} from 'lucide-react';
import { formatDateShort, getOverdueDays } from '../../utils/formatters';

export const ProjectListView: React.FC = () => {
  const {
    projects,
    tasks,
    businesses,
    selectedProjectId,
    setSelectedProjectId,
    openFormModal,
  } = useApp();

  const [viewMode, setViewMode] = useState<'gantt' | 'grid'>('gantt');
  const [filterBiz, setFilterBiz] = useState<string>('ALL');
  const [filterCondition, setFilterCondition] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredProjects = projects.filter((p) => {
    const matchBiz = filterBiz === 'ALL' || p.businessId === filterBiz;
    const matchCond = filterCondition === 'ALL' || p.condition === filterCondition;
    const matchSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.picName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchBiz && matchCond && matchSearch;
  });

  return (
    <div id="project-list-view" className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Proyek Operasional APRISE
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
              {projects.length} Proyek Aktif
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Pusat kendali proyek strategis, diagram Gantt durasi, pelacakan dependensi, dan pencapaian target konkret
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* View Mode Switcher */}
          <div className="flex items-center bg-slate-200/80 p-1 rounded-xl border border-slate-300/80 text-xs shadow-2xs">
            <button
              id="btn-view-gantt"
              onClick={() => setViewMode('gantt')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all ${
                viewMode === 'gantt'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-4 h-4 text-emerald-600" />
              <span>Diagram Gantt</span>
            </button>
            <button
              id="btn-view-grid"
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-4 h-4 text-blue-600" />
              <span>Kartu Grid</span>
            </button>
          </div>

          <button
            id="btn-create-project-main"
            onClick={() => openFormModal('project')}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">+ Buat Proyek Baru</span>
            <span className="sm:hidden">+ Proyek</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama proyek, PIC, sasaran..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:bg-white outline-hidden"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* Business Select */}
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

          {/* Condition Select */}
          <select
            value={filterCondition}
            onChange={(e) => setFilterCondition(e.target.value)}
            className="px-3 py-2 bg-slate-100 rounded-xl text-xs font-semibold text-slate-700 border border-slate-200 outline-hidden"
          >
            <option value="ALL">Semua Status</option>
            <option value="Belum Dimulai">Belum Dimulai</option>
            <option value="Berjalan">Berjalan</option>
            <option value="Perlu Perhatian">Perlu Perhatian</option>
            <option value="Terhambat">Terhambat</option>
            <option value="Selesai">Selesai</option>
          </select>
        </div>
      </div>

      {/* VIEW CONDITIONAL: GANTT CHART OR GRID CARDS */}
      {viewMode === 'gantt' ? (
        <ProjectGanttChart
          projects={filteredProjects}
          onSelectProject={(projectId) => setSelectedProjectId(projectId)}
        />
      ) : (
        /* Projects Grid (Rule 71) */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProjects.map((p) => {
            const projectTasks = tasks.filter((t) => t.projectId === p.id);
            const completedTasks = projectTasks.filter((t) => t.status === 'Selesai').length;
            const progressPct =
              projectTasks.length > 0
                ? Math.round((completedTasks / projectTasks.length) * 100)
                : 0;

            const overdueTasks = projectTasks.filter(
              (t) => t.status !== 'Selesai' && getOverdueDays(t.dueDate) > 0
            );

            const isBlocked = p.condition === 'Terhambat' || p.managerAssessment === 'Terhambat';
            const isWarning = p.condition === 'Perlu Perhatian' || p.managerAssessment === 'Perlu Perhatian';

            return (
              <div
                key={p.id}
                id={`project-card-${p.id}`}
                onClick={() => setSelectedProjectId(p.id)}
                className={`p-5 rounded-2xl border bg-white shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group ${
                  isBlocked
                    ? 'border-rose-300 hover:border-rose-400'
                    : isWarning
                    ? 'border-amber-300 hover:border-amber-400'
                    : 'border-slate-200 hover:border-blue-400'
                }`}
              >
                <div>
                  {/* Header */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                      {p.category}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        p.condition === 'Selesai'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : isBlocked
                          ? 'bg-rose-100 text-rose-800 border-rose-200'
                          : isWarning
                          ? 'bg-amber-100 text-amber-800 border-amber-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {p.condition}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-base leading-snug group-hover:text-blue-950 mb-1 line-clamp-2">
                    {p.name}
                  </h3>
                  <p className="text-xs text-slate-500 mb-3 flex items-center gap-1 font-medium">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    {p.businessName}
                  </p>

                  {/* Progress Bar (Rule 19) */}
                  <div className="space-y-1.5 mb-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-medium">
                        Progres ({completedTasks}/{projectTasks.length} Tugas)
                      </span>
                      <span className="font-mono font-bold text-slate-800">{progressPct}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isBlocked
                            ? 'bg-rose-500'
                            : isWarning
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Target & PIC */}
                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 mb-3">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Penanggung Jawab</span>
                      <span className="font-semibold text-slate-900 truncate block">{p.picName}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Batas Waktu</span>
                      <span className="font-semibold text-slate-900 block">{formatDateShort(p.endDate)}</span>
                    </div>
                  </div>

                  {/* Dependency note if present */}
                  {p.dependsOnProjectName && (
                    <div className="mb-2 px-2 py-1 rounded-lg bg-indigo-50 border border-indigo-100 text-[10px] text-indigo-700 flex items-center gap-1">
                      <LinkIcon className="w-3 h-3 shrink-0" />
                      <span className="truncate">Prasyarat: {p.dependsOnProjectName}</span>
                    </div>
                  )}
                </div>

                {/* Card Footer */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-500 font-medium">
                      Tahap: <strong>{p.currentStage}</strong>
                    </span>
                    {overdueTasks.length > 0 && (
                      <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-1.5 py-0.2 rounded-md">
                        {overdueTasks.length} Terlambat
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 text-blue-700 font-bold text-xs group-hover:translate-x-1 transition-transform">
                    <span>Detail</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Project Detail Modal */}
      {selectedProjectId && (
        <ProjectDetailModal
          projectId={selectedProjectId}
          onClose={() => setSelectedProjectId(null)}
        />
      )}
    </div>
  );
};
