import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { OwnerDecision, DecisionStatus } from '../../types';
import {
  FileCheck2,
  X,
  Building2,
  Calendar,
  DollarSign,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
  HelpCircle,
  PauseCircle,
  User,
  Sparkles
} from 'lucide-react';
import { formatCurrencyIDR, formatDateIndo, formatDateShort, getWaitingDays } from '../../utils/formatters';

interface Props {
  decisionId: string;
  onClose: () => void;
}

export const OwnerDecisionDetailModal: React.FC<Props> = ({ decisionId, onClose }) => {
  const { decisions, recordOwnerDecision } = useApp();

  const decision = decisions.find((d) => d.id === decisionId);
  const [selectedStatus, setSelectedStatus] = useState<DecisionStatus>('Disetujui');
  const [ownerNote, setOwnerNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!decision) return null;

  const waitDays = getWaitingDays(decision.createdAt);
  const isPending = decision.status === 'Menunggu Keputusan';

  const handleSubmitDecision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerNote.trim()) return;

    recordOwnerDecision(decision.id, selectedStatus, ownerNote.trim());
    onClose();
  };

  return (
    <div
      id="owner-decision-backdrop"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 print:hidden animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        id="owner-decision-dialog"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50/80 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                  {decision.category}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    decision.urgency === 'Kritis'
                      ? 'bg-rose-100 text-rose-800 border-rose-200'
                      : decision.urgency === 'Mendesak'
                      ? 'bg-amber-100 text-amber-800 border-amber-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  Urgensi: {decision.urgency}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    decision.status === 'Disetujui'
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      : decision.status === 'Ditolak'
                      ? 'bg-rose-100 text-rose-800 border-rose-200'
                      : decision.status === 'Revisi'
                      ? 'bg-blue-100 text-blue-800 border-blue-200'
                      : 'bg-amber-100 text-amber-900 border-amber-200 animate-pulse'
                  }`}
                >
                  {decision.status}
                </span>
              </div>

              <h2 className="font-extrabold text-slate-900 text-lg leading-snug">
                {decision.title}
              </h2>

              <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1 font-medium text-slate-700">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  {decision.businessName}
                </span>
                {decision.estimatedCost ? (
                  <span className="flex items-center gap-1 text-slate-900 font-bold">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                    Biaya: {formatCurrencyIDR(decision.estimatedCost)}
                  </span>
                ) : null}
                {isPending && (
                  <span className="flex items-center gap-1 text-amber-700 font-semibold">
                    <Clock className="w-3.5 h-3.5" />
                    Menunggu {waitDays} Hari
                  </span>
                )}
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
          {/* Latar Belakang & Deskripsi */}
          <div className="space-y-3">
            {decision.background && (
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Latar Belakang & Konteks Lapangan
                </span>
                <p className="text-slate-800 leading-relaxed">{decision.background}</p>
              </div>
            )}

            <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Rincian Usulan
              </span>
              <p className="text-slate-800 leading-relaxed whitespace-pre-wrap">
                {decision.description}
              </p>
            </div>
          </div>

          {/* Opsi Keputusan (Rule 30) */}
          {decision.options && decision.options.length > 0 && (
            <div className="space-y-2">
              <span className="font-bold text-slate-900 text-xs uppercase tracking-wider block">
                Pilihan Alternatif Keputusan (Analisis Manajer)
              </span>

              <div className="space-y-2">
                {decision.options.map((opt, idx) => (
                  <div
                    key={opt.id || idx}
                    className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-slate-900 text-xs">
                        Pilihan {String.fromCharCode(65 + idx)}: {opt.title}
                      </h4>
                      {opt.estimatedCost ? (
                        <span className="text-xs font-bold text-slate-700">
                          {formatCurrencyIDR(opt.estimatedCost)}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-slate-600 text-xs">{opt.description}</p>
                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                      {opt.pros && (
                        <span className="text-emerald-700">
                          <strong>Kelebihan:</strong> {opt.pros}
                        </span>
                      )}
                      {opt.cons && (
                        <span className="text-rose-700">
                          <strong>Kekurangan/Risiko:</strong> {opt.cons}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Rekomendasi Manajer & Dampak Jika Terlambat (Rule 31) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 bg-emerald-50/70 rounded-xl border border-emerald-200 space-y-1">
              <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
                Rekomendasi Manajer Operasional
              </span>
              <p className="text-slate-800 text-xs font-medium leading-relaxed">
                {decision.managerRecommendation}
              </p>
            </div>

            <div className="p-3.5 bg-rose-50/70 rounded-xl border border-rose-200 space-y-1">
              <span className="text-[10px] font-bold text-rose-800 uppercase tracking-wider block">
                Dampak Jika Terlambat Diputuskan
              </span>
              <p className="text-slate-800 text-xs leading-relaxed">
                {decision.impactIfDelayed}
              </p>
            </div>
          </div>

          {/* Already decided info */}
          {!isPending && decision.decisionNotes && (
            <div className="p-4 bg-slate-900 text-white rounded-xl space-y-1.5 shadow-sm">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-emerald-400">
                  Keputusan Telah Ditetapkan Owner ({decision.status})
                </span>
                {decision.decidedAt && (
                  <span className="text-slate-400 text-[10px]">
                    {formatDateIndo(decision.decidedAt, true)}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-200 leading-relaxed italic">
                "{decision.decisionNotes}"
              </p>
            </div>
          )}

          {/* Form Pengambilan Keputusan Owner (Rule 32) */}
          {isPending && (
            <form
              onSubmit={handleSubmitDecision}
              className="p-4 bg-purple-50/70 rounded-xl border border-purple-200 space-y-3"
            >
              <div className="flex items-center gap-2 text-purple-950 font-bold text-xs">
                <FileCheck2 className="w-4 h-4 text-purple-600" />
                <span>Panel Keputusan Owner:</span>
              </div>

              {/* Status Radio / Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { status: 'Disetujui', label: 'Setujui', color: 'bg-emerald-600' },
                  { status: 'Ditolak', label: 'Tolak', color: 'bg-rose-600' },
                  { status: 'Revisi', label: 'Minta Revisi', color: 'bg-blue-600' },
                  { status: 'Ditunda', label: 'Tunda', color: 'bg-amber-600' },
                ].map((item) => (
                  <button
                    key={item.status}
                    type="button"
                    onClick={() => setSelectedStatus(item.status as DecisionStatus)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                      selectedStatus === item.status
                        ? `${item.color} text-white shadow-xs`
                        : 'bg-white text-slate-700 border border-purple-200 hover:bg-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div>
                <textarea
                  required
                  rows={3}
                  value={ownerNote}
                  onChange={(e) => setOwnerNote(e.target.value)}
                  placeholder={`Wajib berikan catatan/arahan Owner untuk status '${selectedStatus}'...`}
                  className="w-full text-xs p-2.5 bg-white rounded-lg border border-purple-200 text-slate-900 outline-hidden focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="submit"
                  disabled={!ownerNote.trim()}
                  className="px-5 py-2 text-xs font-bold text-white bg-slate-950 hover:bg-slate-800 disabled:opacity-50 rounded-xl shadow-xs"
                >
                  Tetapkan Keputusan Owner
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
