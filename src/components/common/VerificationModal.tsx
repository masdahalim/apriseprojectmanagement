import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Task, ActionPlan } from '../../types';
import {
  ShieldCheck,
  CheckCircle2,
  RotateCcw,
  X,
  FileCheck,
  User,
  Building2,
  Calendar,
  AlertTriangle
} from 'lucide-react';
import { formatDateIndo } from '../../utils/formatters';

export const VerificationModal: React.FC = () => {
  const { verificationModal, closeVerificationModal, verifyTask, verifyActionPlan } = useApp();
  const [reopenReason, setReopenReason] = useState('');
  const [isRejecting, setIsRejecting] = useState(false);

  if (!verificationModal.isOpen || !verificationModal.item) return null;

  const item = verificationModal.item;
  const isTask = verificationModal.type === 'task';
  const task = isTask ? (item as Task) : null;
  const plan = !isTask ? (item as ActionPlan) : null;

  const title = isTask ? task?.name : plan?.correctiveAction;
  const picName = isTask ? task?.picName : plan?.picName;
  const businessName = isTask ? task?.businessName : plan?.businessName;
  const proofNote = isTask ? task?.completionProof || task?.completionNote : plan?.proofNote;
  const proofUrl = isTask ? task?.completionProofUrl : plan?.proofUrl;
  const completedDate = isTask ? task?.completedAt : plan?.createdAt;

  const handleApprove = () => {
    if (isTask) {
      verifyTask(item.id, true);
    } else {
      verifyActionPlan(item.id, true);
    }
    closeVerificationModal();
  };

  const handleReopen = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reopenReason.trim()) return;

    if (isTask) {
      verifyTask(item.id, false, reopenReason.trim());
    } else {
      verifyActionPlan(item.id, false, reopenReason.trim());
    }
    closeVerificationModal();
  };

  return (
    <div
      id="verification-modal-backdrop"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 print:hidden animate-in fade-in duration-150"
      onClick={closeVerificationModal}
    >
      <div
        id="verification-modal-card"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-lg leading-tight">
                Verifikasi Penyelesaian Pekerjaan
              </h2>
              <p className="text-xs text-slate-500">
                Pemeriksaan kualitas & bukti oleh Manajer Operasional
              </p>
            </div>
          </div>
          <button
            onClick={closeVerificationModal}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Details */}
        <div className="space-y-4 text-sm mb-6">
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Nama Pekerjaan / Tindakan
              </span>
              <p className="font-semibold text-slate-900 text-base mt-0.5">{title}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/60 text-xs">
              <div className="flex items-center gap-1.5 text-slate-600">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                <span className="truncate">{businessName}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-600">
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-medium text-slate-800">{picName}</span>
              </div>
            </div>
          </div>

          {/* Proof Section */}
          <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-200/80">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs mb-2">
              <FileCheck className="w-4 h-4 text-emerald-600" />
              <span>Bukti Pengerjaan & Catatan PIC</span>
            </div>
            <p className="text-xs text-slate-800 bg-white p-3 rounded-lg border border-emerald-200/60 whitespace-pre-wrap leading-relaxed">
              {proofNote || 'PIC telah menyelesaikan pekerjaan tanpa catatan tambahan.'}
            </p>
            {completedDate && (
              <p className="text-[10px] text-slate-500 mt-2 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-400" />
                Selesai dikerjakan: {formatDateIndo(completedDate, true)}
              </p>
            )}
          </div>

          {/* Reopen form if toggled */}
          {isRejecting ? (
            <form onSubmit={handleReopen} className="p-4 bg-rose-50 rounded-xl border border-rose-200 space-y-3">
              <div className="flex items-center gap-2 text-rose-800 font-bold text-xs">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>Wajib Isi Alasan Membuka Kembali:</span>
              </div>
              <textarea
                id="input-reopen-reason"
                required
                rows={3}
                value={reopenReason}
                onChange={(e) => setReopenReason(e.target.value)}
                placeholder="Contoh: Suhu pendingin masih di atas target, mohon periksa sambungan kabel sensor lagi..."
                className="w-full text-xs p-2.5 bg-white rounded-lg border border-rose-300 text-slate-900 focus:ring-2 focus:ring-rose-500 outline-hidden"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsRejecting(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-lg"
                >
                  Batal
                </button>
                <button
                  id="btn-confirm-reopen"
                  type="submit"
                  disabled={!reopenReason.trim()}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50 rounded-lg"
                >
                  Kirim & Buka Kembali
                </button>
              </div>
            </form>
          ) : null}
        </div>

        {/* Action Buttons */}
        {!isRejecting && (
          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              id="btn-trigger-reopen"
              type="button"
              onClick={() => setIsRejecting(true)}
              className="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl border border-rose-200 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Buka Kembali</span>
            </button>

            <button
              id="btn-approve-verification"
              type="button"
              onClick={handleApprove}
              className="flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-xl shadow-sm shadow-emerald-200 transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Setujui (Selesai)</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
