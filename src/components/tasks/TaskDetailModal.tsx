import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { TaskStatus, PriorityLevel } from '../../types';
import {
  CheckSquare,
  X,
  Building2,
  Calendar,
  User,
  FolderKanban,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  Plus,
  Send,
  Trash2,
  Edit2
} from 'lucide-react';
import { formatDateIndo, formatDateShort, getOverdueDays } from '../../utils/formatters';

interface Props {
  taskId: string;
  onClose: () => void;
}

export const TaskDetailModal: React.FC<Props> = ({ taskId, onClose }) => {
  const {
    tasks,
    updateTask,
    completeTaskWithProof,
    openVerificationModal,
    activityLogs,
  } = useApp();

  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [completionProof, setCompletionProof] = useState('');
  const [completionNote, setCompletionNote] = useState('');
  const [isFinishing, setIsFinishing] = useState(false);

  const task = tasks.find((t) => t.id === taskId);
  if (!task) return null;

  const isOverdue = task.status !== 'Selesai' && getOverdueDays(task.dueDate) > 0;
  const isPendingVerification = task.status === 'Menunggu Verifikasi';
  const isCompleted = task.status === 'Selesai';

  const subtasks = task.subtasks || [];
  const completedSubtasks = subtasks.filter((s) => s.isCompleted).length;

  const handleToggleSubtask = (subtaskId: string) => {
    const updated = subtasks.map((s) =>
      s.id === subtaskId ? { ...s, isCompleted: !s.isCompleted } : s
    );
    const newProgress =
      updated.length > 0
        ? Math.round((updated.filter((s) => s.isCompleted).length / updated.length) * 100)
        : task.progress;

    updateTask(task.id, {
      subtasks: updated,
      progress: newProgress,
      status: newProgress === 100 && task.status === 'Belum Dimulai' ? 'Dikerjakan' : task.status,
    });
  };

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;

    const newSub = {
      id: `sub-${Date.now()}`,
      title: newSubtaskTitle.trim(),
      isCompleted: false,
    };

    const updated = [...subtasks, newSub];
    const newProgress = Math.round(
      (updated.filter((s) => s.isCompleted).length / updated.length) * 100
    );

    updateTask(task.id, {
      subtasks: updated,
      progress: newProgress,
    });

    setNewSubtaskTitle('');
  };

  const handleDeleteSubtask = (subtaskId: string) => {
    const updated = subtasks.filter((s) => s.id !== subtaskId);
    const newProgress =
      updated.length > 0
        ? Math.round((updated.filter((s) => s.isCompleted).length / updated.length) * 100)
        : 0;

    updateTask(task.id, {
      subtasks: updated,
      progress: newProgress,
    });
  };

  const handleFinishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!completionProof.trim() && !completionNote.trim()) return;

    completeTaskWithProof(
      task.id,
      completionProof.trim() || 'Tugas telah selesai dan siap diverifikasi.',
      completionNote.trim()
    );
    setIsFinishing(false);
  };

  const taskLogs = activityLogs.filter(
    (l) => l.entityId === task.id || (l.entityType === 'task' && l.entityName.includes(task.name))
  );

  return (
    <div
      id="task-detail-backdrop"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 print:hidden animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        id="task-detail-dialog"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50/80 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              <CheckSquare className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    task.priority === 'Kritis'
                      ? 'bg-rose-100 text-rose-800 border-rose-200'
                      : task.priority === 'Mendesak'
                      ? 'bg-amber-100 text-amber-800 border-amber-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  Prioritas {task.priority}
                </span>

                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    isCompleted
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      : isPendingVerification
                      ? 'bg-teal-100 text-teal-800 border-teal-200'
                      : isOverdue
                      ? 'bg-rose-100 text-rose-800 border-rose-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {task.status}
                </span>

                {isOverdue && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                    Terlambat {getOverdueDays(task.dueDate)} Hari
                  </span>
                )}
              </div>

              <h2 className="font-extrabold text-slate-900 text-lg leading-snug">
                {task.name}
              </h2>

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                <span className="flex items-center gap-1 font-medium text-slate-700">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  {task.businessName}
                </span>
                {task.projectName && (
                  <span className="flex items-center gap-1 text-blue-700">
                    <FolderKanban className="w-3.5 h-3.5" />
                    {task.projectName}
                  </span>
                )}
              </div>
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
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs sm:text-sm">
          {/* Metadata Card */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3.5 bg-slate-50 rounded-xl border border-slate-200">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">PIC</span>
              <p className="font-bold text-slate-900 mt-0.5">{task.picName}</p>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Batas Waktu</span>
              <p className="font-bold text-slate-900 mt-0.5">{formatDateShort(task.dueDate)}</p>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Kompleksitas</span>
              <p className="font-bold text-slate-700 mt-0.5">{task.complexity}</p>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Progres Tugas</span>
              <p className="font-bold text-emerald-700 mt-0.5">{task.progress}%</p>
            </div>
          </div>

          {/* Description */}
          {task.description && (
            <div className="space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Instruksi / Rincian</span>
              <p className="p-3 bg-white rounded-xl border border-slate-200 text-slate-700 leading-relaxed">
                {task.description}
              </p>
            </div>
          )}

          {/* Reopen note if any */}
          {task.reopenReason && (
            <div className="p-3.5 bg-rose-50 rounded-xl border border-rose-200 text-rose-900 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-xs">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>Pekerjaan Dibuka Kembali oleh Manajer:</span>
              </div>
              <p className="text-xs">{task.reopenReason}</p>
            </div>
          )}

          {/* Subtasks Checklist (Rule 22) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">
                Langkah Pengerjaan / Subtask ({completedSubtasks}/{subtasks.length})
              </span>
              <span className="text-xs font-semibold text-emerald-700">{task.progress}% Selesai</span>
            </div>

            {/* Checklist */}
            <div className="space-y-1.5">
              {subtasks.map((sub) => (
                <div
                  key={sub.id}
                  onClick={() => handleToggleSubtask(sub.id)}
                  className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    sub.isCompleted
                      ? 'bg-emerald-50/50 border-emerald-200 text-slate-500 line-through'
                      : 'bg-white border-slate-200 text-slate-800 hover:border-emerald-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={sub.isCompleted}
                      onChange={() => {}} // Handled by div click
                      className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="text-xs font-medium">{sub.title}</span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSubtask(sub.id);
                    }}
                    className="text-slate-300 hover:text-rose-500 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Subtask input */}
            <form onSubmit={handleAddSubtask} className="flex gap-2 pt-1">
              <input
                type="text"
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                placeholder="+ Tambah langkah pengerjaan..."
                className="flex-1 px-3 py-1.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-900 outline-hidden focus:bg-white"
              />
              <button
                type="submit"
                disabled={!newSubtaskTitle.trim()}
                className="px-3 py-1.5 bg-slate-900 text-white rounded-xl text-xs font-bold disabled:opacity-40 hover:bg-slate-800"
              >
                Tambah
              </button>
            </form>
          </div>

          {/* Proof of Completion Section (Rule 23) */}
          {(task.completionProof || task.completionNote) && (
            <div className="p-3.5 bg-emerald-50/70 rounded-xl border border-emerald-200 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-emerald-900">
                <span className="flex items-center gap-1.5">
                  <FileCheck className="w-4 h-4 text-emerald-700" />
                  Bukti Pengerjaan (Diajukan PIC)
                </span>
                {task.completedAt && (
                  <span className="text-[10px] text-emerald-700">
                    {formatDateIndo(task.completedAt, true)}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-emerald-100">
                {task.completionProof || task.completionNote}
              </p>
              {task.verifierName && (
                <p className="text-[10px] text-slate-500">
                  Diverifikasi oleh: <strong>{task.verifierName}</strong> pada{' '}
                  {task.verifiedAt && formatDateShort(task.verifiedAt)}
                </p>
              )}
            </div>
          )}

          {/* Submit Finish Form when toggled */}
          {isFinishing && (
            <form onSubmit={handleFinishSubmit} className="p-4 bg-emerald-50 rounded-xl border border-emerald-300 space-y-3">
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Kirim Bukti Pengerjaan ke Manajer Operasional:</span>
              </div>
              <div>
                <textarea
                  required
                  rows={3}
                  value={completionProof}
                  onChange={(e) => setCompletionProof(e.target.value)}
                  placeholder="Jelaskan bukti penyelesaian (contoh: Pemasangan sensor baru telah selesai, suhu stabil di 4°C, SOP telah ditempel di dinding dapur)..."
                  className="w-full text-xs p-2.5 bg-white rounded-lg border border-emerald-300 text-slate-900 outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsFinishing(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={!completionProof.trim()}
                  className="px-4 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg"
                >
                  Kirim untuk Verifikasi
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3">
          <div className="text-xs text-slate-500">
            Status: <strong className="text-slate-900">{task.status}</strong>
          </div>

          <div className="flex items-center gap-2">
            {!isCompleted && !isPendingVerification && !isFinishing && (
              <button
                type="button"
                onClick={() => setIsFinishing(true)}
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-xs transition-all"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Tandai Selesai (Kirim Bukti)</span>
              </button>
            )}

            {isPendingVerification && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openVerificationModal('task', task);
                }}
                className="flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Buka Verifikasi Manajer</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
