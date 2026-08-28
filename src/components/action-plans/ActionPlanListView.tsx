import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ActionPlan, ActionPlanStatus } from '../../types';
import {
  ListTodo,
  Plus,
  Search,
  Building2,
  Calendar,
  User,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import { formatDateShort, getOverdueDays } from '../../utils/formatters';

export const ActionPlanListView: React.FC = () => {
  const {
    actionPlans,
    businesses,
    updateActionPlan,
    openFormModal,
    openVerificationModal,
  } = useApp();

  const [filterBiz, setFilterBiz] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredPlans = actionPlans.filter((a) => {
    if (filterBiz !== 'ALL' && a.businessId !== filterBiz) return false;
    if (filterStatus !== 'ALL' && a.status !== filterStatus) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        a.finding.toLowerCase().includes(q) ||
        a.correctiveAction.toLowerCase().includes(q) ||
        a.preventiveAction.toLowerCase().includes(q) ||
        a.businessName.toLowerCase().includes(q) ||
        a.picName.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  return (
    <div id="action-plan-list-view" className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Rencana Tindakan Perbaikan (CAPA)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Langkah perbaikan sistematis berbasis akar masalah (Corrective & Preventive Action) ({actionPlans.length} Tindakan)
          </p>
        </div>

        <button
          id="btn-create-action-plan-main"
          onClick={() => openFormModal('action_plan')}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Buat Rencana Tindakan</span>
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
            placeholder="Cari temuan, perbaikan, PIC..."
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
            <option value="Direncanakan">Direncanakan</option>
            <option value="Dikerjakan">Dikerjakan</option>
            <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
            <option value="Selesai">Selesai</option>
          </select>
        </div>
      </div>

      {/* Action Plans Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredPlans.map((plan) => {
          const isOverdue = plan.status !== 'Selesai' && getOverdueDays(plan.dueDate) > 0;
          const isPending = plan.status === 'Menunggu Verifikasi';
          const isDone = plan.status === 'Selesai';

          return (
            <div
              key={plan.id}
              id={`action-plan-${plan.id}`}
              className="p-5 rounded-2xl border border-slate-200 bg-white shadow-2xs space-y-3.5 flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    {plan.businessName}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      isDone
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        : isPending
                        ? 'bg-amber-100 text-amber-800 border-amber-200'
                        : 'bg-indigo-100 text-indigo-800 border-indigo-200'
                    }`}
                  >
                    {plan.status}
                  </span>
                </div>

                {/* Finding */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Temuan Masalah & Akar Penyebab
                  </span>
                  <p className="font-bold text-slate-900">{plan.finding}</p>
                  {plan.rootCause && (
                    <p className="text-slate-600 text-[11px]">
                      <strong>Akar:</strong> {plan.rootCause}
                    </p>
                  )}
                </div>

                {/* Actions: Corrective & Preventive */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 text-xs">
                  <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100 space-y-1">
                    <span className="text-[10px] font-bold text-indigo-900 uppercase tracking-wider block">
                      Tindakan Korektif Langsung
                    </span>
                    <p className="text-slate-800 font-semibold">{plan.correctiveAction}</p>
                  </div>
                  <div className="p-3 bg-teal-50/50 rounded-xl border border-teal-100 space-y-1">
                    <span className="text-[10px] font-bold text-teal-900 uppercase tracking-wider block">
                      Tindakan Pencegahan Rutin
                    </span>
                    <p className="text-slate-800">{plan.preventiveAction}</p>
                  </div>
                </div>
              </div>

              {/* Footer / PIC / Verification */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="space-y-0.5">
                  <span className="text-slate-500 block">
                    PIC: <strong className="text-slate-800">{plan.picName}</strong>
                  </span>
                  <span className={isOverdue ? 'text-rose-600 font-bold' : 'text-slate-400 text-[11px]'}>
                    Batas: {formatDateShort(plan.dueDate)} {isOverdue && `(Terlambat ${getOverdueDays(plan.dueDate)}h)`}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {isPending ? (
                    <button
                      type="button"
                      onClick={() => openVerificationModal('action_plan', plan)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-amber-600 text-white rounded-xl text-xs font-bold hover:bg-amber-700"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Verifikasi</span>
                    </button>
                  ) : !isDone ? (
                    <button
                      type="button"
                      onClick={() =>
                        updateActionPlan(plan.id, { status: 'Menunggu Verifikasi' })
                      }
                      className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Ajukan Selesai</span>
                    </button>
                  ) : (
                    <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      Terverifikasi
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
