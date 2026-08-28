import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { OwnerDecisionDetailModal } from './OwnerDecisionDetailModal';
import {
  FileCheck2,
  Plus,
  Search,
  Building2,
  Calendar,
  Clock,
  DollarSign,
  ArrowRight,
  AlertTriangle
} from 'lucide-react';
import { formatCurrencyIDR, formatDateShort, getWaitingDays } from '../../utils/formatters';

export const OwnerDecisionListView: React.FC = () => {
  const {
    decisions,
    businesses,
    selectedDecisionId,
    setSelectedDecisionId,
    openFormModal,
  } = useApp();

  const [filterBiz, setFilterBiz] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredDecisions = decisions.filter((d) => {
    if (filterBiz !== 'ALL' && d.businessId !== filterBiz) return false;
    if (filterStatus !== 'ALL' && d.status !== filterStatus) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        d.title.toLowerCase().includes(q) ||
        d.businessName.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  return (
    <div id="owner-decisions-list-view" className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Pusat Keputusan Owner
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Eskalasi persetujuan anggaran, pengadaan, perbaikan, dan kebijakan strategis ({decisions.length} Pengajuan)
          </p>
        </div>

        <button
          id="btn-create-decision-main"
          onClick={() => openFormModal('decision')}
          className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Ajukan Keputusan Baru</span>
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
            placeholder="Cari keputusan, unit bisnis, usulan..."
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
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 bg-slate-100 rounded-xl text-xs font-semibold text-slate-700 border border-slate-200 outline-hidden"
          >
            <option value="ALL">Semua Status</option>
            <option value="Menunggu Keputusan">Menunggu Keputusan</option>
            <option value="Disetujui">Disetujui</option>
            <option value="Ditolak">Ditolak</option>
            <option value="Revisi">Revisi</option>
            <option value="Ditunda">Ditunda</option>
          </select>
        </div>
      </div>

      {/* Decisions Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDecisions.map((dec) => {
          const waitDays = getWaitingDays(dec.createdAt);
          const isPending = dec.status === 'Menunggu Keputusan';
          const isUrgent = dec.urgency === 'Kritis' || dec.urgency === 'Mendesak';

          return (
            <div
              key={dec.id}
              id={`decision-card-${dec.id}`}
              onClick={() => setSelectedDecisionId(dec.id)}
              className={`p-5 rounded-2xl border bg-white shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group ${
                isPending && isUrgent
                  ? 'border-purple-300 hover:border-purple-400 bg-purple-50/20'
                  : 'border-slate-200 hover:border-purple-400'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-800 border border-purple-200">
                    {dec.category}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      dec.status === 'Disetujui'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        : dec.status === 'Ditolak'
                        ? 'bg-rose-100 text-rose-800 border-rose-200'
                        : isPending
                        ? 'bg-amber-100 text-amber-900 border-amber-200 animate-pulse'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {dec.status}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-base leading-snug group-hover:text-purple-950 mb-1 line-clamp-2">
                  {dec.title}
                </h3>
                <p className="text-xs text-slate-500 mb-2 flex items-center gap-1 font-medium">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  {dec.businessName}
                </p>

                <p className="text-xs text-slate-600 line-clamp-3 mb-3 leading-relaxed">
                  {dec.description}
                </p>

                {dec.estimatedCost ? (
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs mb-3">
                    <span className="text-[11px] text-slate-500">Estimasi Biaya:</span>
                    <span className="font-bold text-slate-900">
                      {formatCurrencyIDR(dec.estimatedCost)}
                    </span>
                  </div>
                ) : null}
              </div>

              {/* Footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[11px] text-slate-500 font-medium">
                  {isPending ? `Menunggu ${waitDays} Hari` : `Diajukan ${formatDateShort(dec.createdAt)}`}
                </span>

                <div className="flex items-center gap-1 text-purple-700 font-bold text-xs group-hover:translate-x-1 transition-transform">
                  <span>Lihat Detail</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Decision Detail Modal */}
      {selectedDecisionId && (
        <OwnerDecisionDetailModal
          decisionId={selectedDecisionId}
          onClose={() => setSelectedDecisionId(null)}
        />
      )}
    </div>
  );
};
