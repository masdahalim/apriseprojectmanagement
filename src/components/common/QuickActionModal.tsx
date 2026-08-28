import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  FolderKanban,
  CheckSquare,
  AlertOctagon,
  Compass,
  ListTodo,
  FileCheck2,
  X
} from 'lucide-react';

export const QuickActionModal: React.FC = () => {
  const { isQuickActionOpen, setIsQuickActionOpen, openFormModal } = useApp();

  if (!isQuickActionOpen) return null;

  const actions = [
    {
      id: 'project',
      title: 'Buat Proyek Baru',
      description: 'Inisiasi proyek peningkatan, standarisasi, atau perbaikan operasional.',
      icon: FolderKanban,
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/70',
      action: () => openFormModal('project'),
    },
    {
      id: 'task',
      title: 'Buat Tugas Operasional',
      description: 'Tugaskan pekerjaan spesifik kepada PIC dengan batas waktu dan prioritas.',
      icon: CheckSquare,
      color: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100/70',
      action: () => openFormModal('task'),
    },
    {
      id: 'issue',
      title: 'Catat Masalah & Temuan',
      description: 'Dokumentasikan kendala di lapangan, keluhan pelanggan, atau alat rusak.',
      icon: AlertOctagon,
      color: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100/70',
      action: () => openFormModal('issue'),
    },
    {
      id: 'visit',
      title: 'Catat Kunjungan Lapangan',
      description: 'Rekam hasil inspeksi langsung Manajer Operasional ke unit bisnis.',
      icon: Compass,
      color: 'bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100/70',
      action: () => openFormModal('visit'),
    },
    {
      id: 'action_plan',
      title: 'Buat Rencana Tindakan',
      description: 'Susun langkah perbaikan berbasis akar penyebab masalah temuan.',
      icon: ListTodo,
      color: 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100/70',
      action: () => openFormModal('action_plan'),
    },
    {
      id: 'decision',
      title: 'Ajukan Keputusan Owner',
      description: 'Eskalasi persetujuan anggaran, renovasi, pengadaan alat atau staf ke Owner.',
      icon: FileCheck2,
      color: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100/70',
      action: () => openFormModal('decision'),
    },
  ];

  return (
    <div
      id="quick-action-backdrop"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 print:hidden animate-in fade-in duration-150"
      onClick={() => setIsQuickActionOpen(false)}
    >
      <div
        id="quick-action-dialog"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150"
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900 leading-tight">Pusat Aksi Cepat</h2>
            <p className="text-xs text-slate-500 mt-0.5">Pilih jenis tindakan yang ingin dibuat segera</p>
          </div>
          <button
            id="btn-close-quick-action"
            onClick={() => setIsQuickActionOpen(false)}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {actions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.id}
                id={`btn-quick-create-${act.id}`}
                onClick={() => {
                  setIsQuickActionOpen(false);
                  act.action();
                }}
                className={`p-4 rounded-xl border text-left flex flex-col justify-between transition-all group ${act.color}`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-lg bg-white shadow-xs">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-sm text-slate-900 group-hover:text-slate-950">
                    {act.title}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{act.description}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
