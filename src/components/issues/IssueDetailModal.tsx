import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { IssueStatus, PriorityLevel } from '../../types';
import {
  AlertOctagon,
  X,
  Building2,
  Calendar,
  User,
  ListTodo,
  CheckSquare,
  History,
  AlertTriangle,
  Flame,
  CheckCircle2
} from 'lucide-react';
import { formatDateIndo, formatDateShort } from '../../utils/formatters';

interface Props {
  issueId: string;
  onClose: () => void;
}

export const IssueDetailModal: React.FC<Props> = ({ issueId, onClose }) => {
  const {
    issues,
    updateIssue,
    openFormModal,
    actionPlans,
    tasks,
    activityLogs,
  } = useApp();

  const issue = issues.find((i) => i.id === issueId);
  if (!issue) return null;

  const linkedActionPlans = actionPlans.filter((a) => a.issueId === issue.id);
  const linkedTasks = tasks.filter((t) => t.issueId === issue.id);

  const handleStatusChange = (status: IssueStatus) => {
    updateIssue(issue.id, { status });
  };

  const logs = activityLogs.filter(
    (l) => l.entityId === issue.id || (l.entityType === 'issue' && l.entityName.includes(issue.title))
  );

  return (
    <div
      id="issue-detail-backdrop"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 print:hidden animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        id="issue-detail-dialog"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
      >
        {/* Top Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50/80 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              <AlertOctagon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                  {issue.category}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    issue.priority === 'Kritis'
                      ? 'bg-rose-100 text-rose-800 border-rose-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  Prioritas {issue.priority}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                  Sumber: {issue.source}
                </span>
              </div>

              <h2 className="font-extrabold text-slate-900 text-lg leading-snug">
                {issue.title}
              </h2>

              <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                <strong className="text-slate-700">{issue.businessName}</strong>
                <span>• Dilaporkan: {formatDateIndo(issue.reportedDate)}</span>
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
          {/* Status Changer Toolbar */}
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="font-bold text-slate-700 text-xs">Status Masalah:</span>
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {(['Baru', 'Dianalisis', 'Rencana Tindakan', 'Dikerjakan', 'Selesai'] as IssueStatus[]).map(
                (st) => (
                  <button
                    key={st}
                    onClick={() => handleStatusChange(st)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      issue.status === st
                        ? 'bg-slate-900 text-white shadow-2xs font-bold'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Description & Details */}
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Deskripsi Masalah / Temuan</span>
            <p className="p-3 bg-white rounded-xl border border-slate-200 text-slate-800 leading-relaxed">
              {issue.description}
            </p>
          </div>

          {/* Root Cause & Impact */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 bg-amber-50/60 rounded-xl border border-amber-200/80 space-y-1">
              <span className="text-[10px] font-bold text-amber-900 uppercase tracking-wider">
                Akar Masalah (Root Cause)
              </span>
              <p className="text-slate-800 text-xs leading-relaxed">
                {issue.rootCause || 'Sedang dalam analisis investigasi lapangan.'}
              </p>
            </div>

            <div className="p-3.5 bg-rose-50/60 rounded-xl border border-rose-200/80 space-y-1">
              <span className="text-[10px] font-bold text-rose-900 uppercase tracking-wider">
                Dampak Operasional / Finansial
              </span>
              <p className="text-slate-800 text-xs leading-relaxed">
                {issue.impact || 'Dapat menurunkan kualitas layanan & kepuasan pelanggan.'}
              </p>
            </div>
          </div>

          {/* Connected Action Plans or Tasks */}
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">
                Tindak Lanjut & Rencana Perbaikan
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    openFormModal('action_plan', {
                      issueId: issue.id,
                      businessId: issue.businessId,
                      finding: issue.title,
                      rootCause: issue.rootCause || '',
                    })
                  }
                  className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  <ListTodo className="w-3.5 h-3.5" />
                  <span>+ Rencana Tindakan</span>
                </button>
              </div>
            </div>

            {linkedActionPlans.length === 0 ? (
              <p className="text-xs text-slate-400 p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                Belum ada rencana tindakan formal untuk masalah ini.
              </p>
            ) : (
              <div className="space-y-2">
                {linkedActionPlans.map((act) => (
                  <div
                    key={act.id}
                    className="p-3 bg-indigo-50/40 rounded-xl border border-indigo-200 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between font-bold text-indigo-950">
                      <span>{act.correctiveAction}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-indigo-100 text-indigo-800">
                        {act.status}
                      </span>
                    </div>
                    <p className="text-slate-600">Pencegahan: {act.preventiveAction}</p>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                      <span>PIC: {act.picName}</span>
                      <span>Target: {formatDateShort(act.dueDate)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
