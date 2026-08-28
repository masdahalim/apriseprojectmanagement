import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { OwnerReport, ReportStatus } from '../../types';
import {
  X,
  FileText,
  Sparkles,
  Calendar,
  User,
  Plus,
  Trash2,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  FileCheck,
  Building2,
  Layers,
  HelpCircle
} from 'lucide-react';
import { calculateBusinessHealth, formatDateIndo } from '../../utils/formatters';

interface ReportEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  reportToEdit?: OwnerReport | null;
}

export const ReportEditModal: React.FC<ReportEditModalProps> = ({
  isOpen,
  onClose,
  reportToEdit,
}) => {
  const {
    businesses,
    projects,
    tasks,
    issues,
    decisions,
    achievements,
    activeManager,
    createReport,
    updateReport,
    showToast,
  } = useApp();

  const isEditing = Boolean(reportToEdit);

  // Form states
  const [title, setTitle] = useState('');
  const [periodType, setPeriodType] = useState<'weekly' | 'monthly' | 'custom'>('weekly');
  const [periodLabel, setPeriodLabel] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [publishDate, setPublishDate] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [authorRole, setAuthorRole] = useState('');
  const [businessScope, setBusinessScope] = useState('Seluruh Unit Bisnis (8 Unit)');
  const [status, setStatus] = useState<ReportStatus>('Final');
  const [executiveSummary, setExecutiveSummary] = useState('');
  const [keyHighlights, setKeyHighlights] = useState<string[]>([]);
  const [newHighlightText, setNewHighlightText] = useState('');
  const [criticalNotes, setCriticalNotes] = useState('');
  const [ownerRecommendations, setOwnerRecommendations] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');

  const [activeTab, setActiveTab] = useState<'general' | 'summary' | 'highlights' | 'recommendations'>('general');

  // Initialize or reset form when modal opens or reportToEdit changes
  useEffect(() => {
    if (isOpen) {
      if (reportToEdit) {
        setTitle(reportToEdit.title);
        setPeriodType(reportToEdit.periodType);
        setPeriodLabel(reportToEdit.periodLabel || '');
        setStartDate(reportToEdit.startDate);
        setEndDate(reportToEdit.endDate);
        setPublishDate(reportToEdit.publishDate || new Date().toISOString().split('T')[0]);
        setAuthorName(reportToEdit.authorName);
        setAuthorRole(reportToEdit.authorRole || activeManager?.signatureTitle || activeManager?.role || 'Manajer Operasional APRISE');
        setBusinessScope(reportToEdit.businessScope || 'Seluruh Unit Bisnis (8 Unit)');
        setStatus(reportToEdit.status || 'Final');
        setExecutiveSummary(reportToEdit.executiveSummary);
        setKeyHighlights(reportToEdit.keyHighlights || []);
        setCriticalNotes(reportToEdit.criticalNotes || '');
        setOwnerRecommendations(reportToEdit.ownerRecommendations || '');
        setSpecialInstructions(reportToEdit.specialInstructions || '');
      } else {
        // Default new report setup
        const today = new Date();
        const past7Days = new Date(today);
        past7Days.setDate(today.getDate() - 6);

        const startStr = past7Days.toISOString().split('T')[0];
        const endStr = today.toISOString().split('T')[0];

        setTitle('LAPORAN KINERJA & OPERASIONAL MINGGUAN (DRAFT)');
        setPeriodType('weekly');
        setPeriodLabel(`Minggu Berjalan (${formatDateIndo(startStr)} - ${formatDateIndo(endStr)})`);
        setStartDate(startStr);
        setEndDate(endStr);
        setPublishDate(endStr);
        setAuthorName(activeManager?.name || 'Budi Santoso, S.T., M.M.');
        setAuthorRole(activeManager?.signatureTitle || activeManager?.role || 'General Manager Operasional APRISE Group');
        setBusinessScope('Seluruh Unit Bisnis (8 Unit)');
        setStatus('Draft');
        setExecutiveSummary(
          `Secara keseluruhan performa operasional 8 unit bisnis APRISE pada periode ini berjalan terkendali. Kepatuhan checklist SOP mencapai rata-rata 88%. Koordinasi antar tim cabang dan pusat logistik berjalan sesuai target SLA.`
        );
        setKeyHighlights([
          'Penyelesaian 100% target pemeliharaan sarana & kebersihan outlet.',
          'Penurunan tingkat kendala operasional harian berkat inspeksi rutin berkala.',
        ]);
        setCriticalNotes('');
        setOwnerRecommendations('');
        setSpecialInstructions('');
      }
      setNewHighlightText('');
      setActiveTab('general');
    }
  }, [isOpen, reportToEdit, activeManager]);

  if (!isOpen) return null;

  // Smart Auto-Generator of Executive Summary & Recommendations based on real app data
  const handleAutoGenerateSummary = () => {
    // Calculate total stats
    const totalProjects = projects.length;
    const completedProjects = projects.filter((p) => p.condition === 'Selesai' || p.currentStage === 'Ditutup').length;
    const problematicProjects = projects.filter((p) => p.condition === 'Terhambat' || p.condition === 'Perlu Perhatian').length;
    
    const openIssues = issues.filter((i) => i.status !== 'Selesai');
    const urgentIssues = openIssues.filter((i) => i.priority === 'Kritis' || i.priority === 'Mendesak');
    
    const pendingDec = decisions.filter((d) => d.status === 'Menunggu Keputusan');

    // Overall compliance estimation
    let totalScore = 0;
    businesses.forEach((biz) => {
      const h = calculateBusinessHealth(biz.id, tasks, issues, projects);
      totalScore += h.completionRate;
    });
    const avgCompliance = businesses.length > 0 ? Math.round(totalScore / businesses.length) : 85;

    const generatedSummary = `Secara keseluruhan kinerja operasional 8 unit bisnis APRISE pada periode ini berada dalam tingkat kepatuhan rata-rata ${avgCompliance}%. Sebanyak ${completedProjects} dari ${totalProjects} proyek strategis telah tuntas dengan baik. Saat ini tercatat ${openIssues.length} isu operasional terbuka (${urgentIssues.length} prioritas tinggi/kritis) yang sedang dalam penanganan aktif tim teknis. Terdapat ${pendingDec.length} permohonan keputusan strategis dan persetujuan belanja modal yang membutuhkan arahan dari Owner/Direksi.`;

    setExecutiveSummary(generatedSummary);
    showToast('Ringkasan eksekutif berhasil disusun otomatis dari data sistem.');
  };

  const handlePullAchievements = () => {
    const freshHighlights = achievements.map((a) => `${a.title} (${a.businessName}) - ${a.description}`);
    if (freshHighlights.length > 0) {
      setKeyHighlights(freshHighlights);
      showToast(`${freshHighlights.length} pencapaian berhasil ditarik ke dalam laporan.`);
    } else {
      showToast('Tidak ada data pencapaian baru ditemukan.', 'info');
    }
  };

  const handlePullIssues = () => {
    const openIssues = issues.filter((i) => i.status !== 'Selesai');
    if (openIssues.length > 0) {
      const notes = openIssues
        .map(
          (iss, idx) =>
            `${idx + 1}. [${iss.businessName}] ${iss.title} (${iss.priority}): ${iss.description}${
              iss.rootCause ? ` | Akar Masalah: ${iss.rootCause}` : ''
            }`
        )
        .join('\n');
      setCriticalNotes(notes);
      showToast(`${openIssues.length} kendala lapangan berhasil dirangkum.`);
    } else {
      setCriticalNotes('Tidak ada kendala kritis atau isu lapangan yang tertunda pada periode ini.');
      showToast('Seluruh isu operasional dalam kondisi terselesaikan.', 'info');
    }
  };

  const handlePullDecisions = () => {
    const pendingDec = decisions.filter((d) => d.status === 'Menunggu Keputusan');
    if (pendingDec.length > 0) {
      const recs = pendingDec
        .map(
          (d, idx) =>
            `${idx + 1}. ${d.title} (${d.businessName})\n   • Rekomendasi Manajer: ${d.managerRecommendation}\n   • Dampak Bila Tertunda: ${d.impactIfDelayed}${
              d.estimatedCost ? `\n   • Estimasi Anggaran: Rp ${d.estimatedCost.toLocaleString('id-ID')}` : ''
            }`
        )
        .join('\n\n');
      setOwnerRecommendations(recs);
      showToast(`${pendingDec.length} usulan keputusan berhasil dimuat.`);
    } else {
      setOwnerRecommendations('Tidak ada pengajuan keputusan mendesak yang memerlukan tindakan Owner pada periode ini.');
      showToast('Tidak ada keputusan tertunda saat ini.', 'info');
    }
  };

  const handleAddHighlight = () => {
    if (!newHighlightText.trim()) return;
    setKeyHighlights([...keyHighlights, newHighlightText.trim()]);
    setNewHighlightText('');
  };

  const handleRemoveHighlight = (index: number) => {
    setKeyHighlights(keyHighlights.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      showToast('Judul laporan tidak boleh kosong.', 'error');
      return;
    }
    if (!startDate || !endDate) {
      showToast('Rentang tanggal laporan wajib diisi.', 'error');
      return;
    }

    const reportData = {
      title: title.trim(),
      periodType,
      periodLabel: periodLabel.trim() || undefined,
      startDate,
      endDate,
      publishDate: publishDate || new Date().toISOString().split('T')[0],
      authorName: authorName.trim() || activeManager?.name || 'Budi Santoso',
      authorRole: authorRole.trim() || activeManager?.signatureTitle || 'Manajer Operasional APRISE',
      businessScope: businessScope.trim() || 'Seluruh Unit Bisnis (8 Unit)',
      status,
      executiveSummary: executiveSummary.trim(),
      keyHighlights,
      criticalNotes: criticalNotes.trim(),
      ownerRecommendations: ownerRecommendations.trim(),
      specialInstructions: specialInstructions.trim(),
    };

    if (isEditing && reportToEdit) {
      updateReport(reportToEdit.id, reportData);
    } else {
      createReport(reportData);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-xs">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                {isEditing ? 'Edit & Kustomisasi Laporan Owner' : 'Buat Dokumen Laporan Owner Baru'}
              </h2>
              <p className="text-xs text-slate-500">
                Sesuaikan teks, ringkasan, dan rekomendasi sebelum dicetak atau diekspor ke PDF
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-white px-6 gap-2 text-xs font-bold text-slate-600 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('general')}
            className={`py-3 px-3.5 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'general'
                ? 'border-emerald-600 text-emerald-800 font-black'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            <FileCheck className="w-4 h-4" />
            <span>1. Informasi & Periode</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('summary')}
            className={`py-3 px-3.5 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'summary'
                ? 'border-emerald-600 text-emerald-800 font-black'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>2. Ringkasan Eksekutif</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('highlights')}
            className={`py-3 px-3.5 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'highlights'
                ? 'border-emerald-600 text-emerald-800 font-black'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>3. Sorotan Pencapaian ({keyHighlights.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('recommendations')}
            className={`py-3 px-3.5 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'recommendations'
                ? 'border-emerald-600 text-emerald-800 font-black'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            <span>4. Kendala & Rekomendasi Owner</span>
          </button>
        </div>

        {/* Modal Form Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: General & Period Information */}
          {activeTab === 'general' && (
            <div className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Judul Dokumen Laporan <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: LAPORAN KINERJA & OPERASIONAL MINGGUAN (W34)"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white shadow-2xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">Status Dokumen</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ReportStatus)}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white shadow-2xs"
                  >
                    <option value="Draft">📝 Draft (Sedang Disusun)</option>
                    <option value="Final">✅ Final (Siap Diekspor / Dicetak)</option>
                    <option value="Disetujui">🌟 Disetujui (Telah Diterima Owner)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">Tipe Periode</label>
                  <select
                    value={periodType}
                    onChange={(e) => setPeriodType(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
                  >
                    <option value="weekly">Mingguan (Weekly)</option>
                    <option value="monthly">Bulanan (Monthly)</option>
                    <option value="custom">Kustom (Custom Range)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Tanggal Mulai <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Tanggal Selesai <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Keterangan Label Periode (Opsional)
                  </label>
                  <input
                    type="text"
                    value={periodLabel}
                    onChange={(e) => setPeriodLabel(e.target.value)}
                    placeholder="Contoh: Minggu ke-34 (18 - 24 Agustus 2026)"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">Tanggal Terbit Laporan</label>
                  <input
                    type="date"
                    value={publishDate}
                    onChange={(e) => setPublishDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">Nama Penyusun Laporan</label>
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Nama Lengkap & Gelar"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">Jabatan Resmi Penyusun</label>
                  <input
                    type="text"
                    value={authorRole}
                    onChange={(e) => setAuthorRole(e.target.value)}
                    placeholder="Contoh: General Manager Operasional"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">Cakupan Unit Bisnis</label>
                  <input
                    type="text"
                    value={businessScope}
                    onChange={(e) => setBusinessScope(e.target.value)}
                    placeholder="Contoh: Seluruh Unit Bisnis (8 Unit)"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Executive Summary */}
          {activeTab === 'summary' && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-emerald-50/70 rounded-xl border border-emerald-200">
                <div className="flex items-center gap-2 text-emerald-900 text-xs">
                  <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>Bantuan Ringkasan Otomatis:</strong> Susun narasi eksekutif secara instan berdasarkan metrik riil kepatuhan 8 unit usaha.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleAutoGenerateSummary}
                  className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 transition-colors shadow-2xs"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Auto-Generate Ringkasan</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Paragraf Ringkasan Eksekutif (Executive Summary Narration) <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={8}
                  required
                  value={executiveSummary}
                  onChange={(e) => setExecutiveSummary(e.target.value)}
                  placeholder="Tuliskan narasi tinjauan umum manajerial yang komprehensif, padat, dan jelas mengenai performa seluruh lini bisnis..."
                  className="w-full p-4 text-xs sm:text-sm text-slate-800 leading-relaxed rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white shadow-2xs font-normal"
                />
                <p className="text-[11px] text-slate-400">
                  Tip: Paragraf ini akan langsung ditampilkan di Bagian 1 Dokumen Cetak Laporan Eksekutif untuk Owner & Direksi.
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: Key Highlights & Achievements */}
          {activeTab === 'highlights' && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-blue-50 rounded-xl border border-blue-200">
                <div className="text-blue-900 text-xs">
                  <strong>Sorotan Utama:</strong> Poin-poin pencapaian operasional kunci yang berhasil diselesaikan pada periode laporan.
                </div>
                <button
                  type="button"
                  onClick={handlePullAchievements}
                  className="px-3 py-1.5 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 transition-colors shadow-2xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Tarik dari Pencapaian Sistem</span>
                </button>
              </div>

              {/* Add New Highlight Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newHighlightText}
                  onChange={(e) => setNewHighlightText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddHighlight();
                    }
                  }}
                  placeholder="Ketik butir pencapaian baru lalu tekan Tambah..."
                  className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
                />
                <button
                  type="button"
                  onClick={handleAddHighlight}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah</span>
                </button>
              </div>

              {/* Highlights List */}
              <div className="space-y-2">
                {keyHighlights.length === 0 ? (
                  <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-xl text-xs text-slate-400">
                    Belum ada butir pencapaian yang ditambahkan. Ketik di atas atau klik "Tarik dari Pencapaian Sistem".
                  </div>
                ) : (
                  keyHighlights.map((hl, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-3 p-3 bg-emerald-50/50 rounded-xl border border-emerald-200/80 text-xs group"
                    >
                      <div className="flex items-start gap-2 text-slate-800">
                        <span className="font-bold text-emerald-700 mt-0.5">•</span>
                        <span className="leading-relaxed">{hl}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveHighlight(idx)}
                        className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition-colors"
                        title="Hapus butir ini"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 4: Critical Notes & Owner Recommendations */}
          {activeTab === 'recommendations' && (
            <div className="space-y-6 animate-fade-in">
              {/* Critical Notes */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    <span>Catatan Kendala Lapangan & Temuan Kritis</span>
                  </label>
                  <button
                    type="button"
                    onClick={handlePullIssues}
                    className="text-xs font-bold text-rose-700 hover:text-rose-800 hover:underline flex items-center gap-1"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Tarik dari Isu Terbuka</span>
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={criticalNotes}
                  onChange={(e) => setCriticalNotes(e.target.value)}
                  placeholder="Tuliskan kendala lapangan kritis, risiko stok, atau masalah peralatan yang membutuhkan perhatian..."
                  className="w-full p-3 text-xs text-slate-800 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
                />
              </div>

              {/* Owner Recommendations */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4 text-purple-600" />
                    <span>Pengajuan Keputusan & Rekomendasi Strategis ke Owner</span>
                  </label>
                  <button
                    type="button"
                    onClick={handlePullDecisions}
                    className="text-xs font-bold text-purple-700 hover:text-purple-800 hover:underline flex items-center gap-1"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    <span>Tarik dari Keputusan Tertunda</span>
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={ownerRecommendations}
                  onChange={(e) => setOwnerRecommendations(e.target.value)}
                  placeholder="Tuliskan usulan keputusan persetujuan anggaran, renovasi, atau kebijakan strategis yang diajukan ke Owner..."
                  className="w-full p-3 text-xs text-slate-800 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
                />
              </div>

              {/* Special Follow-up Instructions */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 block">
                  Instruksi / Catatan Khusus Tindak Lanjut (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="Contoh: Lampiran laporan finansial rinci disediakan terpisah oleh Divisi Keuangan..."
                  className="w-full p-3 text-xs text-slate-800 rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
                />
              </div>
            </div>
          )}

          {/* Modal Footer Buttons */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-slate-500 flex items-center gap-1">
              <span className="font-semibold">Penyusun:</span> {authorName || activeManager?.name} (
              {status === 'Final' ? 'Siap Cetak' : status})
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 sm:flex-none px-4 py-2.5 border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                className="flex-1 sm:flex-none px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isEditing ? 'Simpan Perubahan Laporan' : 'Terbitkan Laporan Baru'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
