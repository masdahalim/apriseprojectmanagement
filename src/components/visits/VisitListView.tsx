import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { VisitDetailModal } from './VisitDetailModal';
import {
  Compass,
  Plus,
  Search,
  Building2,
  Calendar,
  User,
  Users,
  ArrowRight,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { formatDateIndo, formatDateShort } from '../../utils/formatters';

export const VisitListView: React.FC = () => {
  const {
    visits,
    businesses,
    selectedVisitId,
    setSelectedVisitId,
    openFormModal,
  } = useApp();

  const [filterBiz, setFilterBiz] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredVisits = visits.filter((v) => {
    if (filterBiz !== 'ALL' && v.businessId !== filterBiz) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        v.businessName.toLowerCase().includes(q) ||
        v.visitorName.toLowerCase().includes(q) ||
        v.purpose.toLowerCase().includes(q) ||
        v.peopleMet.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  return (
    <div id="visit-list-view" className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Kunjungan Lapangan & Inspeksi Toko
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Log observasi langsung Manajer Operasional ke unit bisnis ({visits.length} Kunjungan)
          </p>
        </div>

        <button
          id="btn-create-visit-main"
          onClick={() => openFormModal('visit')}
          className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Catat Kunjungan Baru</span>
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
            placeholder="Cari unit bisnis, pengunjung, tujuan..."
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
        </div>
      </div>

      {/* Visits List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredVisits.map((v) => (
          <div
            key={v.id}
            id={`visit-card-${v.id}`}
            onClick={() => setSelectedVisitId(v.id)}
            className="p-5 rounded-2xl border border-slate-200 bg-white shadow-2xs hover:shadow-md hover:border-teal-400 transition-all cursor-pointer flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
                  {formatDateShort(v.date)} • {v.time} WIB
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                  Kondisi: {v.generalCondition}
                </span>
              </div>

              <h3 className="font-bold text-slate-900 text-base leading-snug group-hover:text-teal-950 mb-1">
                {v.businessName}
              </h3>
              <p className="text-xs font-semibold text-slate-700 mb-2">
                {v.purpose}
              </p>

              <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 mb-3">
                <div className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">Pengunjung: {v.visitorName}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">Ditemui: {v.peopleMet}</span>
                </div>
              </div>

              {v.followUpRequired && (
                <p className="text-xs text-slate-500 line-clamp-2">
                  <strong className="text-slate-700">Follow-up:</strong> {v.followUpRequired}
                </p>
              )}
            </div>

            <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-[11px] text-slate-400 font-medium">
                {v.checklistItems?.length || 0} Item Diperiksa
              </span>

              <div className="flex items-center gap-1 text-teal-700 font-bold text-xs group-hover:translate-x-1 transition-transform">
                <span>Lihat Laporan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      {selectedVisitId && (
        <VisitDetailModal
          visitId={selectedVisitId}
          onClose={() => setSelectedVisitId(null)}
        />
      )}
    </div>
  );
};
