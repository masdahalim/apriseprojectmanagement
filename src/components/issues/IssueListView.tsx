import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { IssueDetailModal } from './IssueDetailModal';
import {
  AlertOctagon,
  Plus,
  Search,
  Building2,
  Calendar,
  User,
  ArrowRight,
  AlertTriangle,
  Flame,
  CheckCircle2
} from 'lucide-react';
import { formatDateShort } from '../../utils/formatters';

export const IssueListView: React.FC = () => {
  const {
    issues,
    businesses,
    selectedIssueId,
    setSelectedIssueId,
    openFormModal,
  } = useApp();

  const [filterBiz, setFilterBiz] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterPriority, setFilterPriority] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredIssues = issues.filter((i) => {
    if (filterBiz !== 'ALL' && i.businessId !== filterBiz) return false;
    if (filterStatus !== 'ALL' && i.status !== filterStatus) return false;
    if (filterPriority !== 'ALL' && i.priority !== filterPriority) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        i.title.toLowerCase().includes(q) ||
        i.businessName.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q) ||
        i.source.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  return (
    <div id="issue-list-view" className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Masalah & Temuan Operasional
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Pencatatan kendala lapangan, keluhan pelanggan, dan analisis akar masalah ({issues.length} Masalah)
          </p>
        </div>

        <button
          id="btn-create-issue-main"
          onClick={() => openFormModal('issue')}
          className="flex items-center gap-2 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Catat Masalah Baru</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari masalah, unit bisnis, akar masalah..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:bg-white outline-hidden"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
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
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 bg-slate-100 rounded-xl text-xs font-semibold text-slate-700 border border-slate-200 outline-hidden"
          >
            <option value="ALL">Semua Status</option>
            <option value="Baru">Baru</option>
            <option value="Dianalisis">Dianalisis</option>
            <option value="Rencana Tindakan">Rencana Tindakan</option>
            <option value="Dikerjakan">Dikerjakan</option>
            <option value="Selesai">Selesai</option>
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

      {/* Issues Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredIssues.map((iss) => {
          const isCritical = iss.priority === 'Kritis';
          const isFinished = iss.status === 'Selesai';

          return (
            <div
              key={iss.id}
              id={`issue-card-${iss.id}`}
              onClick={() => setSelectedIssueId(iss.id)}
              className={`p-5 rounded-2xl border bg-white shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group ${
                isCritical && !isFinished
                  ? 'border-rose-300 hover:border-rose-400 bg-rose-50/20'
                  : 'border-slate-200 hover:border-amber-400'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-200">
                    {iss.category}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      isFinished
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        : isCritical
                        ? 'bg-rose-100 text-rose-800 border-rose-200'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {iss.status}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-base leading-snug group-hover:text-amber-950 mb-1 line-clamp-2">
                  {iss.title}
                </h3>
                <p className="text-xs text-slate-500 mb-3 flex items-center gap-1 font-medium">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  {iss.businessName}
                </p>

                <p className="text-xs text-slate-600 line-clamp-3 mb-3 leading-relaxed">
                  {iss.description}
                </p>

                {iss.rootCause && (
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs mb-3">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">
                      Akar Masalah
                    </span>
                    <span className="text-slate-700 line-clamp-2 font-medium">
                      {iss.rootCause}
                    </span>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[11px] text-slate-400 font-medium">
                  Sumber: {iss.source}
                </span>

                <div className="flex items-center gap-1 text-amber-700 font-bold text-xs group-hover:translate-x-1 transition-transform">
                  <span>Detail & Tindakan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Issue Detail Modal */}
      {selectedIssueId && (
        <IssueDetailModal
          issueId={selectedIssueId}
          onClose={() => setSelectedIssueId(null)}
        />
      )}
    </div>
  );
};
