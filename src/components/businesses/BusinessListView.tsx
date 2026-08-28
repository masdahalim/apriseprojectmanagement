import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { BusinessCategory } from '../../types';
import { BusinessDetailModal } from './BusinessDetailModal';
import {
  Building2,
  Plus,
  Search,
  Filter,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  FolderKanban,
  CheckSquare,
  MapPin,
  User,
  Users
} from 'lucide-react';
import { calculateBusinessHealth } from '../../utils/formatters';

export const BusinessListView: React.FC = () => {
  const {
    businesses,
    projects,
    tasks,
    issues,
    pics,
    selectedBusinessId,
    setSelectedBusinessId,
    openFormModal,
  } = useApp();

  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = useMemo(() => {
    const set = new Set<string>();
    businesses.forEach((b) => set.add(b.category));
    return ['ALL', ...Array.from(set)];
  }, [businesses]);

  const filteredBusinesses = businesses.filter((b) => {
    const matchesCategory = categoryFilter === 'ALL' || b.category === categoryFilter;
    const matchesSearch =
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.location && b.location.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div id="business-list-view" className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Unit Bisnis APRISE
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Pusat pemantauan seluruh unit usaha grup APRISE ({businesses.length} Bisnis Terdaftar)
          </p>
        </div>

        <button
          id="btn-add-new-business"
          onClick={() => openFormModal('business')}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Tambah Unit Bisnis</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama bisnis, lokasi..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:bg-white outline-hidden"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-none pb-1 sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                categoryFilter === cat
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat === 'ALL' ? 'Semua Kategori' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Businesses Grid (Rule 14) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredBusinesses.map((biz) => {
          const stat = calculateBusinessHealth(biz.id, tasks, issues, projects);
          const isTrouble = stat.health === 'Bermasalah';
          const isAttention = stat.health === 'Perlu Perhatian';

          return (
            <div
              key={biz.id}
              id={`business-card-${biz.id}`}
              onClick={() => setSelectedBusinessId(biz.id)}
              className={`p-5 rounded-2xl border bg-white shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group ${
                isTrouble
                  ? 'border-rose-300 hover:border-rose-400'
                  : isAttention
                  ? 'border-amber-300 hover:border-amber-400'
                  : 'border-slate-200 hover:border-emerald-400'
              }`}
            >
              <div>
                {/* Card Top */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-extrabold text-sm group-hover:bg-emerald-600 transition-colors">
                      {biz.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base leading-tight group-hover:text-emerald-950">
                        {biz.name}
                      </h3>
                      <span className="text-xs font-medium text-slate-500">{biz.category}</span>
                    </div>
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

                {/* Location / Manager */}
                {biz.location && (
                  <p className="text-xs text-slate-500 flex items-center gap-1.5 mb-1 truncate">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{biz.location}</span>
                  </p>
                )}
                {biz.managerName && (
                  <p className="text-xs text-slate-500 flex items-center gap-1.5 mb-4 truncate">
                    <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">PIC: {biz.managerName}</span>
                  </p>
                )}

                {/* Progress bar */}
                <div className="space-y-1 mb-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Tingkat Penyelesaian</span>
                    <span className="font-mono font-bold text-slate-800">{stat.completionRate}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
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
              </div>

              {/* Card Footer Micro Stats */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="text-slate-600 flex items-center gap-1 font-medium">
                    <Users className="w-3 h-3 text-emerald-600" />
                    <strong>{pics.filter((p) => p.businessId === biz.id).length}</strong> Staf
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-600">
                    <strong>{stat.activeProjectsCount}</strong> Proyek
                  </span>
                  <span className={stat.openIssuesCount > 0 ? 'text-amber-700 font-semibold' : 'text-slate-600'}>
                    <strong>{stat.openIssuesCount}</strong> Masalah
                  </span>
                  {stat.overdueTasksCount > 0 && (
                    <span className="text-rose-700 font-bold bg-rose-50 px-2 py-0.5 rounded-full">
                      {stat.overdueTasksCount} Terlambat
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 text-emerald-700 font-bold text-xs group-hover:translate-x-1 transition-transform">
                  <span>Detail</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Business Detail Modal */}
      {selectedBusinessId && (
        <BusinessDetailModal
          businessId={selectedBusinessId}
          onClose={() => setSelectedBusinessId(null)}
        />
      )}
    </div>
  );
};
