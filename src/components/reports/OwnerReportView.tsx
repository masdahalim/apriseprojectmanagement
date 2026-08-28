import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  FileText,
  Printer,
  Calendar,
  Building2,
  TrendingUp,
  Award,
  AlertOctagon,
  Clock,
  FileCheck2,
  CheckCircle2,
  Sparkles,
  Download,
  Edit3,
  Plus,
  Copy,
  Trash2,
  Layers,
  ChevronDown,
  Info,
  AlertTriangle,
  Lightbulb
} from 'lucide-react';
import {
  calculateBusinessHealth,
  formatCurrencyIDR,
  formatDateIndo,
  formatDateShort,
  getOverdueDays,
  getWaitingDays
} from '../../utils/formatters';
import { ReportEditModal } from './ReportEditModal';
import { OwnerReport } from '../../types';

export const OwnerReportView: React.FC = () => {
  const {
    businesses,
    projects,
    tasks,
    issues,
    decisions,
    achievements,
    reports,
    selectedReportId,
    setSelectedReportId,
    createReport,
    deleteReport,
    openConfirmDialog,
    showToast,
    activeManager
  } = useApp();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [reportToEdit, setReportToEdit] = useState<OwnerReport | null>(null);

  // Find active selected report, or fallback to first report or default skeleton
  const currentReport: OwnerReport =
    reports.find((r) => r.id === selectedReportId) ||
    reports[0] || {
      id: 'rep-default',
      title: 'LAPORAN KINERJA & OPERASIONAL MINGGUAN',
      periodType: 'weekly',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      authorName: activeManager?.name || 'Manajer Operasional',
      authorRole: activeManager?.signatureTitle || 'General Manager Operasional APRISE Group',
      businessScope: 'Seluruh Unit Bisnis (8 Unit)',
      status: 'Draft',
      executiveSummary: 'Laporan operasional siap disusun dan diedit.',
      createdAt: new Date().toISOString(),
    };

  // Projects designated for Owner Report
  const reportProjects = projects.filter(
    (p) => p.includeInOwnerReport || p.priority === 'Kritis' || p.condition === 'Terhambat'
  );

  // Critical open issues
  const reportIssues = issues.filter((i) => i.status !== 'Selesai');

  // Pending Owner Decisions
  const pendingDecisions = decisions.filter((d) => d.status === 'Menunggu Keputusan');

  // Business Performance Table
  const businessStats = businesses.map((biz) => {
    const stat = calculateBusinessHealth(biz.id, tasks, issues, projects);
    return {
      biz,
      ...stat,
    };
  });

  const overallAvgScore =
    businessStats.length > 0
      ? Math.round(businessStats.reduce((acc, b) => acc + b.completionRate, 0) / businessStats.length)
      : 87;

  // Handlers
  const handleOpenCreateModal = () => {
    setReportToEdit(null);
    setIsEditModalOpen(true);
  };

  const handleOpenEditModal = () => {
    setReportToEdit(currentReport);
    setIsEditModalOpen(true);
  };

  const handleDuplicateReport = () => {
    if (!currentReport) return;
    const duplicatedData: Omit<OwnerReport, 'id' | 'createdAt'> = {
      ...currentReport,
      title: `${currentReport.title} (Salinan)`,
      status: 'Draft',
      publishDate: new Date().toISOString().split('T')[0],
    };
    const created = createReport(duplicatedData);
    setSelectedReportId(created.id);
    showToast(`Laporan berhasil diduplikasi: "${created.title}".`);
  };

  const handleDeleteReport = () => {
    if (!currentReport) return;
    if (reports.length <= 1) {
      showToast('Minimal harus ada 1 dokumen laporan di dalam sistem.', 'error');
      return;
    }
    openConfirmDialog({
      title: 'Hapus Dokumen Laporan?',
      message: `Apakah Anda yakin ingin menghapus dokumen "${currentReport.title}"? Tindakan ini tidak dapat dibatalkan.`,
      confirmLabel: 'Ya, Hapus Laporan',
      onConfirm: () => {
        deleteReport(currentReport.id);
      },
    });
  };

  const handleCopyMarkdown = () => {
    const text = `*${currentReport.title}*
Periode: ${currentReport.periodLabel || `${formatDateIndo(currentReport.startDate)} - ${formatDateIndo(currentReport.endDate)}`}
Penyusun: ${currentReport.authorName} (${currentReport.authorRole || 'Manajer Operasional'})
Status: ${currentReport.status || 'Final'}

*1. RINGKASAN EKSEKUTIF MANAJEMEN*
${currentReport.executiveSummary}

*2. TINGKAT KEPATUHAN UNIT BISNIS*
Rata-rata Kepatuhan: ${overallAvgScore}%
${businessStats.map((b) => `• ${b.biz.name}: Kepatuhan ${b.completionRate}% | ${b.completedTasksCount}/${b.totalTasksCount} Tugas | Status ${b.health}`).join('\n')}

*3. SOROTAN & PENCAPAIAN UTAMA*
${
  currentReport.keyHighlights && currentReport.keyHighlights.length > 0
    ? currentReport.keyHighlights.map((h) => `• ${h}`).join('\n')
    : achievements.map((a) => `• [${a.businessName}] ${a.title}: ${a.description}`).join('\n')
}

*4. KENDALA LAPANGAN & TEMUAN KRITIS*
${currentReport.criticalNotes || (reportIssues.length > 0 ? reportIssues.map((i) => `• [${i.businessName}] ${i.title} (${i.priority})`).join('\n') : 'Tidak ada kendala kritis.')}

*5. PENGAJUAN KEPUTUSAN KE OWNER*
${currentReport.ownerRecommendations || (pendingDecisions.length > 0 ? pendingDecisions.map((d) => `• ${d.title} (${d.businessName}) - Rekomendasi: ${d.managerRecommendation}`).join('\n') : 'Tidak ada pengajuan tertunda.')}
`;

    navigator.clipboard.writeText(text).then(() => {
      showToast('Teks laporan berhasil disalin ke clipboard untuk WhatsApp / Email.');
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fade-in pb-16">
      {/* Control Header: Report Switcher & Action Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
              <FileCheck2 className="w-3.5 h-3.5" />
              <span>Owner & Executive Hub</span>
            </span>
            {currentReport.status === 'Draft' && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
                📝 Status: DRAFT (Bisa Diedit)
              </span>
            )}
            {currentReport.status === 'Final' && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                ✅ Status: FINAL (Siap Ekspor)
              </span>
            )}
            {currentReport.status === 'Disetujui' && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-300">
                🌟 Status: DISETUJUI OWNER
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 pt-1 flex-wrap">
            <label className="text-xs font-bold text-slate-500 shrink-0">Pilih Dokumen Laporan:</label>
            <div className="relative inline-block min-w-[260px] max-w-full">
              <select
                value={currentReport.id}
                onChange={(e) => setSelectedReportId(e.target.value)}
                className="w-full pl-3 pr-8 py-1.5 text-xs sm:text-sm font-bold text-slate-800 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none cursor-pointer"
              >
                {reports.map((rep) => (
                  <option key={rep.id} value={rep.id}>
                    {rep.title} ({rep.periodType === 'weekly' ? 'W' : rep.periodType === 'monthly' ? 'M' : 'Custom'} - {rep.status || 'Final'})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Action Buttons Toolbar */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleOpenCreateModal}
            className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
            title="Buat dokumen laporan baru"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-400" />
            <span>Buat Laporan Baru</span>
          </button>

          <button
            onClick={handleOpenEditModal}
            className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
            title="Edit isi ringkasan, pencapaian, dan rekomendasi laporan ini sebelum dicetak"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Laporan Ini</span>
          </button>

          <button
            onClick={handleDuplicateReport}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors border border-slate-200"
            title="Duplikasi laporan untuk periode baru"
          >
            <Copy className="w-3.5 h-3.5 text-slate-500" />
            <span>Duplikat</span>
          </button>

          <button
            onClick={handleCopyMarkdown}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors border border-slate-200"
            title="Salin isi ringkasan teks untuk dikirim via WA / Email"
          >
            <Copy className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Salin Teks</span>
          </button>

          {reports.length > 1 && (
            <button
              onClick={handleDeleteReport}
              className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold transition-colors border border-rose-200"
              title="Hapus dokumen laporan ini"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak / Ekspor PDF</span>
          </button>
        </div>
      </div>

      {/* Draft notice banner if applicable */}
      {currentReport.status === 'Draft' && (
        <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 flex items-center justify-between gap-3 text-xs text-amber-900 print:hidden">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Mode Draf Aktif:</strong> Laporan ini masih berstatus <strong>Draft</strong>. Anda dapat mengedit ringkasan eksekutif, butir pencapaian, dan rekomendasi sebelum mengekspor atau mencetak laporan final.
            </span>
          </div>
          <button
            onClick={handleOpenEditModal}
            className="px-3 py-1 bg-amber-700 hover:bg-amber-800 text-white font-bold rounded-lg text-xs shrink-0 transition-colors"
          >
            Edit Sekarang
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FORMAL PRINTABLE REPORT DOCUMENT                                          */}
      {/* ========================================================================= */}
      <div
        id="printable-owner-report"
        className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 space-y-8 shadow-xs max-w-5xl mx-auto print:border-none print:shadow-none print:p-0 print:m-0"
      >
        {/* Formal Header with APRISE Branding */}
        <div className="border-b-2 border-slate-800 pb-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-slate-900 text-white">
                  APRISE GROUP COMMAND CENTER
                </span>
                <span className="text-xs text-slate-500 font-semibold">
                  Multi-Business Operational Ecosystem
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-950 mt-1 uppercase tracking-tight">
                {currentReport.title}
              </h1>
              <p className="text-xs text-slate-600 font-medium mt-0.5">
                Cakupan: {currentReport.businessScope || 'Seluruh Unit Bisnis (8 Unit Usaha Terpadu)'}
              </p>
            </div>

            <div className="text-left sm:text-right space-y-1 text-xs text-slate-600">
              <p>
                <span className="font-semibold text-slate-800">Periode:</span>{' '}
                {currentReport.periodLabel || `${formatDateIndo(currentReport.startDate)} s/d ${formatDateIndo(currentReport.endDate)}`}
              </p>
              <p>
                <span className="font-semibold text-slate-800">Tanggal Terbit:</span>{' '}
                {formatDateIndo(currentReport.publishDate || currentReport.createdAt.split('T')[0])}
              </p>
              <p>
                <span className="font-semibold text-slate-800">Penyusun:</span>{' '}
                {currentReport.authorName || activeManager?.name || 'Manajer Operasional'}
              </p>
              <p className="text-[11px] text-slate-500">
                {currentReport.authorRole || activeManager?.signatureTitle || 'General Manager Operasional'}
              </p>
            </div>
          </div>
        </div>

        {/* 1. Ringkasan Eksekutif Manajemen (Rule 67, 72) */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-1 flex-1">
              <span>1. Ringkasan Eksekutif Manajemen (Executive Summary)</span>
            </h3>
            <button
              onClick={handleOpenEditModal}
              className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 print:hidden ml-2"
              title="Edit teks ringkasan eksekutif"
            >
              <Edit3 className="w-3 h-3" />
              <span>Edit</span>
            </button>
          </div>
          <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 leading-relaxed text-justify whitespace-pre-line">
            {currentReport.executiveSummary}
          </div>
        </div>

        {/* 2. Ringkasan Kinerja & Tingkat Kepatuhan 8 Unit Bisnis (Rule 72) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-1">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <span>2. Matriks Kinerja & Kepatuhan Unit Bisnis (Live Metrics)</span>
            </h3>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Rata-rata Kepatuhan Ekosistem: {overallAvgScore}%
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100/90 text-slate-700 border-y border-slate-300 font-bold">
                  <th className="py-2.5 px-3">Unit Usaha</th>
                  <th className="py-2.5 px-3">Kategori</th>
                  <th className="py-2.5 px-3 text-center">Tugas (Selesai/Total)</th>
                  <th className="py-2.5 px-3 text-center">Kepatuhan SOP</th>
                  <th className="py-2.5 px-3 text-center">Isu Kritis</th>
                  <th className="py-2.5 px-3 text-center">Skor Kesehatan</th>
                  <th className="py-2.5 px-3 text-center">Status Manajerial</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {businessStats.map((item) => (
                  <tr key={item.biz.id} className="hover:bg-slate-50/60">
                    <td className="py-2 px-3 font-bold text-slate-900">
                      {item.biz.name}
                    </td>
                    <td className="py-2 px-3 text-slate-600">{item.biz.category}</td>
                    <td className="py-2 px-3 text-center">
                      <span className="font-semibold text-slate-800">
                        {item.completedTasksCount}
                      </span>
                      <span className="text-slate-400">/{item.totalTasksCount}</span>
                    </td>
                    <td className="py-2 px-3 text-center">
                      <span
                        className={`font-bold ${
                          item.completionRate >= 85
                            ? 'text-emerald-700'
                            : item.completionRate >= 70
                            ? 'text-amber-700'
                            : 'text-rose-700'
                        }`}
                      >
                        {item.completionRate}%
                      </span>
                    </td>
                    <td className="py-2 px-3 text-center font-bold">
                      {item.openIssuesCount > 0 ? (
                        <span className="text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
                          {item.openIssuesCount} Isu
                        </span>
                      ) : (
                        <span className="text-slate-400 font-normal">0</span>
                      )}
                    </td>
                    <td className="py-2 px-3 text-center">
                      <span className="font-black text-slate-800">{item.completionRate}%</span>
                    </td>
                    <td className="py-2 px-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.health === 'Baik'
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.health === 'Perlu Perhatian'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {item.health}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 3. Status Proyek-Proyek Strategis Utama (Rule 71, 75) */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-1">
            <span>3. Status Proyek-Proyek Strategis Utama</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {reportProjects.slice(0, 4).map((proj) => (
              <div
                key={proj.id}
                className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-200 text-xs space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-bold text-slate-900 text-sm block">
                      {proj.name}
                    </span>
                    <span className="text-slate-500 text-[11px]">
                      {proj.businessName} • PIC: {proj.picName}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                      proj.condition === 'Selesai' || proj.condition === 'Ditutup'
                        ? 'bg-emerald-100 text-emerald-800'
                        : proj.condition === 'Berjalan'
                        ? 'bg-blue-100 text-blue-800'
                        : proj.condition === 'Perlu Perhatian'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {proj.condition} ({proj.progress}%)
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      proj.condition === 'Terhambat'
                        ? 'bg-rose-600'
                        : proj.condition === 'Perlu Perhatian'
                        ? 'bg-amber-500'
                        : 'bg-emerald-600'
                    }`}
                    style={{ width: `${proj.progress}%` }}
                  />
                </div>

                <p className="text-slate-600 text-[11px] leading-snug">
                  <strong>Evaluasi Manajer:</strong> {proj.managerAssessment}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Pencapaian & Sorotan Kinerja (Key Highlights) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-emerald-200 pb-1">
            <h3 className="text-xs font-bold text-emerald-900 uppercase tracking-wider flex items-center gap-1.5">
              <span>4. Sorotan & Pencapaian Utama Periode Ini</span>
            </h3>
            <button
              onClick={handleOpenEditModal}
              className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 print:hidden"
            >
              <Edit3 className="w-3 h-3" />
              <span>Sesuaikan Poin</span>
            </button>
          </div>

          {currentReport.keyHighlights && currentReport.keyHighlights.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {currentReport.keyHighlights.map((hl, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200 text-xs flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  <span className="text-slate-800 font-medium leading-relaxed">{hl}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {achievements.slice(0, 4).map((ach) => (
                <div
                  key={ach.id}
                  className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200 text-xs flex items-start gap-2.5"
                >
                  <Award className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-bold text-emerald-950 block">{ach.title}</span>
                    <p className="text-slate-600 text-[11px]">{ach.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 5. Kendala Lapangan & Temuan Kritis (Critical Notes) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-rose-200 pb-1">
            <h3 className="text-xs font-bold text-rose-900 uppercase tracking-wider flex items-center gap-1.5">
              <span>5. Kendala Lapangan & Temuan Kritis</span>
            </h3>
            <button
              onClick={handleOpenEditModal}
              className="text-[11px] font-bold text-rose-700 hover:text-rose-800 flex items-center gap-1 print:hidden"
            >
              <Edit3 className="w-3 h-3" />
              <span>Sesuaikan Kendala</span>
            </button>
          </div>

          {currentReport.criticalNotes ? (
            <div className="p-4 bg-rose-50/50 rounded-xl border border-rose-200 text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line">
              {currentReport.criticalNotes}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {reportIssues.slice(0, 4).map((iss) => (
                <div
                  key={iss.id}
                  className="p-3 bg-rose-50/40 rounded-xl border border-rose-200 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{iss.title}</span>
                    <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-rose-100 text-rose-800">
                      Prioritas {iss.priority}
                    </span>
                  </div>
                  <p className="text-slate-700 text-[11px]">{iss.description}</p>
                  {iss.rootCause && (
                    <p className="text-slate-500 text-[10px]">
                      <strong>Akar Masalah:</strong> {iss.rootCause}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 6. Keputusan yang Memerlukan Tindakan Owner (Rule 75) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-purple-200 pb-1">
            <h3 className="text-xs font-bold text-purple-900 uppercase tracking-wider flex items-center gap-1.5">
              <span>6. Pengajuan Keputusan Memerlukan Arahan Owner</span>
            </h3>
            <button
              onClick={handleOpenEditModal}
              className="text-[11px] font-bold text-purple-700 hover:text-purple-800 flex items-center gap-1 print:hidden"
            >
              <Edit3 className="w-3 h-3" />
              <span>Sesuaikan Usulan</span>
            </button>
          </div>

          {currentReport.ownerRecommendations ? (
            <div className="p-4 bg-purple-50/60 rounded-xl border border-purple-200 text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line">
              {currentReport.ownerRecommendations}
            </div>
          ) : pendingDecisions.length === 0 ? (
            <p className="text-xs text-slate-400 py-3 text-center">
              Tidak ada pengajuan persetujuan yang tertunda saat ini.
            </p>
          ) : (
            <div className="space-y-2">
              {pendingDecisions.map((dec) => (
                <div
                  key={dec.id}
                  className="p-3.5 bg-purple-50/60 rounded-xl border border-purple-200 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-purple-950 text-sm">{dec.title}</span>
                    {dec.estimatedCost ? (
                      <span className="font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-purple-200">
                        {formatCurrencyIDR(dec.estimatedCost)}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-slate-700 leading-relaxed">{dec.description}</p>
                  <div className="p-2 bg-white rounded border border-purple-100 text-[11px] space-y-0.5">
                    <p className="text-slate-800">
                      <strong>Rekomendasi Manajer:</strong> {dec.managerRecommendation}
                    </p>
                    <p className="text-rose-700">
                      <strong>Dampak Jika Tertunda:</strong> {dec.impactIfDelayed}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 7. Special Instructions (Optional) */}
        {currentReport.specialInstructions && (
          <div className="space-y-2 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
            <h4 className="font-bold text-slate-800">Catatan / Instruksi Khusus Tindak Lanjut:</h4>
            <p className="text-slate-600 leading-relaxed whitespace-pre-line">
              {currentReport.specialInstructions}
            </p>
          </div>
        )}

        {/* Formal Signature Box for Printing (Rule 67) */}
        <div className="pt-8 border-t border-slate-300 grid grid-cols-2 text-center text-xs text-slate-700">
          <div className="space-y-12">
            <p className="font-medium text-slate-500">Dilaporkan Oleh:</p>
            <div>
              <p className="font-bold text-slate-900 underline">
                {currentReport.authorName || activeManager?.name || 'Budi Santoso, S.T.'}
              </p>
              <p className="text-[11px] text-slate-500">
                {currentReport.authorRole || activeManager?.signatureTitle || activeManager?.role || 'Manajer Operasional APRISE Group'}
              </p>
            </div>
          </div>

          <div className="space-y-12">
            <p className="font-medium text-slate-500">Mengetahui / Menyetujui:</p>
            <div>
              <p className="font-bold text-slate-900 underline">Owner / Direktur Utama</p>
              <p className="text-[11px] text-slate-500">APRISE Group Indonesia</p>
            </div>
          </div>
        </div>
      </div>

      {/* Edit / Create Report Modal */}
      <ReportEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        reportToEdit={reportToEdit}
      />
    </div>
  );
};
