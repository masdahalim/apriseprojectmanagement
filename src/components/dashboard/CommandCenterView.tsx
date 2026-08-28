import React from 'react';
import { useApp } from '../../context/AppContext';
import { FilterBar } from '../common/FilterBar';
import { OperationalHeatmap } from './OperationalHeatmap';
import {
  Building2,
  FolderKanban,
  CheckSquare,
  Clock,
  AlertOctagon,
  ShieldCheck,
  FileCheck2,
  TrendingUp,
  Plus,
  Flame,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Award,
  Calendar,
  Zap
} from 'lucide-react';
import {
  calculateBusinessHealth,
  getOverdueDays,
  getWaitingDays,
  formatDateShort,
  formatCurrencyIDR,
  sortTasksByPriority,
  isToday
} from '../../utils/formatters';

export const CommandCenterView: React.FC = () => {
  const {
    businesses,
    projects,
    tasks,
    issues,
    decisions,
    achievements,
    filters,
    navigateTo,
    setSelectedTaskId,
    setSelectedProjectId,
    setSelectedBusinessId,
    setSelectedDecisionId,
    setSelectedIssueId,
    openFormModal,
    openVerificationModal,
  } = useApp();

  // Filtered by selected business if not ALL
  const filteredBusinesses = filters.businessId === 'ALL'
    ? businesses
    : businesses.filter((b) => b.id === filters.businessId);

  const filteredTasks = filters.businessId === 'ALL'
    ? tasks
    : tasks.filter((t) => t.businessId === filters.businessId);

  const filteredProjects = filters.businessId === 'ALL'
    ? projects
    : projects.filter((p) => p.businessId === filters.businessId);

  const filteredIssues = filters.businessId === 'ALL'
    ? issues
    : issues.filter((i) => i.businessId === filters.businessId);

  const filteredDecisions = filters.businessId === 'ALL'
    ? decisions
    : decisions.filter((d) => d.businessId === filters.businessId);

  // 1. Ringkasan Utama Metrics (Rule 9)
  const activeBusinessesCount = filteredBusinesses.filter((b) => b.isActive).length;
  const activeProjectsCount = filteredProjects.filter((p) => p.condition !== 'Selesai' && p.condition !== 'Ditutup').length;
  const tasksDueTodayCount = filteredTasks.filter((t) => t.status !== 'Selesai' && isToday(t.dueDate)).length;
  
  const overdueTasks = filteredTasks.filter((t) => t.status !== 'Selesai' && getOverdueDays(t.dueDate) > 0);
  const overdueCount = overdueTasks.length;

  const openIssues = filteredIssues.filter((i) => i.status !== 'Selesai');
  const openIssuesCount = openIssues.length;

  const pendingVerificationTasks = filteredTasks.filter((t) => t.status === 'Menunggu Verifikasi');
  const pendingVerificationCount = pendingVerificationTasks.length;

  const pendingDecisions = filteredDecisions.filter((d) => d.status === 'Menunggu Keputusan');
  const pendingDecisionCount = pendingDecisions.length;

  const totalTasks = filteredTasks.length;
  const completedTasks = filteredTasks.filter((t) => t.status === 'Selesai').length;
  const overallCompletionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 100;

  // 2. Health Breakdown for Businesses (Rule 41, 42)
  const businessHealthList = businesses.map((biz) => {
    const stat = calculateBusinessHealth(biz.id, tasks, issues, projects);
    return {
      biz,
      ...stat,
    };
  });

  const goodCount = businessHealthList.filter((b) => b.health === 'Baik').length;
  const attentionCount = businessHealthList.filter((b) => b.health === 'Perlu Perhatian').length;
  const troubleCount = businessHealthList.filter((b) => b.health === 'Bermasalah').length;

  // 3. Fokus Hari Ini / Perlu Perhatian Hari Ini (Rule 10, 68, 77)
  // Combine Critical Overdue Tasks, Urgent Overdue, Urgent Owner Decisions, Tasks Due Today, Pending Verifications, Critical Issues
  const focusItems: Array<{
    id: string;
    type: 'task_overdue' | 'verification' | 'decision_urgent' | 'task_today' | 'issue_critical';
    title: string;
    subtext: string;
    businessName: string;
    picName?: string;
    badgeLabel: string;
    badgeColor: string;
    targetId: string;
    onClick: () => void;
  }> = [];

  // Critical & Urgent overdue tasks
  sortTasksByPriority(overdueTasks).slice(0, 3).forEach((task) => {
    const days = getOverdueDays(task.dueDate);
    focusItems.push({
      id: `focus-task-${task.id}`,
      type: 'task_overdue',
      title: task.name,
      subtext: `Batas Waktu: ${formatDateShort(task.dueDate)} • PIC: ${task.picName}`,
      businessName: task.businessName,
      picName: task.picName,
      badgeLabel: `Terlambat ${days} Hari`,
      badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
      targetId: task.id,
      onClick: () => {
        setSelectedTaskId(task.id);
        navigateTo('tasks');
      },
    });
  });

  // Urgent Owner Decisions
  pendingDecisions
    .filter((d) => d.urgency === 'Kritis' || d.urgency === 'Mendesak')
    .slice(0, 2)
    .forEach((dec) => {
      const waitDays = getWaitingDays(dec.createdAt);
      focusItems.push({
        id: `focus-dec-${dec.id}`,
        type: 'decision_urgent',
        title: dec.title,
        subtext: `Biaya: ${formatCurrencyIDR(dec.estimatedCost)} • Menunggu ${waitDays} Hari`,
        businessName: dec.businessName,
        badgeLabel: 'Keputusan Owner',
        badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
        targetId: dec.id,
        onClick: () => {
          setSelectedDecisionId(dec.id);
          navigateTo('owner-decisions');
        },
      });
    });

  // Pending Verifications
  pendingVerificationTasks.slice(0, 2).forEach((task) => {
    focusItems.push({
      id: `focus-verif-${task.id}`,
      type: 'verification',
      title: task.name,
      subtext: `Diselesaikan oleh ${task.picName} • Siap diverifikasi`,
      businessName: task.businessName,
      picName: task.picName,
      badgeLabel: 'Menunggu Verifikasi',
      badgeColor: 'bg-teal-100 text-teal-800 border-teal-200',
      targetId: task.id,
      onClick: () => openVerificationModal('task', task),
    });
  });

  // Critical open issues
  openIssues
    .filter((i) => i.priority === 'Kritis')
    .slice(0, 2)
    .forEach((iss) => {
      focusItems.push({
        id: `focus-iss-${iss.id}`,
        type: 'issue_critical',
        title: iss.title,
        subtext: `Dampak: ${iss.impact}`,
        businessName: iss.businessName,
        picName: iss.picName,
        badgeLabel: 'Masalah Kritis',
        badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
        targetId: iss.id,
        onClick: () => {
          setSelectedIssueId(iss.id);
          navigateTo('issues');
        },
      });
    });

  // Limit to top 6 items
  const topFocusItems = focusItems.slice(0, 6);

  return (
    <div id="command-center-container" className="space-y-6 pb-12">
      {/* Header Title Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Project Management Aprise
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Pusat Kendali Operasional Bisnis APRISE • Pantau. Tindak Lanjuti. Verifikasi. Laporkan.
          </p>
        </div>

        {/* Action button shortcuts */}
        <div className="flex items-center gap-2">
          <button
            id="btn-cc-add-project"
            onClick={() => openFormModal('project')}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 shadow-2xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-600" />
            <span>+ Proyek</span>
          </button>
          <button
            id="btn-cc-add-task"
            onClick={() => openFormModal('task')}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 shadow-2xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-600" />
            <span>+ Tugas</span>
          </button>
          <button
            id="btn-cc-add-visit"
            onClick={() => openFormModal('visit')}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 shadow-2xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-600" />
            <span>+ Kunjungan</span>
          </button>
          <button
            id="btn-cc-add-decision"
            onClick={() => openFormModal('decision')}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-xs transition-colors"
          >
            <span>+ Keputusan Owner</span>
          </button>
        </div>
      </div>

      {/* Global Filter Bar (Rule 8) */}
      <FilterBar />

      {/* 8 Metric Summary Cards (Rule 9) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {/* 1. Bisnis Aktif */}
        <div
          id="stat-card-active-businesses"
          onClick={() => navigateTo('businesses')}
          className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs hover:border-emerald-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-1.5">
            <Building2 className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold text-slate-400">UNIT</span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
            {activeBusinessesCount}
          </p>
          <p className="text-[11px] font-medium text-slate-500 mt-0.5 truncate">Bisnis Aktif</p>
        </div>

        {/* 2. Proyek Aktif */}
        <div
          id="stat-card-active-projects"
          onClick={() => navigateTo('projects')}
          className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs hover:border-emerald-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-1.5">
            <FolderKanban className="w-4 h-4 text-blue-600 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold text-slate-400">PROYEK</span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
            {activeProjectsCount}
          </p>
          <p className="text-[11px] font-medium text-slate-500 mt-0.5 truncate">Proyek Aktif</p>
        </div>

        {/* 3. Tugas Hari Ini */}
        <div
          id="stat-card-tasks-today"
          onClick={() => navigateTo('tasks')}
          className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs hover:border-emerald-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-1.5">
            <CheckSquare className="w-4 h-4 text-indigo-600 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold text-slate-400">HARI INI</span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
            {tasksDueTodayCount}
          </p>
          <p className="text-[11px] font-medium text-slate-500 mt-0.5 truncate">Tugas Hari Ini</p>
        </div>

        {/* 4. Terlambat */}
        <div
          id="stat-card-overdue-tasks"
          onClick={() => navigateTo('tasks')}
          className={`p-3.5 rounded-2xl border shadow-2xs transition-all cursor-pointer group ${
            overdueCount > 0
              ? 'bg-rose-50/70 border-rose-300 hover:bg-rose-100/70'
              : 'bg-white border-slate-200/90'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400 mb-1.5">
            <Clock className={`w-4 h-4 ${overdueCount > 0 ? 'text-rose-600 font-bold' : 'text-slate-400'}`} />
            <span className={`text-[10px] font-bold ${overdueCount > 0 ? 'text-rose-700' : 'text-slate-400'}`}>ALERT</span>
          </div>
          <p className={`text-xl sm:text-2xl font-black leading-tight ${overdueCount > 0 ? 'text-rose-700' : 'text-slate-900'}`}>
            {overdueCount}
          </p>
          <p className={`text-[11px] font-medium mt-0.5 truncate ${overdueCount > 0 ? 'text-rose-700' : 'text-slate-500'}`}>
            Terlambat
          </p>
        </div>

        {/* 5. Masalah Aktif */}
        <div
          id="stat-card-active-issues"
          onClick={() => navigateTo('issues')}
          className={`p-3.5 rounded-2xl border shadow-2xs transition-all cursor-pointer group ${
            openIssuesCount > 0
              ? 'bg-amber-50/70 border-amber-300 hover:bg-amber-100/70'
              : 'bg-white border-slate-200/90'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400 mb-1.5">
            <AlertOctagon className="w-4 h-4 text-amber-600 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold text-amber-800">ISU</span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
            {openIssuesCount}
          </p>
          <p className="text-[11px] font-medium text-slate-500 mt-0.5 truncate">Masalah Aktif</p>
        </div>

        {/* 6. Menunggu Verifikasi */}
        <div
          id="stat-card-verifications"
          onClick={() => navigateTo('tasks')}
          className={`p-3.5 rounded-2xl border shadow-2xs transition-all cursor-pointer group ${
            pendingVerificationCount > 0
              ? 'bg-teal-50/70 border-teal-300 hover:bg-teal-100/70'
              : 'bg-white border-slate-200/90'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400 mb-1.5">
            <ShieldCheck className="w-4 h-4 text-teal-600 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold text-teal-800">REVIEW</span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
            {pendingVerificationCount}
          </p>
          <p className="text-[11px] font-medium text-slate-500 mt-0.5 truncate">Verifikasi</p>
        </div>

        {/* 7. Membutuhkan Keputusan Owner */}
        <div
          id="stat-card-owner-decisions"
          onClick={() => navigateTo('owner-decisions')}
          className={`p-3.5 rounded-2xl border shadow-2xs transition-all cursor-pointer group ${
            pendingDecisionCount > 0
              ? 'bg-purple-50/70 border-purple-300 hover:bg-purple-100/70'
              : 'bg-white border-slate-200/90'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400 mb-1.5">
            <FileCheck2 className="w-4 h-4 text-purple-600 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold text-purple-800">OWNER</span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
            {pendingDecisionCount}
          </p>
          <p className="text-[11px] font-medium text-slate-500 mt-0.5 truncate">Keputusan</p>
        </div>

        {/* 8. Tingkat Penyelesaian */}
        <div
          id="stat-card-completion-rate"
          className="bg-emerald-50/80 p-3.5 rounded-2xl border border-emerald-200/90 shadow-2xs"
        >
          <div className="flex items-center justify-between text-emerald-700 mb-1.5">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <span className="text-[10px] font-bold text-emerald-800">RATE</span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-emerald-900 leading-tight">
            {overallCompletionRate}%
          </p>
          <p className="text-[11px] font-medium text-emerald-700 mt-0.5 truncate">Penyelesaian</p>
        </div>
      </div>

      {/* Ringkasan Manajemen (Rule 69) */}
      <div
        id="box-management-summary"
        className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl text-white shadow-md border border-slate-700 relative overflow-hidden"
      >
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-emerald-500 text-slate-950 shrink-0 mt-0.5">
            <Zap className="w-5 h-5 font-bold" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-emerald-400 uppercase tracking-wider">
                Ringkasan Eksekutif Operasional
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-600">
                Otomatis
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-5xl">
              Dari <strong>{businesses.length} unit bisnis APRISE</strong>,{' '}
              <strong className="text-emerald-300">{goodCount} bisnis</strong> berada dalam kondisi
              Baik, <strong className="text-amber-300">{attentionCount} bisnis</strong> Perlu
              Perhatian, dan{' '}
              <strong className="text-rose-300">{troubleCount} bisnis</strong> mengalami kendala
              operasional. Fokus utama saat ini adalah penyelesaian{' '}
              <strong>{overdueCount} tugas terlambat</strong>, verifikasi{' '}
              <strong>{pendingVerificationCount} pekerjaan siap tinjau</strong>, serta tindak lanjut
              keputusan Owner terkait{' '}
              <strong>pengadaan kompresor freezer Geprek Rempah (Rp8.500.000)</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* Bagian: Fokus Hari Ini / Perlu Perhatian Hari Ini (Rule 10, 68) */}
      <div
        id="section-focus-today"
        className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight">
                Perlu Perhatian Hari Ini (Fokus Utama)
              </h2>
              <p className="text-xs text-slate-500">
                Diurutkan otomatis berdasarkan tingkat kepentingan dan dampak operasional
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
            {topFocusItems.length} Hal Kritis
          </span>
        </div>

        {topFocusItems.length === 0 ? (
          <div className="py-8 text-center text-slate-400">
            <CheckCircle2 className="w-8 h-8 mx-auto mb-1.5 text-emerald-500" />
            <p className="text-xs font-semibold text-slate-700">Tidak ada hal kritis yang tertunda!</p>
            <p className="text-[11px] text-slate-400">Semua target pekerjaan berjalan sesuai jadwal.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {topFocusItems.map((item) => (
              <div
                key={item.id}
                id={item.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-slate-300 hover:shadow-xs transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${item.badgeColor}`}
                    >
                      {item.badgeLabel}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-700 truncate max-w-[130px]">
                      {item.businessName}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm leading-snug group-hover:text-emerald-950 mb-1 line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{item.subtext}</p>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-200/60 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 font-medium truncate">
                    {item.picName ? `PIC: ${item.picName}` : 'Manajer Operasional'}
                  </span>
                  <button
                    onClick={item.onClick}
                    className="flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 group-hover:translate-x-0.5 transition-transform"
                  >
                    <span>Lihat Detail</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Visual Operational Heatmap & Risk Clusters */}
      <OperationalHeatmap />

      {/* Grid: Kondisi Setiap Bisnis & Progress Horizontal Bar (Rule 11, 12) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Kondisi Setiap Bisnis (Rule 11) */}
        <div className="lg:col-span-2 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                Kondisi Setiap Bisnis
              </h2>
              <p className="text-xs text-slate-500">
                Status operasional berdasarkan keterlambatan, masalah, dan progres
              </p>
            </div>
            <button
              onClick={() => navigateTo('businesses')}
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Lihat Semua Bisnis →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {businessHealthList.map((stat) => {
              const isTrouble = stat.health === 'Bermasalah';
              const isAttention = stat.health === 'Perlu Perhatian';
              const isGood = stat.health === 'Baik';

              return (
                <div
                  key={stat.biz.id}
                  id={`biz-card-${stat.biz.id}`}
                  onClick={() => {
                    setSelectedBusinessId(stat.biz.id);
                    navigateTo('businesses', stat.biz.id);
                  }}
                  className={`p-4 rounded-xl border text-left cursor-pointer transition-all hover:shadow-xs group ${
                    isTrouble
                      ? 'bg-rose-50/50 border-rose-200 hover:border-rose-300'
                      : isAttention
                      ? 'bg-amber-50/50 border-amber-200 hover:border-amber-300'
                      : 'bg-slate-50/50 border-slate-200 hover:border-emerald-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm group-hover:text-emerald-950">
                        {stat.biz.name}
                      </h3>
                      <span className="text-[11px] font-medium text-slate-500">
                        {stat.biz.category}
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap ${
                        isTrouble
                          ? 'bg-rose-100 text-rose-800 border-rose-200'
                          : isAttention
                          ? 'bg-amber-100 text-amber-800 border-amber-200'
                          : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {stat.health}
                    </span>
                  </div>

                  {/* Micro stats */}
                  <div className="grid grid-cols-4 gap-1 pt-2 border-t border-slate-200/70 text-center">
                    <div>
                      <p className="text-[10px] text-slate-400">Proyek</p>
                      <p className="text-xs font-bold text-slate-800">{stat.activeProjectsCount}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">Masalah</p>
                      <p className={`text-xs font-bold ${stat.openIssuesCount > 0 ? 'text-amber-700' : 'text-slate-800'}`}>
                        {stat.openIssuesCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">Terlambat</p>
                      <p className={`text-xs font-bold ${stat.overdueTasksCount > 0 ? 'text-rose-700' : 'text-slate-800'}`}>
                        {stat.overdueTasksCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">Selesai</p>
                      <p className="text-xs font-bold text-emerald-700">{stat.completionRate}%</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 1 Col: Tingkat Penyelesaian per Bisnis (Rule 12 Horizontal Bar) */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
              Tingkat Penyelesaian
            </h2>
            <p className="text-xs text-slate-500">Performa penyelesaian seluruh unit bisnis</p>
          </div>

          <div className="space-y-3.5">
            {businessHealthList.map((stat) => (
              <div key={stat.biz.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-800 font-semibold truncate max-w-[170px]">
                    {stat.biz.name}
                  </span>
                  <span className="font-mono font-bold text-slate-700">{stat.completionRate}%</span>
                </div>
                {/* Horizontal Bar */}
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      stat.completionRate >= 85
                        ? 'bg-emerald-500'
                        : stat.completionRate >= 75
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${Math.max(5, stat.completionRate)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Quick summary note */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-[11px] text-slate-600 leading-relaxed">
            💡 <strong>MiJUS</strong> dan <strong>MS Glow</strong> mempertahankan tingkat penyelesaian tertinggi di atas 90%.
          </div>
        </div>
      </div>

      {/* Bottom Section: Tugas Terlambat (Rule 13) & Pencapaian Periode Ini (Rule 74) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Tugas Terlambat (Rule 13) */}
        <div className="lg:col-span-2 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                  Daftar Tugas Terlambat
                </h2>
                <p className="text-xs text-slate-500">Pekerjaan yang melewati batas waktu penyelesaian</p>
              </div>
            </div>
            <button
              onClick={() => navigateTo('tasks')}
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Buka Semua Tugas →
            </button>
          </div>

          {overdueTasks.length === 0 ? (
            <div className="py-8 text-center text-slate-400">
              <CheckCircle2 className="w-8 h-8 mx-auto mb-1 text-emerald-500" />
              <p className="text-xs font-semibold text-slate-700">Tidak ada tugas terlambat saat ini.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                    <th className="py-2.5 px-3">Tugas</th>
                    <th className="py-2.5 px-3">Bisnis</th>
                    <th className="py-2.5 px-3">PIC</th>
                    <th className="py-2.5 px-3">Batas Waktu</th>
                    <th className="py-2.5 px-3">Terlambat</th>
                    <th className="py-2.5 px-3">Prioritas</th>
                    <th className="py-2.5 px-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sortTasksByPriority(overdueTasks).map((task) => {
                    const days = getOverdueDays(task.dueDate);
                    const isCritical = task.priority === 'Kritis';
                    return (
                      <tr key={task.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-3 font-semibold text-slate-900 max-w-[200px] truncate">
                          {task.name}
                        </td>
                        <td className="py-3 px-3 text-slate-600 font-medium whitespace-nowrap">
                          {task.businessName}
                        </td>
                        <td className="py-3 px-3 text-slate-700 whitespace-nowrap">
                          {task.picName}
                        </td>
                        <td className="py-3 px-3 text-slate-500 whitespace-nowrap">
                          {formatDateShort(task.dueDate)}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className="font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                            {days} Hari
                          </span>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              isCritical
                                ? 'bg-rose-100 text-rose-800'
                                : task.priority === 'Mendesak'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {task.priority}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <button
                            onClick={() => {
                              setSelectedTaskId(task.id);
                              navigateTo('tasks');
                            }}
                            className="px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                          >
                            Detail
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right 1 Col: Pencapaian Periode Ini (Rule 74) */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                  Pencapaian Periode Ini
                </h2>
                <p className="text-xs text-slate-500">Hasil audit dan proyek yang tuntas 100%</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className="p-3.5 rounded-xl bg-emerald-50/40 border border-emerald-200/80 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-1">
                  <h3 className="font-bold text-slate-900 text-xs">{ach.title}</h3>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded-sm">
                    100%
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">{ach.description}</p>
                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                  <span>{ach.businessName}</span>
                  <span>Selesai: {formatDateShort(ach.completedDate)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
