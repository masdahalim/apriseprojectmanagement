import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Filter,
  Building2,
  CheckSquare,
  Compass,
  FolderKanban,
  ListTodo,
  FileCheck2,
  Clock,
  User,
  AlertTriangle,
  CheckCircle2,
  Calendar as CalendarIcon,
  Eye,
  AlertOctagon,
  Sparkles,
  ArrowRight,
  Layers,
  List,
  Grid
} from 'lucide-react';
import { formatDateIndo, formatDateShort, getOverdueDays } from '../../utils/formatters';
import { TaskDetailModal } from '../tasks/TaskDetailModal';
import { VisitDetailModal } from '../visits/VisitDetailModal';
import { ProjectDetailModal } from '../projects/ProjectDetailModal';
import { OwnerDecisionDetailModal } from '../owner-decisions/OwnerDecisionDetailModal';

export type CalendarViewMode = 'month' | 'week' | 'agenda';
export type EventTypeFilter = 'all' | 'task' | 'visit' | 'project' | 'action_plan' | 'decision';

interface UnifiedCalendarEvent {
  id: string;
  type: 'task' | 'visit' | 'project' | 'action_plan' | 'decision';
  dateStr: string; // YYYY-MM-DD
  title: string;
  businessId: string;
  businessName: string;
  picName: string;
  status: string;
  priority?: string;
  isOverdue?: boolean;
  progress?: number;
  originalItem: any;
}

export const CalendarView: React.FC = () => {
  const {
    tasks,
    visits,
    projects,
    actionPlans,
    decisions,
    businesses,
    selectedTaskId,
    setSelectedTaskId,
    selectedVisitId,
    setSelectedVisitId,
    selectedProjectId,
    setSelectedProjectId,
    selectedDecisionId,
    setSelectedDecisionId,
    navigateTo,
    openFormModal,
  } = useApp();

  // Current calendar pivot date (defaults to August 2026 as current reference)
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2026, 7, 27)); // Aug 27, 2026
  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');
  const [selectedDateStr, setSelectedDateStr] = useState<string>('2026-08-27');
  const [filterBiz, setFilterBiz] = useState<string>('ALL');
  const [filterType, setFilterType] = useState<EventTypeFilter>('all');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // ----------------------------------------------------
  // Aggregate all events across system into unified list
  // ----------------------------------------------------
  const allEvents: UnifiedCalendarEvent[] = useMemo(() => {
    const list: UnifiedCalendarEvent[] = [];

    // 1. Tasks (Due Date)
    tasks.forEach((t) => {
      if (!t.dueDate) return;
      const datePart = t.dueDate.split('T')[0];
      const isOverdue = t.status !== 'Selesai' && getOverdueDays(t.dueDate) > 0;
      list.push({
        id: `task-${t.id}`,
        type: 'task',
        dateStr: datePart,
        title: t.name,
        businessId: t.businessId,
        businessName: t.businessName,
        picName: t.picName,
        status: t.status,
        priority: t.priority,
        isOverdue,
        progress: t.progress,
        originalItem: t,
      });
    });

    // 2. Visits (Visit Date)
    visits.forEach((v) => {
      if (!v.date) return;
      const datePart = v.date.split('T')[0];
      list.push({
        id: `visit-${v.id}`,
        type: 'visit',
        dateStr: datePart,
        title: `Kunjungan Lapangan: ${v.purpose}`,
        businessId: v.businessId,
        businessName: v.businessName,
        picName: v.visitorName || 'Manajer Operasional',
        status: 'Selesai Dikunjungi',
        priority: 'Normal',
        originalItem: v,
      });
    });

    // 3. Projects (Target End Date)
    projects.forEach((p) => {
      if (p.endDate) {
        const datePart = p.endDate.split('T')[0];
        list.push({
          id: `project-${p.id}`,
          type: 'project',
          dateStr: datePart,
          title: `Deadline Proyek: ${p.name}`,
          businessId: p.businessId,
          businessName: p.businessName,
          picName: p.picName,
          status: p.currentStage,
          priority: p.condition === 'Terhambat' ? 'Kritis' : 'Normal',
          progress: p.progress,
          originalItem: p,
        });
      }
    });

    // 4. Action Plans (Due Date)
    actionPlans.forEach((ap) => {
      if (!ap.dueDate) return;
      const datePart = ap.dueDate.split('T')[0];
      list.push({
        id: `ap-${ap.id}`,
        type: 'action_plan',
        dateStr: datePart,
        title: `Aksi Perbaikan: ${ap.correctiveAction || ap.finding}`,
        businessId: ap.businessId,
        businessName: ap.businessName,
        picName: ap.picName,
        status: ap.status,
        priority: 'Mendesak',
        originalItem: ap,
      });
    });

    // 5. Decisions (Required / Created Date)
    decisions.forEach((d) => {
      const rawDate = d.requiredDate || d.createdAt;
      if (!rawDate) return;
      const datePart = rawDate.split('T')[0];
      list.push({
        id: `dec-${d.id}`,
        type: 'decision',
        dateStr: datePart,
        title: `Keputusan Owner: ${d.title}`,
        businessId: d.businessId,
        businessName: d.businessName,
        picName: 'Manajer Operasional',
        status: d.status,
        priority: d.urgency,
        originalItem: d,
      });
    });

    return list;
  }, [tasks, visits, projects, actionPlans, decisions]);

  // Filtered events
  const filteredEvents = useMemo(() => {
    return allEvents.filter((ev) => {
      if (filterBiz !== 'ALL' && ev.businessId !== filterBiz) return false;
      if (filterType !== 'all' && ev.type !== filterType) return false;
      if (filterStatus === 'overdue' && !ev.isOverdue) return false;
      if (filterStatus === 'completed' && ev.status !== 'Selesai') return false;
      if (filterStatus === 'pending' && (ev.status === 'Selesai' || ev.isOverdue)) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          ev.title.toLowerCase().includes(q) ||
          ev.businessName.toLowerCase().includes(q) ||
          ev.picName.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [allEvents, filterBiz, filterType, filterStatus, searchQuery]);

  // Group events by date string (YYYY-MM-DD)
  const eventsByDate = useMemo(() => {
    const map = new Map<string, UnifiedCalendarEvent[]>();
    filteredEvents.forEach((ev) => {
      const existing = map.get(ev.dateStr) || [];
      existing.push(ev);
      map.set(ev.dateStr, existing);
    });
    return map;
  }, [filteredEvents]);

  // Month navigation helpers
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const handlePrev = () => {
    if (viewMode === 'month') {
      setCurrentDate(new Date(year, month - 1, 1));
    } else if (viewMode === 'week') {
      const newDate = new Date(currentDate);
      newDate.setDate(newDate.getDate() - 7);
      setCurrentDate(newDate);
    }
  };

  const handleNext = () => {
    if (viewMode === 'month') {
      setCurrentDate(new Date(year, month + 1, 1));
    } else if (viewMode === 'week') {
      const newDate = new Date(currentDate);
      newDate.setDate(newDate.getDate() + 7);
      setCurrentDate(newDate);
    }
  };

  const handleToday = () => {
    const today = new Date(2026, 7, 27); // Standardized to Aug 27, 2026
    setCurrentDate(today);
    setSelectedDateStr('2026-08-27');
  };

  // Month Grid Calculation
  const monthGridDays = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    // Monday as first day of week (0=Mon, 6=Sun)
    let startDayOfWeek = firstDayOfMonth.getDay() - 1;
    if (startDayOfWeek === -1) startDayOfWeek = 6;

    const days: { date: Date; dateStr: string; isCurrentMonth: boolean }[] = [];

    // Previous month filler days
    for (let i = startDayOfWeek; i > 0; i--) {
      const d = new Date(year, month, 1 - i);
      const str = d.toISOString().split('T')[0];
      days.push({ date: d, dateStr: str, isCurrentMonth: false });
    }

    // Current month days
    for (let d = 1; d <= lastDayOfMonth.getDate(); d++) {
      const current = new Date(year, month, d);
      // Format manual YYYY-MM-DD to avoid timezone shifts
      const mm = (month + 1).toString().padStart(2, '0');
      const dd = d.toString().padStart(2, '0');
      const str = `${year}-${mm}-${dd}`;
      days.push({ date: current, dateStr: str, isCurrentMonth: true });
    }

    // Next month filler days to complete grid (multiples of 7)
    const remainingDays = 7 - (days.length % 7);
    if (remainingDays < 7) {
      for (let i = 1; i <= remainingDays; i++) {
        const d = new Date(year, month + 1, i);
        const mm = (month + 2 > 12 ? 1 : month + 2).toString().padStart(2, '0');
        const nextYear = month + 2 > 12 ? year + 1 : year;
        const dd = i.toString().padStart(2, '0');
        const str = `${nextYear}-${mm}-${dd}`;
        days.push({ date: d, dateStr: str, isCurrentMonth: false });
      }
    }

    return days;
  }, [year, month]);

  // Week View Days Calculation
  const weekViewDays = useMemo(() => {
    const currentDay = currentDate.getDay();
    // Monday as starting day
    const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;
    const monday = new Date(currentDate);
    monday.setDate(currentDate.getDate() + diffToMonday);

    const days: { date: Date; dateStr: string }[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const y = d.getFullYear();
      const m = (d.getMonth() + 1).toString().padStart(2, '0');
      const dayNum = d.getDate().toString().padStart(2, '0');
      days.push({
        date: d,
        dateStr: `${y}-${m}-${dayNum}`,
      });
    }
    return days;
  }, [currentDate]);

  // Events for selected day (in side inspector)
  const selectedDayEvents = useMemo(() => {
    return eventsByDate.get(selectedDateStr) || [];
  }, [eventsByDate, selectedDateStr]);

  // Key metrics for the current visible month/range
  const metrics = useMemo(() => {
    const currentMonthPrefix = `${year}-${(month + 1).toString().padStart(2, '0')}`;
    const thisMonthEvents = allEvents.filter((e) => e.dateStr.startsWith(currentMonthPrefix));

    return {
      totalThisMonth: thisMonthEvents.length,
      visitsCount: thisMonthEvents.filter((e) => e.type === 'visit').length,
      overdueTasksCount: allEvents.filter((e) => e.type === 'task' && e.isOverdue).length,
      tasksDueSoon: allEvents.filter((e) => {
        if (e.type !== 'task' || e.status === 'Selesai') return false;
        const overdue = getOverdueDays(e.dateStr);
        return overdue <= 0; // Not overdue yet
      }).length,
    };
  }, [allEvents, year, month]);

  // Click on single event handler
  const handleEventClick = (e: React.MouseEvent, ev: UnifiedCalendarEvent) => {
    e.stopPropagation();
    if (ev.type === 'task') {
      setSelectedTaskId(ev.originalItem.id);
    } else if (ev.type === 'visit') {
      setSelectedVisitId(ev.originalItem.id);
    } else if (ev.type === 'project') {
      setSelectedProjectId(ev.originalItem.id);
    } else if (ev.type === 'decision') {
      setSelectedDecisionId(ev.originalItem.id);
    } else if (ev.type === 'action_plan') {
      navigateTo('action-plans');
    }
  };

  const getEventBadgeClass = (ev: UnifiedCalendarEvent) => {
    if (ev.isOverdue) {
      return 'bg-rose-100 text-rose-800 border-rose-200 hover:bg-rose-200';
    }
    if (ev.status === 'Selesai') {
      return 'bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-200';
    }

    switch (ev.type) {
      case 'visit':
        return 'bg-teal-100 text-teal-800 border-teal-200 hover:bg-teal-200';
      case 'project':
        return 'bg-purple-100 text-purple-800 border-purple-200 hover:bg-purple-200';
      case 'action_plan':
        return 'bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-200';
      case 'decision':
        return 'bg-cyan-100 text-cyan-800 border-cyan-200 hover:bg-cyan-200';
      default:
        return 'bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-200';
    }
  };

  const getEventIcon = (type: UnifiedCalendarEvent['type']) => {
    switch (type) {
      case 'visit':
        return <Compass className="w-3 h-3 shrink-0" />;
      case 'project':
        return <FolderKanban className="w-3 h-3 shrink-0" />;
      case 'action_plan':
        return <ListTodo className="w-3 h-3 shrink-0" />;
      case 'decision':
        return <FileCheck2 className="w-3 h-3 shrink-0" />;
      default:
        return <CheckSquare className="w-3 h-3 shrink-0" />;
    }
  };

  const monthNamesIndo = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  return (
    <div id="calendar-view" className="space-y-6 pb-12">
      {/* Top Header & Action Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <CalendarDays className="w-7 h-7 text-emerald-600" />
              <span>Kalender & Jadwal Operasional</span>
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
              {filteredEvents.length} Agenda
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Pantau tenggat tugas, jadwal inspeksi lapangan, milestone proyek, dan aksi perbaikan unit bisnis APRISE.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            id="btn-calendar-add-visit"
            onClick={() => openFormModal('visit')}
            className="flex items-center gap-1.5 px-3 py-2 bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all"
          >
            <Compass className="w-4 h-4" />
            <span>+ Jadwalkan Kunjungan</span>
          </button>

          <button
            id="btn-calendar-add-task"
            onClick={() => openFormModal('task')}
            className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>+ Tambah Tugas</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Ribbon */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium leading-none">Agenda Bulan Ini</p>
            <p className="text-lg sm:text-xl font-black text-slate-900 mt-1">{metrics.totalThisMonth}</p>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 shrink-0">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium leading-none">Kunjungan Lapangan</p>
            <p className="text-lg sm:text-xl font-black text-slate-900 mt-1">{metrics.visitsCount}</p>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium leading-none">Tugas Berjalan</p>
            <p className="text-lg sm:text-xl font-black text-slate-900 mt-1">{metrics.tasksDueSoon}</p>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-rose-200 bg-rose-50/40 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
            <AlertOctagon className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-rose-700 font-semibold leading-none">Tugas Terlambat</p>
            <p className="text-lg sm:text-xl font-black text-rose-900 mt-1">{metrics.overdueTasksCount}</p>
          </div>
        </div>
      </div>

      {/* Filter and Navigation Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        {/* Row 1: Month navigation + View switch */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <button
              onClick={handleToday}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 text-xs font-bold rounded-lg transition-colors"
            >
              Hari Ini
            </button>
            <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
              <button
                onClick={handlePrev}
                className="p-1 hover:bg-white rounded-md text-slate-600 transition-colors"
                title="Bulan/Minggu Sebelumnya"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNext}
                className="p-1 hover:bg-white rounded-md text-slate-600 transition-colors"
                title="Bulan/Minggu Berikutnya"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 ml-1">
              {monthNamesIndo[month]} {year}
            </h2>
          </div>

          {/* View Switcher: Bulan / Minggu / Agenda */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 self-start sm:self-auto">
            <button
              onClick={() => setViewMode('month')}
              className={`flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                viewMode === 'month'
                  ? 'bg-white text-emerald-800 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Bulan</span>
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={`flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                viewMode === 'week'
                  ? 'bg-white text-emerald-800 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Minggu</span>
            </button>
            <button
              onClick={() => setViewMode('agenda')}
              className={`flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                viewMode === 'agenda'
                  ? 'bg-white text-emerald-800 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Agenda</span>
            </button>
          </div>
        </div>

        {/* Row 2: Search and Category Filter Chips */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 custom-scrollbar text-xs">
            <span className="text-slate-400 font-medium shrink-0 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> Filter:
            </span>
            <button
              onClick={() => setFilterType('all')}
              className={`px-2.5 py-1 rounded-lg font-bold shrink-0 transition-all ${
                filterType === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Semua ({allEvents.length})
            </button>
            <button
              onClick={() => setFilterType('task')}
              className={`px-2.5 py-1 rounded-lg font-bold shrink-0 flex items-center gap-1 transition-all ${
                filterType === 'task'
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'
              }`}
            >
              <CheckSquare className="w-3 h-3" />
              Tugas ({allEvents.filter((e) => e.type === 'task').length})
            </button>
            <button
              onClick={() => setFilterType('visit')}
              className={`px-2.5 py-1 rounded-lg font-bold shrink-0 flex items-center gap-1 transition-all ${
                filterType === 'visit'
                  ? 'bg-teal-600 text-white'
                  : 'bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200'
              }`}
            >
              <Compass className="w-3 h-3" />
              Kunjungan ({allEvents.filter((e) => e.type === 'visit').length})
            </button>
            <button
              onClick={() => setFilterType('project')}
              className={`px-2.5 py-1 rounded-lg font-bold shrink-0 flex items-center gap-1 transition-all ${
                filterType === 'project'
                  ? 'bg-purple-600 text-white'
                  : 'bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200'
              }`}
            >
              <FolderKanban className="w-3 h-3" />
              Proyek ({allEvents.filter((e) => e.type === 'project').length})
            </button>
            <button
              onClick={() => setFilterType('action_plan')}
              className={`px-2.5 py-1 rounded-lg font-bold shrink-0 flex items-center gap-1 transition-all ${
                filterType === 'action_plan'
                  ? 'bg-amber-600 text-white'
                  : 'bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200'
              }`}
            >
              <ListTodo className="w-3 h-3" />
              Tindakan ({allEvents.filter((e) => e.type === 'action_plan').length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Unit Bisnis Selector */}
            <select
              value={filterBiz}
              onChange={(e) => setFilterBiz(e.target.value)}
              className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 outline-hidden"
            >
              <option value="ALL">Semua Bisnis ({businesses.length})</option>
              {businesses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>

            {/* Quick search input */}
            <div className="relative min-w-[140px] sm:min-w-[180px]">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Cari agenda/PIC..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 outline-hidden"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Calendar Layout: Grid + Side Day Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left/Center Area (Calendar Grid / Week / Agenda) */}
        <div className="lg:col-span-8 space-y-4">
          {/* ========================================================================= */}
          {/* 1. MONTH VIEW */}
          {/* ========================================================================= */}
          {viewMode === 'month' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              {/* Day of Week Headers */}
              <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/80 text-center text-xs font-bold text-slate-600 py-2.5">
                <span>Sen</span>
                <span>Sel</span>
                <span>Rab</span>
                <span>Kam</span>
                <span>Jum</span>
                <span className="text-amber-700">Sab</span>
                <span className="text-rose-700">Min</span>
              </div>

              {/* Date Cells Grid */}
              <div className="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-slate-100 border-b border-slate-200">
                {monthGridDays.map((dayItem) => {
                  const dayEvents = eventsByDate.get(dayItem.dateStr) || [];
                  const isSelected = selectedDateStr === dayItem.dateStr;
                  const isTodayDate = dayItem.dateStr === '2026-08-27';
                  const isWeekend = dayItem.date.getDay() === 0 || dayItem.date.getDay() === 6;

                  return (
                    <div
                      key={dayItem.dateStr}
                      onClick={() => setSelectedDateStr(dayItem.dateStr)}
                      className={`min-h-[90px] sm:min-h-[105px] p-1.5 sm:p-2 transition-all cursor-pointer flex flex-col justify-between ${
                        !dayItem.isCurrentMonth
                          ? 'bg-slate-50/50 text-slate-400'
                          : isWeekend
                          ? 'bg-slate-50/30'
                          : 'bg-white'
                      } ${
                        isSelected
                          ? 'ring-2 ring-emerald-500 bg-emerald-50/30 z-10'
                          : 'hover:bg-slate-50'
                      }`}
                    >
                      {/* Cell Header: Day Number */}
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={`text-xs font-bold inline-flex items-center justify-center w-6 h-6 rounded-full ${
                            isTodayDate
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : isSelected
                              ? 'bg-slate-900 text-white'
                              : !dayItem.isCurrentMonth
                              ? 'text-slate-300'
                              : 'text-slate-700'
                          }`}
                        >
                          {dayItem.date.getDate()}
                        </span>

                        {dayEvents.length > 0 && (
                          <span className="text-[10px] font-bold text-slate-400 px-1">
                            {dayEvents.length}
                          </span>
                        )}
                      </div>

                      {/* Event Pill Stack (Max 3 visible) */}
                      <div className="space-y-1 overflow-hidden flex-1">
                        {dayEvents.slice(0, 3).map((ev) => (
                          <div
                            key={ev.id}
                            onClick={(e) => handleEventClick(e, ev)}
                            title={`${ev.title} (${ev.businessName} - ${ev.picName})`}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 border truncate transition-all ${getEventBadgeClass(
                              ev
                            )}`}
                          >
                            {getEventIcon(ev.type)}
                            <span className="truncate">{ev.title}</span>
                          </div>
                        ))}

                        {dayEvents.length > 3 && (
                          <div className="text-[9px] font-bold text-slate-500 pl-1">
                            +{dayEvents.length - 3} lainnya...
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 2. WEEK VIEW */}
          {/* ========================================================================= */}
          {viewMode === 'week' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="grid grid-cols-7 divide-x divide-slate-200">
                {weekViewDays.map((dayItem) => {
                  const dayEvents = eventsByDate.get(dayItem.dateStr) || [];
                  const isSelected = selectedDateStr === dayItem.dateStr;
                  const isTodayDate = dayItem.dateStr === '2026-08-27';
                  const dayName = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'][dayItem.date.getDay()];

                  return (
                    <div
                      key={dayItem.dateStr}
                      onClick={() => setSelectedDateStr(dayItem.dateStr)}
                      className={`min-h-[350px] p-2 flex flex-col cursor-pointer transition-all ${
                        isSelected ? 'bg-emerald-50/40 ring-1 ring-emerald-500' : 'hover:bg-slate-50'
                      }`}
                    >
                      {/* Day Header */}
                      <div
                        className={`text-center pb-2 mb-2 border-b ${
                          isTodayDate ? 'border-emerald-300' : 'border-slate-100'
                        }`}
                      >
                        <p className="text-[11px] font-semibold text-slate-500">{dayName}</p>
                        <p
                          className={`text-sm font-black mt-0.5 inline-flex items-center justify-center w-7 h-7 rounded-full ${
                            isTodayDate ? 'bg-emerald-600 text-white' : 'text-slate-800'
                          }`}
                        >
                          {dayItem.date.getDate()}
                        </p>
                      </div>

                      {/* Day Events Column */}
                      <div className="space-y-1.5 flex-1">
                        {dayEvents.length === 0 ? (
                          <p className="text-[10px] text-slate-300 text-center py-4">Kosong</p>
                        ) : (
                          dayEvents.map((ev) => (
                            <div
                              key={ev.id}
                              onClick={(e) => handleEventClick(e, ev)}
                              className={`p-1.5 rounded-lg border text-[11px] font-medium transition-all ${getEventBadgeClass(
                                ev
                              )}`}
                            >
                              <div className="flex items-center gap-1 font-bold text-[10px] mb-0.5">
                                {getEventIcon(ev.type)}
                                <span className="truncate">{ev.businessName}</span>
                              </div>
                              <p className="line-clamp-2 leading-tight">{ev.title}</p>
                              <div className="flex items-center justify-between text-[9px] mt-1 text-slate-500">
                                <span>{ev.picName}</span>
                                {ev.isOverdue && <span className="text-rose-600 font-bold">Terlambat!</span>}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 3. AGENDA VIEW (List View) */}
          {/* ========================================================================= */}
          {viewMode === 'agenda' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
              <h3 className="font-bold text-slate-900 text-base">Daftar Agenda & Tenggat Terdekat</h3>

              {filteredEvents.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <CalendarDays className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                  <p className="font-medium text-sm">Tidak ada agenda sesuai filter.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredEvents
                    .sort((a, b) => a.dateStr.localeCompare(b.dateStr))
                    .map((ev) => {
                      const isOverdue = ev.isOverdue;
                      return (
                        <div
                          key={ev.id}
                          onClick={() => {
                            setSelectedDateStr(ev.dateStr);
                            if (ev.type === 'task') setSelectedTaskId(ev.originalItem.id);
                            else if (ev.type === 'visit') setSelectedVisitId(ev.originalItem.id);
                            else if (ev.type === 'project') setSelectedProjectId(ev.originalItem.id);
                          }}
                          className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer transition-all hover:shadow-xs ${
                            isOverdue
                              ? 'bg-rose-50/40 border-rose-200 hover:border-rose-300'
                              : ev.status === 'Selesai'
                              ? 'bg-emerald-50/30 border-emerald-200 hover:border-emerald-300'
                              : 'bg-slate-50/50 border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                                ev.type === 'visit'
                                  ? 'bg-teal-100 text-teal-700'
                                  : ev.type === 'project'
                                  ? 'bg-purple-100 text-purple-700'
                                  : isOverdue
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-blue-100 text-blue-700'
                              }`}
                            >
                              {getEventIcon(ev.type)}
                            </div>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-bold text-slate-800">{ev.businessName}</span>
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                    isOverdue
                                      ? 'bg-rose-600 text-white'
                                      : ev.status === 'Selesai'
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-200 text-slate-700'
                                  }`}
                                >
                                  {isOverdue ? 'Terlambat' : ev.status}
                                </span>
                              </div>
                              <p className="font-bold text-slate-900 text-sm mt-0.5">{ev.title}</p>
                              <p className="text-xs text-slate-500 mt-0.5">
                                PIC: <span className="font-medium text-slate-700">{ev.picName}</span>
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-3 text-right">
                            <div>
                              <p className="text-xs font-extrabold text-slate-900">
                                {formatDateShort(ev.dateStr)}
                              </p>
                              <p className="text-[10px] text-slate-400 capitalize">{ev.type.replace('_', ' ')}</p>
                            </div>
                            <button className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-white rounded-lg transition-colors">
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Side: Selected Date Inspector */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4 sticky top-20">
            {/* Header of Inspector */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Agenda Tanggal Terpilih
                </p>
                <h3 className="text-base font-extrabold text-slate-900">
                  {formatDateIndo(selectedDateStr)}
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-800">
                {selectedDayEvents.length} Item
              </span>
            </div>

            {/* Quick Actions for Selected Date */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => openFormModal('task')}
                className="flex-1 py-1.5 px-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-xs font-bold border border-emerald-200 transition-colors text-center"
              >
                + Tugas di Tanggal Ini
              </button>
              <button
                onClick={() => openFormModal('visit')}
                className="flex-1 py-1.5 px-2.5 bg-teal-50 hover:bg-teal-100 text-teal-800 rounded-lg text-xs font-bold border border-teal-200 transition-colors text-center"
              >
                + Kunjungan Lapangan
              </button>
            </div>

            {/* Events List for Selected Day */}
            {selectedDayEvents.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <CalendarIcon className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                <p className="text-xs font-medium">Tidak ada agenda atau tenggat waktu di tanggal ini.</p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1 custom-scrollbar">
                {selectedDayEvents.map((ev) => {
                  const isOverdue = ev.isOverdue;
                  return (
                    <div
                      key={ev.id}
                      onClick={(e) => handleEventClick(e, ev)}
                      className={`p-3 rounded-xl border text-xs transition-all cursor-pointer hover:shadow-xs group ${
                        isOverdue
                          ? 'bg-rose-50/60 border-rose-200 hover:border-rose-300'
                          : ev.status === 'Selesai'
                          ? 'bg-emerald-50/40 border-emerald-200 hover:border-emerald-300'
                          : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-extrabold text-slate-900 truncate">{ev.businessName}</span>
                        <span
                          className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                            isOverdue
                              ? 'bg-rose-600 text-white'
                              : ev.status === 'Selesai'
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {ev.status}
                        </span>
                      </div>

                      <p className="font-semibold text-slate-800 group-hover:text-emerald-700 transition-colors line-clamp-2">
                        {ev.title}
                      </p>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-200/60">
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3 text-slate-400" />
                          <span>{ev.picName}</span>
                        </div>

                        <span className="font-bold text-emerald-600 flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                          Lihat Detail <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Quick Helper Note */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-[11px] text-slate-500 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                Klik kartu item di atas untuk membuka modal inspeksi lengkap, meninjau bukti pekerjaan, atau memvalidasi status.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Linked Detail Modals */}
      {selectedTaskId && <TaskDetailModal taskId={selectedTaskId} onClose={() => setSelectedTaskId(null)} />}
      {selectedVisitId && <VisitDetailModal visitId={selectedVisitId} onClose={() => setSelectedVisitId(null)} />}
      {selectedProjectId && <ProjectDetailModal projectId={selectedProjectId} onClose={() => setSelectedProjectId(null)} />}
      {selectedDecisionId && <OwnerDecisionDetailModal decisionId={selectedDecisionId} onClose={() => setSelectedDecisionId(null)} />}
    </div>
  );
};
