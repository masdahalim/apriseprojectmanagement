import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import {
  Flame,
  Layers,
  AlertOctagon,
  FolderKanban,
  Activity,
  Filter,
  Info,
  TrendingUp,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import { IssueCategory, ProjectCategory } from '../../types';

type HeatmapMode = 'risk_matrix' | 'category_density' | 'radar_distribution';

interface HeatmapCell {
  businessId: string;
  businessName: string;
  category: string;
  issueCount: number;
  criticalIssueCount: number;
  activeProjectCount: number;
  overdueTaskCount: number;
  totalScore: number; // calculated weighted risk/activity score
  items: Array<{
    type: 'issue' | 'project' | 'task';
    title: string;
    priority?: string;
  }>;
}

const DOMAIN_CATEGORIES = [
  'Peralatan & Mesin',
  'Kerapian & Kebersihan',
  'Stok & Inventaris',
  'Pelayanan & SOP',
  'SDM & Disiplin',
  'Fasilitas & Bangunan',
];

export const OperationalHeatmap: React.FC = () => {
  const {
    businesses,
    projects,
    tasks,
    issues,
    filters,
    navigateTo,
    setSelectedIssueId,
    setSelectedProjectId,
  } = useApp();

  const [activeMode, setActiveMode] = useState<HeatmapMode>('risk_matrix');
  const [selectedCell, setSelectedCell] = useState<HeatmapCell | null>(null);
  const [metricFilter, setMetricFilter] = useState<'all' | 'critical_only' | 'active_projects'>('all');

  // Filter businesses based on global filter if applied
  const activeBusinesses = useMemo(() => {
    return filters.businessId === 'ALL'
      ? businesses.filter((b) => b.isActive)
      : businesses.filter((b) => b.id === filters.businessId);
  }, [businesses, filters.businessId]);

  // Compute 2D Heatmap Matrix Data (Businesses x Domain Categories)
  const heatmapMatrix = useMemo(() => {
    const matrix: HeatmapCell[][] = [];

    DOMAIN_CATEGORIES.forEach((domain) => {
      const row: HeatmapCell[] = [];
      activeBusinesses.forEach((biz) => {
        // Collect matching issues
        const bizIssues = issues.filter((i) => {
          if (i.businessId !== biz.id || i.status === 'Selesai') return false;
          if (domain === 'Peralatan & Mesin') return i.category?.includes('Peralatan') || i.category?.includes('Mesin');
          if (domain === 'Kerapian & Kebersihan') return i.category?.includes('Kerapian') || i.category?.includes('Kebersihan');
          if (domain === 'Stok & Inventaris') return i.category?.includes('Stok') || i.category?.includes('Inventaris') || i.category?.includes('Gudang');
          if (domain === 'Pelayanan & SOP') return i.category?.includes('Pelayanan') || i.category?.includes('SOP') || i.category?.includes('Pelanggan');
          if (domain === 'SDM & Disiplin') return i.category?.includes('SDM') || i.category?.includes('Disiplin') || i.category?.includes('Karyawan');
          if (domain === 'Fasilitas & Bangunan') return i.category?.includes('Fasilitas') || i.category?.includes('Bangunan') || i.category?.includes('Keuangan');
          return false;
        });

        // Collect matching active projects
        const bizProjects = projects.filter((p) => {
          if (p.businessId !== biz.id || p.condition === 'Selesai' || p.condition === 'Ditutup') return false;
          if (domain === 'Peralatan & Mesin') return p.category === 'Peralatan' || p.category === 'Pemeliharaan' || p.category === 'Perbaikan';
          if (domain === 'Kerapian & Kebersihan') return p.category === 'Kualitas';
          if (domain === 'Stok & Inventaris') return p.category === 'Gudang';
          if (domain === 'Pelayanan & SOP') return p.category === 'Pelayanan' || p.category === 'Operasional' || p.category === 'Sistem';
          if (domain === 'SDM & Disiplin') return p.category === 'SDM';
          if (domain === 'Fasilitas & Bangunan') return p.category === 'Operasional' || p.category === 'Keuangan';
          return false;
        });

        // Collect overdue tasks in this realm
        const bizTasks = tasks.filter((t) => {
          if (t.businessId !== biz.id || t.status === 'Selesai') return false;
          const isOverdue = new Date(t.dueDate) < new Date(new Date().toISOString().split('T')[0]);
          return isOverdue;
        });

        const criticalIssues = bizIssues.filter((i) => i.priority === 'Kritis');

        // Weighted Risk Score: Critical Issue (5), Normal Issue (2), Overdue Task (2), Active Project (1)
        const totalScore =
          criticalIssues.length * 5 +
          (bizIssues.length - criticalIssues.length) * 2 +
          bizProjects.length * 1.5;

        const cellItems: HeatmapCell['items'] = [
          ...bizIssues.map((i) => ({ type: 'issue' as const, title: i.title, priority: i.priority })),
          ...bizProjects.map((p) => ({ type: 'project' as const, title: p.name, priority: p.priority })),
        ];

        row.push({
          businessId: biz.id,
          businessName: biz.name,
          category: domain,
          issueCount: bizIssues.length,
          criticalIssueCount: criticalIssues.length,
          activeProjectCount: bizProjects.length,
          overdueTaskCount: bizTasks.length,
          totalScore,
          items: cellItems,
        });
      });
      matrix.push(row);
    });

    return matrix;
  }, [activeBusinesses, issues, projects, tasks]);

  // Aggregate Top Hotspots for instant alerts
  const criticalHotspots = useMemo(() => {
    const flattened = heatmapMatrix.flat();
    return flattened
      .filter((c) => c.totalScore > 0)
      .sort((a, b) => b.totalScore - a.totalScore)
      .slice(0, 4);
  }, [heatmapMatrix]);

  // Chart Data 1: Category Density Breakdown across businesses (for BarChart)
  const categoryDensityChartData = useMemo(() => {
    return DOMAIN_CATEGORIES.map((domain, index) => {
      const row = heatmapMatrix[index] || [];
      const totalIssues = row.reduce((sum, c) => sum + c.issueCount, 0);
      const criticalIssues = row.reduce((sum, c) => sum + c.criticalIssueCount, 0);
      const activeProjects = row.reduce((sum, c) => sum + c.activeProjectCount, 0);

      return {
        category: domain,
        'Isu Kritis': criticalIssues,
        'Isu Terbuka': totalIssues - criticalIssues,
        'Proyek Aktif': activeProjects,
        totalActivity: totalIssues + activeProjects,
      };
    });
  }, [heatmapMatrix]);

  // Chart Data 2: Multi-Dimensional Radar Data for Business Risk Profile
  const radarChartData = useMemo(() => {
    return DOMAIN_CATEGORIES.map((domain, index) => {
      const row = heatmapMatrix[index] || [];
      const dataPoint: Record<string, string | number> = { domain };

      activeBusinesses.slice(0, 4).forEach((biz) => {
        const cell = row.find((c) => c.businessId === biz.id);
        dataPoint[biz.name] = cell ? cell.totalScore : 0;
      });

      return dataPoint;
    });
  }, [heatmapMatrix, activeBusinesses]);

  // Helper for heatmap cell color interpolation
  const getCellColor = (cell: HeatmapCell) => {
    if (metricFilter === 'critical_only') {
      if (cell.criticalIssueCount >= 2) return 'bg-rose-600 text-white font-bold shadow-xs';
      if (cell.criticalIssueCount === 1) return 'bg-rose-400 text-white font-semibold';
      return 'bg-slate-50 text-slate-300';
    }

    if (metricFilter === 'active_projects') {
      if (cell.activeProjectCount >= 3) return 'bg-indigo-600 text-white font-bold shadow-xs';
      if (cell.activeProjectCount >= 1) return 'bg-indigo-400 text-white font-semibold';
      return 'bg-slate-50 text-slate-300';
    }

    // Default Score Heatmap
    if (cell.criticalIssueCount > 0 || cell.totalScore >= 7) {
      return 'bg-rose-500 hover:bg-rose-600 text-white font-bold shadow-xs ring-1 ring-rose-300';
    }
    if (cell.totalScore >= 4) {
      return 'bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold';
    }
    if (cell.totalScore >= 2) {
      return 'bg-amber-200 hover:bg-amber-300 text-slate-900 font-medium';
    }
    if (cell.totalScore > 0) {
      return 'bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-medium';
    }
    return 'bg-slate-50 hover:bg-slate-100 text-slate-300';
  };

  const getCellDisplayNumber = (cell: HeatmapCell) => {
    if (metricFilter === 'critical_only') return cell.criticalIssueCount || '-';
    if (metricFilter === 'active_projects') return cell.activeProjectCount || '-';
    const total = cell.issueCount + cell.activeProjectCount;
    return total > 0 ? total : '·';
  };

  return (
    <div
      id="section-operational-heatmap"
      className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-5"
    >
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 border border-amber-500/20">
            <Flame className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                Heatmap & Kluster Risiko Operasional
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                Visual Analytics
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Pemetaan densitas masalah kritis, beban proyek aktif, dan konsentrasi risiko per unit bisnis
            </p>
          </div>
        </div>

        {/* View Mode Switcher */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100/80 rounded-xl border border-slate-200/80">
          <button
            id="btn-heatmap-mode-matrix"
            onClick={() => setActiveMode('risk_matrix')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              activeMode === 'risk_matrix'
                ? 'bg-white text-slate-900 shadow-2xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Matriks 2D Heatmap</span>
          </button>
          <button
            id="btn-heatmap-mode-category"
            onClick={() => setActiveMode('category_density')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              activeMode === 'category_density'
                ? 'bg-white text-slate-900 shadow-2xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Distribusi Kluster Kategori</span>
          </button>
          <button
            id="btn-heatmap-mode-radar"
            onClick={() => setActiveMode('radar_distribution')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              activeMode === 'radar_distribution'
                ? 'bg-white text-slate-900 shadow-2xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Profil Radar Unit</span>
          </button>
        </div>
      </div>

      {/* Top Hotspots Alert Row */}
      {criticalHotspots.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {criticalHotspots.map((spot, idx) => (
            <div
              key={`hotspot-${spot.businessId}-${spot.category}`}
              onClick={() => setSelectedCell(spot)}
              className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-2 ${
                spot.criticalIssueCount > 0
                  ? 'bg-rose-50/70 border-rose-200 hover:border-rose-300'
                  : 'bg-amber-50/70 border-amber-200 hover:border-amber-300'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-[9px] font-black uppercase px-1.5 py-0.2 rounded ${
                      spot.criticalIssueCount > 0
                        ? 'bg-rose-600 text-white'
                        : 'bg-amber-500 text-white'
                    }`}
                  >
                    #{idx + 1} Hotspot
                  </span>
                  <span className="text-xs font-bold text-slate-900 truncate max-w-[120px]">
                    {spot.businessName}
                  </span>
                </div>
                <p className="text-[11px] font-medium text-slate-600 truncate">{spot.category}</p>
                <div className="flex items-center gap-2 text-[10px] text-slate-500 pt-0.5">
                  {spot.criticalIssueCount > 0 && (
                    <span className="text-rose-700 font-bold">
                      {spot.criticalIssueCount} Kritis
                    </span>
                  )}
                  <span>{spot.issueCount} Isu</span>
                  <span>{spot.activeProjectCount} Proyek</span>
                </div>
              </div>
              <Flame
                className={`w-4 h-4 shrink-0 mt-1 ${
                  spot.criticalIssueCount > 0 ? 'text-rose-600 animate-pulse' : 'text-amber-500'
                }`}
              />
            </div>
          ))}
        </div>
      )}

      {/* MODE 1: 2D Matrix Heatmap */}
      {activeMode === 'risk_matrix' && (
        <div className="space-y-4">
          {/* Sub-filter & Legend */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            {/* Metric Filter Tabs */}
            <div className="flex items-center gap-1">
              <span className="text-[11px] font-semibold text-slate-500 mr-1 flex items-center gap-1">
                <Filter className="w-3 h-3" /> Tampilkan:
              </span>
              <button
                onClick={() => setMetricFilter('all')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                  metricFilter === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Semua Aktivitas & Isu
              </button>
              <button
                onClick={() => setMetricFilter('critical_only')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                  metricFilter === 'critical_only'
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Hanya Isu Kritis
              </button>
              <button
                onClick={() => setMetricFilter('active_projects')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                  metricFilter === 'active_projects'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Proyek Aktif
              </button>
            </div>

            {/* Heatmap Color Scale Legend */}
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <span className="font-medium">Tingkat Intensitas:</span>
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-slate-100 border border-slate-200 inline-block" /> 0
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-emerald-200 inline-block" /> Rendah
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-amber-300 inline-block" /> Sedang
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-rose-500 inline-block" /> Kritis / Padat
              </span>
            </div>
          </div>

          {/* Interactive Heatmap Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="py-3 px-3.5 font-bold uppercase tracking-wider text-[10px] w-48 sticky left-0 bg-slate-50 z-10">
                    Domain Operasional
                  </th>
                  {activeBusinesses.map((biz) => (
                    <th
                      key={biz.id}
                      className="py-3 px-2 text-center font-bold text-[11px] text-slate-800 min-w-[100px]"
                    >
                      <span className="truncate block max-w-[110px] mx-auto" title={biz.name}>
                        {biz.name}
                      </span>
                      <span className="text-[9px] font-normal text-slate-400 block">{biz.category}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {heatmapMatrix.map((row, rIdx) => {
                  const domainName = DOMAIN_CATEGORIES[rIdx];
                  return (
                    <tr key={domainName} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-2.5 px-3.5 font-bold text-slate-800 text-xs sticky left-0 bg-white z-10 border-r border-slate-100">
                        {domainName}
                      </td>
                      {row.map((cell) => {
                        const cellColor = getCellColor(cell);
                        const displayVal = getCellDisplayNumber(cell);
                        const isSelected =
                          selectedCell?.businessId === cell.businessId &&
                          selectedCell?.category === cell.category;

                        return (
                          <td key={`${cell.businessId}-${cell.category}`} className="p-1.5 text-center">
                            <button
                              onClick={() => setSelectedCell(cell)}
                              className={`w-full py-2 px-1 rounded-lg text-xs transition-all flex flex-col items-center justify-center cursor-pointer ${cellColor} ${
                                isSelected ? 'ring-2 ring-slate-900 ring-offset-1 scale-105' : ''
                              }`}
                              title={`${cell.businessName} - ${cell.category}: ${cell.issueCount} Isu, ${cell.activeProjectCount} Proyek`}
                            >
                              <span className="text-xs font-mono">{displayVal}</span>
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODE 2: Category Density Bar Chart (Recharts) */}
      {activeMode === 'category_density' && (
        <div className="space-y-3">
          <p className="text-xs text-slate-500">
            Perbandingan volume masalah terbuka, masalah kritis, dan proyek perbaikan yang sedang berjalan di setiap domain operasional.
          </p>
          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryDensityChartData}
                margin={{ top: 10, right: 20, left: -10, bottom: 25 }}
              >
                <XAxis
                  dataKey="category"
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  angle={-15}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                  cursor={{ fill: 'rgba(241, 245, 249, 0.6)' }}
                />
                <Legend
                  wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                  iconType="circle"
                />
                <Bar dataKey="Isu Kritis" fill="#ef4444" stackId="a" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Isu Terbuka" fill="#f59e0b" stackId="a" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Proyek Aktif" fill="#6366f1" stackId="a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* MODE 3: Multi-Dimensional Radar Risk Profile (Recharts) */}
      {activeMode === 'radar_distribution' && (
        <div className="space-y-3">
          <p className="text-xs text-slate-500">
            Visualisasi radar poligon risiko operasional 4 unit bisnis utama di seluruh 6 domain kritis.
          </p>
          <div className="h-80 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarChartData} outerRadius="70%">
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="domain" tick={{ fontSize: 10, fill: '#475569' }} />
                <PolarRadiusAxis angle={30} domain={[0, 15]} tick={{ fontSize: 9, fill: '#94a3b8' }} />
                {activeBusinesses[0] && (
                  <Radar
                    name={activeBusinesses[0].name}
                    dataKey={activeBusinesses[0].name}
                    stroke="#ef4444"
                    fill="#ef4444"
                    fillOpacity={0.25}
                  />
                )}
                {activeBusinesses[1] && (
                  <Radar
                    name={activeBusinesses[1].name}
                    dataKey={activeBusinesses[1].name}
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.25}
                  />
                )}
                {activeBusinesses[2] && (
                  <Radar
                    name={activeBusinesses[2].name}
                    dataKey={activeBusinesses[2].name}
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.25}
                  />
                )}
                {activeBusinesses[3] && (
                  <Radar
                    name={activeBusinesses[3].name}
                    dataKey={activeBusinesses[3].name}
                    stroke="#8b5cf6"
                    fill="#8b5cf6"
                    fillOpacity={0.25}
                  />
                )}
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Selected Cell Drilldown Drawer / Card */}
      {selectedCell && (
        <div className="p-4 rounded-xl bg-slate-900 text-white shadow-md border border-slate-800 space-y-3 animate-in fade-in duration-200">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Rincian Kluster Terpilih
                </span>
                <span className="text-xs text-slate-400">• {selectedCell.category}</span>
              </div>
              <h3 className="text-sm sm:text-base font-extrabold text-white mt-1">
                {selectedCell.businessName}
              </h3>
            </div>
            <button
              onClick={() => setSelectedCell(null)}
              className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700"
            >
              ✕ Tutup
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs py-2 border-y border-slate-800">
            <div>
              <p className="text-[10px] text-slate-400">Total Masalah</p>
              <p className="font-bold text-amber-400 text-sm">{selectedCell.issueCount}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">Masalah Kritis</p>
              <p className="font-bold text-rose-400 text-sm">{selectedCell.criticalIssueCount}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">Proyek Aktif</p>
              <p className="font-bold text-indigo-400 text-sm">{selectedCell.activeProjectCount}</p>
            </div>
          </div>

          {/* List of items in this cluster */}
          {selectedCell.items.length === 0 ? (
            <p className="text-xs text-slate-400 italic">
              Tidak ada masalah terbuka atau proyek aktif di area domain ini.
            </p>
          ) : (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold text-slate-300">Daftar Item Terkait:</p>
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {selectedCell.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded-lg bg-slate-800/80 border border-slate-700/60 flex items-center justify-between text-xs gap-2 hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex items-center gap-2 truncate">
                      {item.type === 'issue' ? (
                        <AlertOctagon className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      ) : (
                        <FolderKanban className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      )}
                      <span className="text-slate-200 truncate">{item.title}</span>
                    </div>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded whitespace-nowrap ${
                        item.priority === 'Kritis'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : item.priority === 'Mendesak'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {item.priority || item.type}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick action jump */}
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              onClick={() => {
                navigateTo('issues', selectedCell.businessId);
              }}
              className="flex items-center gap-1 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <span>Buka Masalah Terkait</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
