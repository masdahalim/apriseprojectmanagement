import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Project, Task } from '../../types';
import {
  Calendar,
  Clock,
  ChevronDown,
  ChevronRight,
  FolderKanban,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Link as LinkIcon,
  Layers,
  Building2,
  User,
  Info,
  SlidersHorizontal,
  ChevronLeft,
  ChevronsRight,
  ShieldAlert,
} from 'lucide-react';
import { formatDateShort, getOverdueDays } from '../../utils/formatters';

type TimeScale = 'days' | 'weeks' | 'months';

interface ProjectGanttChartProps {
  projects: Project[];
  onSelectProject: (projectId: string) => void;
}

// Current reference date (today) in APRISE context
const TODAY_STR = '2026-08-27';
const TODAY_DATE = new Date(TODAY_STR + 'T00:00:00');

export const ProjectGanttChart: React.FC<ProjectGanttChartProps> = ({
  projects,
  onSelectProject,
}) => {
  const { tasks, businesses } = useApp();

  const [timeScale, setTimeScale] = useState<TimeScale>('weeks');
  const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>({
    'proj-1': true,
    'proj-5': true,
  });
  const [selectedDependencyProject, setSelectedDependencyProject] = useState<Project | null>(null);
  const [highlightDependencyId, setHighlightDependencyId] = useState<string | null>(null);
  const [showOnlyWithDependencies, setShowOnlyWithDependencies] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const todayMarkerRef = useRef<HTMLDivElement>(null);

  // Filter projects if dependency filter is active
  const displayedProjects = useMemo(() => {
    if (!showOnlyWithDependencies) return projects;
    return projects.filter((p) => p.dependsOnProjectId || (p.dependencies && p.dependencies.length > 0));
  }, [projects, showOnlyWithDependencies]);

  // Compute Timeline Date Range Bounds
  const { timelineStart, timelineEnd, totalDays, allDaysList, allWeeksList, allMonthsList } =
    useMemo(() => {
      let minTimestamp = new Date('2026-07-01T00:00:00').getTime();
      let maxTimestamp = new Date('2026-10-15T00:00:00').getTime();

      projects.forEach((p) => {
        const start = new Date(p.startDate + 'T00:00:00').getTime();
        const end = new Date(p.endDate + 'T00:00:00').getTime();
        if (!isNaN(start) && start < minTimestamp) minTimestamp = start;
        if (!isNaN(end) && end > maxTimestamp) maxTimestamp = end;
      });

      // Add padding of 5 days before min and 10 days after max
      const start = new Date(minTimestamp);
      start.setDate(start.getDate() - 5);
      const end = new Date(maxTimestamp);
      end.setDate(end.getDate() + 10);

      const diffTime = Math.abs(end.getTime() - start.getTime());
      const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      // Generate list of days
      const daysList: Date[] = [];
      const current = new Date(start);
      while (current <= end) {
        daysList.push(new Date(current));
        current.setDate(current.getDate() + 1);
      }

      // Group days into months
      const monthsMap: Record<string, { label: string; daysCount: number; monthKey: string }> = {};
      daysList.forEach((d) => {
        const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
        const monthName = d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
        if (!monthsMap[key]) {
          monthsMap[key] = { label: monthName, daysCount: 0, monthKey: key };
        }
        monthsMap[key].daysCount += 1;
      });

      // Group days into weeks
      const weeksList: Array<{ label: string; weekNum: number; startDate: Date; daysCount: number }> = [];
      let currentWeekDays = 0;
      let currentWeekStart = daysList[0];
      let weekCounter = 1;

      daysList.forEach((d, idx) => {
        currentWeekDays++;
        // If Sunday or end of list, close week
        if (d.getDay() === 0 || idx === daysList.length - 1) {
          weeksList.push({
            label: `M${weekCounter} (${currentWeekStart.getDate()} ${currentWeekStart.toLocaleDateString('id-ID', { month: 'short' })})`,
            weekNum: weekCounter,
            startDate: currentWeekStart,
            daysCount: currentWeekDays,
          });
          weekCounter++;
          currentWeekDays = 0;
          if (idx < daysList.length - 1) {
            currentWeekStart = daysList[idx + 1];
          }
        }
      });

      return {
        timelineStart: start,
        timelineEnd: end,
        totalDays: days,
        allDaysList: daysList,
        allWeeksList: weeksList,
        allMonthsList: Object.values(monthsMap),
      };
    }, [projects]);

  // Width per day depending on time scale
  const dayWidth = useMemo(() => {
    switch (timeScale) {
      case 'days':
        return 38;
      case 'weeks':
        return 16;
      case 'months':
        return 8;
      default:
        return 16;
    }
  }, [timeScale]);

  const totalTimelineWidth = totalDays * dayWidth;

  // Helper to calculate X offset in px for a given date
  const getXFromDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    if (isNaN(d.getTime())) return 0;
    const diffDays = Math.max(0, (d.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays * dayWidth;
  };

  // Helper to calculate width in px between two dates
  const getWidthBetweenDates = (startStr: string, endStr: string) => {
    const s = new Date(startStr + 'T00:00:00');
    const e = new Date(endStr + 'T00:00:00');
    if (isNaN(s.getTime()) || isNaN(e.getTime())) return dayWidth * 3;
    const diffDays = Math.max(1, Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1);
    return diffDays * dayWidth;
  };

  const todayX = getXFromDate(TODAY_STR);

  // Auto-scroll to today marker on load or scale change
  const scrollToToday = () => {
    if (scrollContainerRef.current) {
      const scrollPos = todayX - scrollContainerRef.current.clientWidth / 2 + 100;
      scrollContainerRef.current.scrollTo({
        left: Math.max(0, scrollPos),
        behavior: 'smooth',
      });
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      scrollToToday();
    }, 150);
    return () => clearTimeout(timer);
  }, [timeScale]);

  const toggleProjectExpand = (projectId: string) => {
    setExpandedProjects((prev) => ({
      ...prev,
      [projectId]: !prev[projectId],
    }));
  };

  const expandAll = () => {
    const allExp: Record<string, boolean> = {};
    displayedProjects.forEach((p) => {
      allExp[p.id] = true;
    });
    setExpandedProjects(allExp);
  };

  const collapseAll = () => {
    setExpandedProjects({});
  };

  // Condition styling helper
  const getConditionColor = (condition: string, managerAssessment?: string) => {
    if (condition === 'Selesai') {
      return {
        bg: 'bg-emerald-500',
        gradient: 'from-emerald-500 to-teal-600',
        border: 'border-emerald-600',
        text: 'text-emerald-700',
        pill: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      };
    }
    if (condition === 'Terhambat' || managerAssessment === 'Terhambat' || managerAssessment === 'Kritis') {
      return {
        bg: 'bg-rose-500',
        gradient: 'from-rose-500 to-red-600',
        border: 'border-rose-600',
        text: 'text-rose-700',
        pill: 'bg-rose-50 text-rose-800 border-rose-200',
      };
    }
    if (condition === 'Perlu Perhatian' || managerAssessment === 'Perlu Perhatian') {
      return {
        bg: 'bg-amber-500',
        gradient: 'from-amber-500 to-amber-600',
        border: 'border-amber-600',
        text: 'text-amber-700',
        pill: 'bg-amber-50 text-amber-800 border-amber-200',
      };
    }
    return {
      bg: 'bg-blue-600',
      gradient: 'from-blue-500 to-indigo-600',
      border: 'border-blue-600',
      text: 'text-blue-700',
      pill: 'bg-blue-50 text-blue-800 border-blue-200',
    };
  };

  // Calculate project metrics for summary ribbon
  const metrics = useMemo(() => {
    const total = displayedProjects.length;
    const completed = displayedProjects.filter((p) => p.condition === 'Selesai').length;
    const blocked = displayedProjects.filter((p) => p.condition === 'Terhambat').length;
    const warning = displayedProjects.filter((p) => p.condition === 'Perlu Perhatian').length;
    const onTrack = total - completed - blocked - warning;
    const withDeps = displayedProjects.filter(
      (p) => p.dependsOnProjectId || (p.dependencies && p.dependencies.length > 0)
    ).length;

    return { total, completed, blocked, warning, onTrack, withDeps };
  }, [displayedProjects]);

  return (
    <div
      id="gantt-chart-container"
      className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col space-y-0"
    >
      {/* 1. Control & Action Bar */}
      <div className="p-4 bg-slate-900 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-black tracking-tight text-white">
                Diagram Gantt & Rantai Dependensi Proyek
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Live Timeline
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Pemantauan durasi pelaksanaan, ketergantungan prasyarat, dan milestone sub-tugas APRISE
            </p>
          </div>
        </div>

        {/* View Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Time Scale Zoom */}
          <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700 text-xs">
            <span className="text-[11px] font-medium text-slate-400 px-2">Skala:</span>
            <button
              id="btn-scale-days"
              onClick={() => setTimeScale('days')}
              className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-all ${
                timeScale === 'days' ? 'bg-slate-700 text-white shadow-2xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              Harian
            </button>
            <button
              id="btn-scale-weeks"
              onClick={() => setTimeScale('weeks')}
              className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-all ${
                timeScale === 'weeks' ? 'bg-slate-700 text-white shadow-2xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              Mingguan
            </button>
            <button
              id="btn-scale-months"
              onClick={() => setTimeScale('months')}
              className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-all ${
                timeScale === 'months' ? 'bg-slate-700 text-white shadow-2xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              Bulanan
            </button>
          </div>

          {/* Jump to Today Button */}
          <button
            id="btn-jump-today"
            onClick={scrollToToday}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 transition-colors"
          >
            <Calendar className="w-3.5 h-3.5 text-rose-400" />
            <span>Ke Hari Ini (27 Agu)</span>
          </button>

          {/* Expand / Collapse All */}
          <div className="flex items-center bg-slate-800 p-0.5 rounded-xl border border-slate-700 text-xs">
            <button
              onClick={expandAll}
              title="Buka seluruh rincian sub-tugas"
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={collapseAll}
              title="Tutup seluruh rincian sub-tugas"
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700"
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Filter Dependencies Only Toggle */}
          <button
            onClick={() => setShowOnlyWithDependencies(!showOnlyWithDependencies)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
              showOnlyWithDependencies
                ? 'bg-indigo-600 text-white border-indigo-500 shadow-xs'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
          >
            <LinkIcon className="w-3.5 h-3.5" />
            <span>Hanya Berantai ({metrics.withDeps})</span>
          </button>
        </div>
      </div>

      {/* 2. Summary Status Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-5 divide-x divide-y sm:divide-y-0 divide-slate-100 bg-slate-50 border-b border-slate-200 text-xs">
        <div className="p-3 text-center">
          <span className="text-[10px] text-slate-400 block font-medium">Total Proyek Timeline</span>
          <span className="font-extrabold text-slate-900 text-sm sm:text-base">{metrics.total}</span>
        </div>
        <div className="p-3 text-center">
          <span className="text-[10px] text-emerald-600 block font-medium">Sesuai Rencana / Selesai</span>
          <span className="font-extrabold text-emerald-700 text-sm sm:text-base">
            {metrics.completed + metrics.onTrack}
          </span>
        </div>
        <div className="p-3 text-center">
          <span className="text-[10px] text-amber-600 block font-medium">Perlu Perhatian</span>
          <span className="font-extrabold text-amber-700 text-sm sm:text-base">{metrics.warning}</span>
        </div>
        <div className="p-3 text-center">
          <span className="text-[10px] text-rose-600 block font-medium">Terhambat (Blocked)</span>
          <span className="font-extrabold text-rose-700 text-sm sm:text-base">{metrics.blocked}</span>
        </div>
        <div className="p-3 text-center col-span-2 sm:col-span-1">
          <span className="text-[10px] text-indigo-600 block font-medium">Rantai Ketergantungan</span>
          <span className="font-extrabold text-indigo-700 text-sm sm:text-base">{metrics.withDeps} Relasi</span>
        </div>
      </div>

      {/* 3. Main GANTT Interactive Layout (Split View: Left Sidebar + Right Canvas) */}
      <div className="flex flex-col lg:flex-row w-full overflow-hidden min-h-[480px]">
        {/* LEFT COLUMN: Project & Task Hierarchy List (Fixed 340px) */}
        <div className="w-full lg:w-80 lg:shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 z-10 flex flex-col">
          {/* Header */}
          <div className="h-16 px-4 bg-slate-100/90 border-b border-slate-200 flex items-center justify-between font-bold text-xs text-slate-700">
            <span>Daftar Proyek & Sub-Tugas</span>
            <span className="text-[10px] font-normal text-slate-400">
              {displayedProjects.length} Proyek Terdaftar
            </span>
          </div>

          {/* Rows */}
          <div className="divide-y divide-slate-100 flex-1 overflow-y-auto">
            {displayedProjects.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400 italic">
                Tidak ada proyek yang sesuai dengan kriteria filter.
              </div>
            ) : (
              displayedProjects.map((project) => {
                const isExpanded = !!expandedProjects[project.id];
                const projectTasks = tasks.filter((t) => t.projectId === project.id);
                const completedTasks = projectTasks.filter((t) => t.status === 'Selesai').length;
                const progressPct =
                  projectTasks.length > 0 ? Math.round((completedTasks / projectTasks.length) * 100) : 0;
                const hasDependency = !!project.dependsOnProjectId;
                const hasSuccessors = !!(project.dependencies && project.dependencies.length > 0);

                return (
                  <div key={project.id} className="group">
                    {/* Project Row Header */}
                    <div
                      className={`p-3 transition-colors flex items-start gap-2 hover:bg-slate-50 cursor-pointer ${
                        highlightDependencyId === project.id ? 'bg-indigo-50/80 ring-1 ring-indigo-300' : ''
                      }`}
                      onClick={() => onSelectProject(project.id)}
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleProjectExpand(project.id);
                        }}
                        className="mt-0.5 p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
                      >
                        {projectTasks.length > 0 ? (
                          isExpanded ? (
                            <ChevronDown className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5" />
                          )
                        ) : (
                          <div className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 truncate max-w-[130px]">
                            {project.businessName}
                          </span>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${
                              project.condition === 'Selesai'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : project.condition === 'Terhambat'
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : project.condition === 'Perlu Perhatian'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-blue-50 text-blue-700 border-blue-200'
                            }`}
                          >
                            {project.condition}
                          </span>
                        </div>

                        <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-900 truncate leading-snug">
                          {project.name}
                        </h4>

                        <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1">
                          <span className="truncate max-w-[100px]">{project.picName}</span>
                          <span className="font-mono font-bold text-slate-700">{progressPct}%</span>
                        </div>

                        {/* Dependency Pill if any */}
                        {(hasDependency || hasSuccessors) && (
                          <div className="mt-1.5 flex flex-wrap items-center gap-1">
                            {hasDependency && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedDependencyProject(project);
                                  setHighlightDependencyId(project.dependsOnProjectId || null);
                                }}
                                className="inline-flex items-center gap-1 text-[9px] font-semibold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100"
                              >
                                <LinkIcon className="w-2.5 h-2.5" />
                                <span>Prasyarat: {project.dependsOnProjectId}</span>
                              </button>
                            )}
                            {hasSuccessors && (
                              <span className="inline-flex items-center gap-1 text-[9px] font-semibold px-1.5 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">
                                <span>Dampak: {project.dependencies?.length} Proyek</span>
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Sub-Tasks List (Nested) */}
                    {isExpanded && projectTasks.length > 0 && (
                      <div className="bg-slate-50/80 divide-y divide-slate-100 border-t border-slate-100 pl-7">
                        {projectTasks.map((t) => {
                          const isOverdue =
                            t.status !== 'Selesai' && getOverdueDays(t.dueDate) > 0;
                          return (
                            <div
                              key={t.id}
                              className="p-2 pr-3 flex items-center justify-between text-[11px] text-slate-700 hover:bg-slate-100/70"
                            >
                              <div className="flex items-center gap-1.5 min-w-0 pr-2">
                                <div
                                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                    t.status === 'Selesai'
                                      ? 'bg-emerald-500'
                                      : t.status === 'Menunggu Verifikasi'
                                      ? 'bg-amber-500'
                                      : 'bg-blue-500'
                                  }`}
                                />
                                <span className="truncate">{t.name}</span>
                              </div>
                              <div className="shrink-0 flex items-center gap-1.5">
                                <span className="text-[9px] text-slate-500 font-mono">
                                  {formatDateShort(t.dueDate)}
                                </span>
                                {isOverdue && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" title="Terlambat" />
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive Gantt Canvas (Scrollable Horizontal Timeline) */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-x-auto overflow-y-auto bg-slate-50 relative min-w-0 select-none"
        >
          <div style={{ width: `${totalTimelineWidth}px` }} className="relative min-h-[480px] pb-10">
            {/* Timeline Header (2-tier: Months and Days/Weeks) */}
            <div className="sticky top-0 z-20 bg-slate-100 border-b border-slate-200 text-slate-700 shadow-2xs">
              {/* Tier 1: Months */}
              <div className="flex border-b border-slate-200 text-xs font-black uppercase tracking-wider text-slate-600">
                {allMonthsList.map((m) => (
                  <div
                    key={m.monthKey}
                    style={{ width: `${m.daysCount * dayWidth}px` }}
                    className="py-1 px-3 border-r border-slate-200 text-center truncate bg-slate-200/60"
                  >
                    {m.label}
                  </div>
                ))}
              </div>

              {/* Tier 2: Sub-units (Weeks or Days) */}
              <div className="flex text-[10px] font-bold text-slate-500 h-8 items-center">
                {timeScale === 'days'
                  ? allDaysList.map((d, idx) => {
                      const isToday = d.toISOString().split('T')[0] === TODAY_STR;
                      const isWeekend = d.getDay() === 0 || d.getDay() === 6;
                      return (
                        <div
                          key={idx}
                          style={{ width: `${dayWidth}px` }}
                          className={`h-full flex flex-col items-center justify-center border-r border-slate-200/70 shrink-0 ${
                            isToday
                              ? 'bg-rose-100 text-rose-800 font-black'
                              : isWeekend
                              ? 'bg-slate-200/40 text-slate-400'
                              : 'text-slate-600'
                          }`}
                        >
                          <span>{d.getDate()}</span>
                          <span className="text-[8px] font-normal leading-none">
                            {d.toLocaleDateString('id-ID', { weekday: 'narrow' })}
                          </span>
                        </div>
                      );
                    })
                  : allWeeksList.map((w, idx) => (
                      <div
                        key={idx}
                        style={{ width: `${w.daysCount * dayWidth}px` }}
                        className="h-full px-1 border-r border-slate-200/80 flex items-center justify-center text-center truncate font-semibold"
                      >
                        {w.label}
                      </div>
                    ))}
              </div>
            </div>

            {/* Grid Background Lines (Vertical columns for days/weeks) */}
            <div className="absolute top-16 bottom-0 left-0 right-0 flex pointer-events-none">
              {allDaysList.map((d, idx) => {
                const isWeekend = d.getDay() === 0 || d.getDay() === 6;
                return (
                  <div
                    key={idx}
                    style={{ width: `${dayWidth}px` }}
                    className={`h-full border-r border-slate-200/40 shrink-0 ${
                      isWeekend ? 'bg-slate-100/50' : ''
                    }`}
                  />
                );
              })}
            </div>

            {/* "TODAY" Vertical Marker Line */}
            <div
              ref={todayMarkerRef}
              style={{ left: `${todayX}px` }}
              className="absolute top-0 bottom-0 z-30 pointer-events-none flex flex-col items-center"
            >
              <div className="sticky top-0 mt-0.5 z-40 bg-rose-600 text-white font-black text-[9px] px-2 py-0.5 rounded-full shadow-md whitespace-nowrap uppercase tracking-wider flex items-center gap-1 ring-2 ring-white">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping inline-block" />
                Hari Ini: 27 Agu 2026
              </div>
              <div className="w-0.5 h-full bg-rose-500/80 shadow-xs border-r border-dashed border-rose-300" />
            </div>

            {/* SVG Overlay for Dependency Connector Curves */}
            <svg
              className="absolute top-16 left-0 w-full h-full pointer-events-none z-10"
              style={{ width: `${totalTimelineWidth}px` }}
            >
              <defs>
                <marker
                  id="arrow-dependency"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#6366f1" />
                </marker>
                <marker
                  id="arrow-highlight"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="7"
                  markerHeight="7"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444" />
                </marker>
              </defs>

              {/* Connect predecessor projects to dependent projects */}
              {displayedProjects.map((project, pIdx) => {
                if (!project.dependsOnProjectId) return null;
                const predIndex = displayedProjects.findIndex((p) => p.id === project.dependsOnProjectId);
                if (predIndex === -1) return null;

                const pred = displayedProjects[predIndex];
                const predEndX = getXFromDate(pred.endDate);
                const succStartX = getXFromDate(project.startDate);

                // Approximate Y positions: header (16px) + each row height
                // Note: Each project row ~76px if closed, plus nested tasks if open
                // For a robust SVG flow, we render clean connector curves:
                const fromY = predIndex * 78 + 38;
                const toY = pIdx * 78 + 38;
                const isSelected =
                  selectedDependencyProject?.id === project.id ||
                  highlightDependencyId === project.dependsOnProjectId;

                const controlX = (predEndX + succStartX) / 2;

                return (
                  <g key={`dep-line-${pred.id}-${project.id}`}>
                    <path
                      d={`M ${predEndX} ${fromY} C ${controlX} ${fromY}, ${controlX} ${toY}, ${succStartX} ${toY}`}
                      fill="none"
                      stroke={isSelected ? '#ef4444' : '#6366f1'}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                      strokeDasharray={isSelected ? 'none' : '4,3'}
                      markerEnd={isSelected ? 'url(#arrow-highlight)' : 'url(#arrow-dependency)'}
                      opacity={isSelected ? 1 : 0.65}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Project & Task Gantt Rows */}
            <div className="pt-2 divide-y divide-slate-100">
              {displayedProjects.map((project) => {
                const isExpanded = !!expandedProjects[project.id];
                const projectTasks = tasks.filter((t) => t.projectId === project.id);
                const completedTasks = projectTasks.filter((t) => t.status === 'Selesai').length;
                const progressPct =
                  projectTasks.length > 0 ? Math.round((completedTasks / projectTasks.length) * 100) : 0;

                const startX = getXFromDate(project.startDate);
                const barWidth = getWidthBetweenDates(project.startDate, project.endDate);
                const colors = getConditionColor(project.condition, project.managerAssessment);

                const isBlocked = project.condition === 'Terhambat';
                const isWarning = project.condition === 'Perlu Perhatian';

                return (
                  <div key={`gantt-row-${project.id}`} className="py-2.5 relative group">
                    {/* Main Project Bar */}
                    <div className="h-12 relative flex items-center">
                      <div
                        onClick={() => onSelectProject(project.id)}
                        style={{
                          left: `${startX}px`,
                          width: `${Math.max(barWidth, 60)}px`,
                        }}
                        className={`absolute h-9 rounded-xl shadow-xs cursor-pointer border transition-all hover:scale-y-105 hover:shadow-md flex items-center px-3 justify-between overflow-hidden bg-gradient-to-r ${colors.gradient} ${colors.border} text-white`}
                        title={`${project.name}\n${project.businessName}\n${formatDateShort(
                          project.startDate
                        )} s/d ${formatDateShort(project.endDate)} (${progressPct}% Selesai)`}
                      >
                        {/* Progress Fill Background Overlay */}
                        <div
                          className="absolute inset-y-0 left-0 bg-black/20 pointer-events-none"
                          style={{ width: `${progressPct}%` }}
                        />

                        {/* Text Inside Bar */}
                        <div className="relative z-10 flex items-center gap-2 truncate">
                          <FolderKanban className="w-3.5 h-3.5 shrink-0 opacity-80" />
                          <span className="text-xs font-bold truncate leading-none">
                            {project.name}
                          </span>
                        </div>

                        <div className="relative z-10 flex items-center gap-2 shrink-0">
                          <span className="text-[10px] font-extrabold bg-black/30 px-1.5 py-0.5 rounded">
                            {progressPct}%
                          </span>
                        </div>
                      </div>

                      {/* Milestone / Deliverable markers if any */}
                      {project.deliverables &&
                        project.deliverables.map((deliv, dIdx) => {
                          if (!deliv.dueDate) return null;
                          const delivX = getXFromDate(deliv.dueDate);
                          return (
                            <div
                              key={dIdx}
                              style={{ left: `${delivX}px` }}
                              className="absolute top-1 z-20 -translate-x-1/2 flex flex-col items-center group/deliv pointer-events-auto"
                              title={`Milestone: ${deliv.title} (${formatDateShort(deliv.dueDate)})`}
                            >
                              <div
                                className={`w-3 h-3 rotate-45 border border-white shadow-xs ${
                                  deliv.isCompleted ? 'bg-emerald-400' : 'bg-amber-400'
                                }`}
                              />
                            </div>
                          );
                        })}
                    </div>

                    {/* Sub-Tasks Gantt Bars (Rendered when row is expanded) */}
                    {isExpanded && projectTasks.length > 0 && (
                      <div className="pt-1 pb-2 space-y-1.5 border-t border-slate-100/60 mt-1">
                        {projectTasks.map((t) => {
                          const taskStart = t.startDate || project.startDate;
                          const taskStartX = getXFromDate(taskStart);
                          const taskWidth = getWidthBetweenDates(taskStart, t.dueDate);
                          const isDone = t.status === 'Selesai';
                          const isOverdue = !isDone && getOverdueDays(t.dueDate) > 0;

                          return (
                            <div key={`task-bar-${t.id}`} className="h-7 relative flex items-center">
                              <div
                                style={{
                                  left: `${taskStartX}px`,
                                  width: `${Math.max(taskWidth, 40)}px`,
                                }}
                                className={`absolute h-5 rounded-lg shadow-2xs flex items-center px-2 justify-between text-[10px] font-bold border transition-all ${
                                  isDone
                                    ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                                    : isOverdue
                                    ? 'bg-rose-100 border-rose-300 text-rose-900'
                                    : 'bg-indigo-100 border-indigo-300 text-indigo-900'
                                }`}
                                title={`${t.name} (${t.picName}) - Batas: ${formatDateShort(t.dueDate)}`}
                              >
                                <span className="truncate pr-1">{t.name}</span>
                                <span className="text-[9px] opacity-75 shrink-0 font-mono">
                                  {t.picName.split(' ')[0]}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Dependency Detail Drawer / Inspector (when user clicks on a dependency) */}
      {selectedDependencyProject && (
        <div className="p-4 bg-indigo-950 text-white border-t border-indigo-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/30 text-indigo-300">
              <LinkIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/40 text-indigo-200">
                  Analisis Rantai Ketergantungan
                </span>
                <span className="text-xs text-indigo-300">
                  {selectedDependencyProject.name}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Proyek ini mensyaratkan penyelesaian: <strong>{selectedDependencyProject.dependsOnProjectName || selectedDependencyProject.dependsOnProjectId}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            <button
              onClick={() => {
                if (selectedDependencyProject.dependsOnProjectId) {
                  onSelectProject(selectedDependencyProject.dependsOnProjectId);
                }
              }}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <span>Buka Proyek Pendahulu</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                setSelectedDependencyProject(null);
                setHighlightDependencyId(null);
              }}
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs"
            >
              ✕ Tutup
            </button>
          </div>
        </div>
      )}

      {/* 5. GANTT Chart Legend */}
      <div className="p-3 bg-slate-100/90 border-t border-slate-200 text-xs flex flex-wrap items-center justify-between gap-3 text-slate-600">
        <div className="flex flex-wrap items-center gap-3 text-[11px]">
          <span className="font-bold text-slate-700">Keterangan:</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-blue-500 inline-block" /> Berjalan
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> Selesai (100%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-amber-500 inline-block" /> Perlu Perhatian
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-rose-500 inline-block" /> Terhambat (Kritis)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rotate-45 bg-amber-400 border border-white shadow-2xs inline-block" /> Milestone
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-rose-500 inline-block" /> Garis Hari Ini
          </span>
        </div>

        <div className="text-[11px] text-slate-500">
          💡 Klik pada batang proyek untuk membuka detail lengkap dan penugasan PIC
        </div>
      </div>
    </div>
  );
};
