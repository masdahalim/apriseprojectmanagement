import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { StoreVisit } from '../../types';
import {
  Compass,
  X,
  Building2,
  Calendar,
  Clock,
  User,
  Users,
  CheckCircle2,
  AlertTriangle,
  Plus,
  FileCheck2,
  ListTodo
} from 'lucide-react';
import { formatDateIndo, formatDateShort } from '../../utils/formatters';

interface Props {
  visitId: string;
  onClose: () => void;
}

export const VisitDetailModal: React.FC<Props> = ({ visitId, onClose }) => {
  const { visits, updateVisit, openFormModal } = useApp();

  const visit = visits.find((v) => v.id === visitId);
  if (!visit) return null;

  const checklistItems = visit.checklistItems || [];
  const passedItems = checklistItems.filter((c) => c.status === 'OK' || c.status === 'Sesuai').length;

  return (
    <div
      id="visit-detail-backdrop"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 print:hidden animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        id="visit-detail-dialog"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
      >
        {/* Top Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50/80 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800 border border-teal-200">
                  Kunjungan Lapangan
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                  Kondisi: {visit.generalCondition}
                </span>
              </div>

              <h2 className="font-extrabold text-slate-900 text-lg leading-snug">
                {visit.businessName}
              </h2>

              <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1 font-medium text-slate-700">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {formatDateIndo(visit.date)} ({visit.time} WIB)
                </span>
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  Pengunjung: <strong>{visit.visitorName}</strong>
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  Ditemui: <strong>{visit.peopleMet}</strong>
                </span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs sm:text-sm">
          {/* Purpose */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Tujuan & Agenda Kunjungan
            </span>
            <p className="font-semibold text-slate-800">{visit.purpose}</p>
          </div>

          {/* Checklist Inspeksi (Rule 24, 25) */}
          {checklistItems.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                  Checklist & Evaluasi Inspeksi Standar ({passedItems}/{checklistItems.length} Sesuai)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {checklistItems.map((item) => (
                  <div
                    key={item.id}
                    className={`p-3 rounded-xl border flex items-center justify-between ${
                      item.status === 'OK' || item.status === 'Sesuai'
                        ? 'bg-emerald-50/40 border-emerald-200 text-emerald-950'
                        : item.status === 'Perlu Perbaikan'
                        ? 'bg-amber-50/50 border-amber-200 text-amber-950'
                        : 'bg-rose-50/50 border-rose-200 text-rose-950'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-xs">{item.category}</p>
                      <p className="text-[11px] text-slate-600">{item.item}</p>
                      {item.note && (
                        <p className="text-[10px] text-slate-500 italic mt-0.5">Catatan: {item.note}</p>
                      )}
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ml-2 ${
                        item.status === 'OK' || item.status === 'Sesuai'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : 'bg-amber-100 text-amber-900 border-amber-300'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Direct Findings / Positive & Negative Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 bg-emerald-50/60 rounded-xl border border-emerald-200 space-y-1">
              <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                Temuan Positif & Hal Baik
              </span>
              <p className="text-xs text-slate-700 leading-relaxed">
                {visit.positiveFindings || 'Kerapian staf dan pelayanan kasir sangat ramah dan responsif.'}
              </p>
            </div>

            <div className="p-3.5 bg-amber-50/60 rounded-xl border border-amber-200 space-y-1">
              <span className="text-[10px] font-bold text-amber-900 uppercase tracking-wider">
                Temuan Negatif & Kendala
              </span>
              <p className="text-xs text-slate-700 leading-relaxed">
                {visit.negativeFindings || 'Pencatatan kartu stok gudang bahan baku terlambat diisi 2 hari.'}
              </p>
            </div>
          </div>

          {/* Action Taken & Next Steps */}
          <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Tindakan Langsung di Tempat
            </span>
            <p className="text-slate-800 text-xs leading-relaxed">{visit.immediateAction}</p>
          </div>

          {/* Follow up Required */}
          <div className="p-3.5 bg-indigo-50/60 rounded-xl border border-indigo-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold text-indigo-900 uppercase tracking-wider">
                Tindak Lanjut yang Diperlukan (Follow-Up)
              </span>
              <p className="text-xs text-indigo-950 mt-0.5">{visit.followUpRequired}</p>
            </div>

            <button
              onClick={() =>
                openFormModal('action_plan', {
                  businessId: visit.businessId,
                  finding: `Temuan Kunjungan ${formatDateShort(visit.date)}: ${visit.negativeFindings || visit.followUpRequired}`,
                })
              }
              className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shrink-0 self-start sm:self-auto"
            >
              <ListTodo className="w-3.5 h-3.5" />
              <span>+ Buat Rencana Tindakan</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
