import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  FolderKanban,
  CheckSquare,
  AlertOctagon,
  Compass,
  ListTodo,
  FileCheck2,
  Building2,
  Plus,
  Trash2
} from 'lucide-react';
import {
  ProjectCategory,
  PriorityLevel,
  TaskComplexity,
  IssueCategory,
  IssueSource,
  DecisionCategory,
  UrgencyLevel,
  BusinessCategory
} from '../../types';

export const FormModal: React.FC = () => {
  const {
    formModal,
    closeFormModal,
    businesses,
    projects,
    issues,
    pics,
    createProject,
    createTask,
    createIssue,
    createVisit,
    createActionPlan,
    createOwnerDecision,
    createBusiness,
  } = useApp();

  if (!formModal.isOpen || !formModal.type) return null;

  const type = formModal.type;
  const initial = formModal.initialData || {};

  // Form states based on entity type
  // Business ID default
  const defaultBizId = initial.businessId || (businesses.length > 0 ? businesses[0].id : '');

  // 1. Project fields
  const [pName, setPName] = useState(initial.name || '');
  const [pBizId, setPBizId] = useState(defaultBizId);
  const [pCategory, setPCategory] = useState<ProjectCategory>('Operasional');
  const [pBg, setPBg] = useState('');
  const [pProblem, setPProblem] = useState('');
  const [pObjective, setPObjective] = useState('');
  const [pTarget, setPTarget] = useState('');
  const [pPic, setPPic] = useState('');
  const [pStartDate, setPStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [pEndDate, setPEndDate] = useState('');
  const [pPriority, setPPriority] = useState<PriorityLevel>('Normal');
  const [pReport, setPReport] = useState(true);

  // 2. Task fields
  const [tName, setTName] = useState(initial.name || '');
  const [tBizId, setTBizId] = useState(defaultBizId);
  const [tProjId, setTProjId] = useState(initial.projectId || '');
  const [tPic, setTPic] = useState('');
  const [tDueDate, setTDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [tPriority, setTPriority] = useState<PriorityLevel>('Normal');
  const [tComplexity, setTComplexity] = useState<TaskComplexity>('Sedang');
  const [tDesc, setTDesc] = useState('');
  const [tSubtasks, setTSubtasks] = useState<string[]>(['']);

  // 3. Issue fields
  const [iTitle, setITitle] = useState(initial.title || '');
  const [iBizId, setIBizId] = useState(defaultBizId);
  const [iCategory, setICategory] = useState<IssueCategory>('Kerapian & Kebersihan');
  const [iSource, setISource] = useState<IssueSource>('Inspeksi Langsung');
  const [iPriority, setIPriority] = useState<PriorityLevel>('Mendesak');
  const [iDesc, setIDesc] = useState('');
  const [iRootCause, setIRootCause] = useState('');
  const [iImpact, setIImpact] = useState('');

  // 4. Visit fields
  const [vBizId, setVBizId] = useState(defaultBizId);
  const [vDate, setVDate] = useState(new Date().toISOString().split('T')[0]);
  const [vTime, setVTime] = useState('10:00');
  const [vVisitor, setVVisitor] = useState('Budi Santoso (Manajer Operasional)');
  const [vPeopleMet, setVPeopleMet] = useState('');
  const [vPurpose, setVPurpose] = useState('');
  const [vGeneralCond, setVGeneralCond] = useState('Perlu Perhatian');
  const [vPositive, setVPositive] = useState('');
  const [vNegative, setVNegative] = useState('');
  const [vImmediate, setVImmediate] = useState('');
  const [vFollowUp, setVFollowUp] = useState('');

  // 5. Action Plan fields
  const [aBizId, setABizId] = useState(defaultBizId);
  const [aIssueId, setAIssueId] = useState(initial.issueId || '');
  const [aFinding, setAFinding] = useState(initial.finding || '');
  const [aRootCause, setARootCause] = useState(initial.rootCause || '');
  const [aCorrective, setACorrective] = useState('');
  const [aPreventive, setAPreventive] = useState('');
  const [aPic, setAPic] = useState('');
  const [aDueDate, setADueDate] = useState('');

  // 6. Decision fields
  const [dTitle, setDTitle] = useState(initial.title || '');
  const [dBizId, setDBizId] = useState(defaultBizId);
  const [dCategory, setDCategory] = useState<DecisionCategory>('Peralatan');
  const [dCost, setDCost] = useState<number | ''>('');
  const [dUrgency, setDUrgency] = useState<UrgencyLevel>('Mendesak');
  const [dDesc, setDDesc] = useState('');
  const [dBg, setDBg] = useState('');
  const [dRecom, setDRecom] = useState('');
  const [dImpact, setDImpact] = useState('');
  const [dOptATitle, setDOptATitle] = useState('');
  const [dOptACost, setDOptACost] = useState<number | ''>('');
  const [dOptADesc, setDOptADesc] = useState('');
  const [dOptBTitle, setDOptBTitle] = useState('');
  const [dOptBCost, setDOptBCost] = useState<number | ''>('');
  const [dOptBDesc, setDOptBDesc] = useState('');

  // 7. Business fields
  const [bName, setBName] = useState('');
  const [bCategory, setBCategory] = useState<BusinessCategory>('F&B');
  const [bLocation, setBLocation] = useState('');
  const [bManager, setBManager] = useState('');
  const [bDesc, setBDesc] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (type === 'project') {
      const selectedBiz = businesses.find((b) => b.id === pBizId);
      createProject({
        name: pName,
        businessId: pBizId,
        businessName: selectedBiz?.name || '',
        category: pCategory,
        background: pBg,
        mainProblem: pProblem,
        objective: pObjective,
        targetResult: pTarget,
        picName: pPic,
        startDate: pStartDate,
        endDate: pEndDate || pStartDate,
        priority: pPriority,
        currentStage: 'Perencanaan',
        condition: 'Berjalan',
        managerAssessment: 'Sesuai Rencana',
        includeInOwnerReport: pReport,
        progress: 0,
        notes: '',
        deliverables: [],
      });
    } else if (type === 'task') {
      const selectedBiz = businesses.find((b) => b.id === tBizId);
      const selectedProj = projects.find((p) => p.id === tProjId);
      const subtaskObjects = tSubtasks
        .filter((s) => s.trim())
        .map((s, idx) => ({
          id: `sub-${Date.now()}-${idx}`,
          title: s.trim(),
          isCompleted: false,
        }));

      createTask({
        name: tName,
        businessId: tBizId,
        businessName: selectedBiz?.name || '',
        projectId: tProjId || undefined,
        projectName: selectedProj?.name || undefined,
        picName: tPic,
        dueDate: tDueDate,
        priority: tPriority,
        complexity: tComplexity,
        status: 'Belum Dimulai',
        progress: 0,
        description: tDesc,
        subtasks: subtaskObjects,
      });
    } else if (type === 'issue') {
      const selectedBiz = businesses.find((b) => b.id === iBizId);
      createIssue({
        title: iTitle,
        businessId: iBizId,
        businessName: selectedBiz?.name || '',
        category: iCategory,
        source: iSource,
        priority: iPriority,
        status: 'Baru',
        description: iDesc,
        rootCause: iRootCause,
        impact: iImpact,
        reportedDate: new Date().toISOString().split('T')[0],
      });
    } else if (type === 'visit') {
      const selectedBiz = businesses.find((b) => b.id === vBizId);
      createVisit({
        businessId: vBizId,
        businessName: selectedBiz?.name || '',
        date: vDate,
        time: vTime,
        visitorName: vVisitor,
        peopleMet: vPeopleMet,
        purpose: vPurpose,
        generalCondition: vGeneralCond,
        positiveFindings: vPositive,
        negativeFindings: vNegative,
        immediateAction: vImmediate,
        followUpRequired: vFollowUp,
        checklistItems: [
          { id: 'chk-1', category: 'Kebersihan & Kerapian', item: 'Kebersihan area utama & meja pelanggan', status: 'OK' },
          { id: 'chk-2', category: 'Peralatan', item: 'Kondisi fungsi alat kerja & mesin pendingin', status: 'Perlu Perbaikan' },
          { id: 'chk-3', category: 'Stok & Inventaris', item: 'Kelengkapan stok & keteraturan kartu stok', status: 'OK' },
          { id: 'chk-4', category: 'Pelayanan & SOP', item: 'Kepatuhan greeting kasir & kecepatan layanan', status: 'OK' },
          { id: 'chk-5', category: 'Disiplin Staf', item: 'Seragam rapi, identitas & kebersihan diri', status: 'OK' },
        ],
      });
    } else if (type === 'action_plan') {
      const selectedBiz = businesses.find((b) => b.id === aBizId);
      createActionPlan({
        businessId: aBizId,
        businessName: selectedBiz?.name || '',
        issueId: aIssueId || undefined,
        finding: aFinding,
        rootCause: aRootCause,
        correctiveAction: aCorrective,
        preventiveAction: aPreventive,
        picName: aPic,
        dueDate: aDueDate,
        status: 'Direncanakan',
      });
    } else if (type === 'decision') {
      const selectedBiz = businesses.find((b) => b.id === dBizId);
      const options = [];
      if (dOptATitle) {
        options.push({
          id: 'opt-a',
          title: dOptATitle,
          description: dOptADesc,
          estimatedCost: typeof dOptACost === 'number' ? dOptACost : undefined,
        });
      }
      if (dOptBTitle) {
        options.push({
          id: 'opt-b',
          title: dOptBTitle,
          description: dOptBDesc,
          estimatedCost: typeof dOptBCost === 'number' ? dOptBCost : undefined,
        });
      }

      createOwnerDecision({
        title: dTitle,
        businessId: dBizId,
        businessName: selectedBiz?.name || '',
        category: dCategory,
        estimatedCost: typeof dCost === 'number' ? dCost : undefined,
        urgency: dUrgency,
        status: 'Menunggu Keputusan',
        description: dDesc,
        background: dBg,
        managerRecommendation: dRecom,
        impactIfDelayed: dImpact,
        options: options.length > 0 ? options : undefined,
        isDiscussed: false,
      });
    } else if (type === 'business') {
      createBusiness({
        name: bName,
        category: bCategory,
        location: bLocation,
        managerName: bManager,
        description: bDesc,
        isActive: true,
      });
    }

    closeFormModal();
  };

  const getModalTitle = () => {
    switch (type) {
      case 'project':
        return { title: 'Buat Proyek Baru', icon: FolderKanban, color: 'bg-emerald-600' };
      case 'task':
        return { title: 'Buat Tugas Operasional', icon: CheckSquare, color: 'bg-blue-600' };
      case 'issue':
        return { title: 'Catat Masalah & Temuan', icon: AlertOctagon, color: 'bg-amber-600' };
      case 'visit':
        return { title: 'Catat Kunjungan Lapangan', icon: Compass, color: 'bg-teal-600' };
      case 'action_plan':
        return { title: 'Buat Rencana Tindakan (CAPA)', icon: ListTodo, color: 'bg-indigo-600' };
      case 'decision':
        return { title: 'Ajukan Keputusan Owner', icon: FileCheck2, color: 'bg-purple-600' };
      case 'business':
        return { title: 'Tambah Unit Bisnis Baru', icon: Building2, color: 'bg-slate-900' };
    }
  };

  const modalMeta = getModalTitle();
  const Icon = modalMeta.icon;

  return (
    <div
      id="universal-form-backdrop"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 print:hidden animate-in fade-in duration-150"
      onClick={closeFormModal}
    >
      <div
        id="universal-form-dialog"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl text-white ${modalMeta.color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 text-lg leading-tight">
                {modalMeta.title}
              </h2>
              <p className="text-xs text-slate-500">Isi data lengkap sesuai standar operasional APRISE</p>
            </div>
          </div>
          <button
            onClick={closeFormModal}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs sm:text-sm">
          {/* 1. PROJECT FORM */}
          {type === 'project' && (
            <>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nama Proyek *</label>
                <input
                  type="text"
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="Contoh: Standarisasi Display Visual & Penerangan Butik"
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Unit Bisnis *</label>
                  <select
                    value={pBizId}
                    onChange={(e) => setPBizId(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  >
                    {businesses.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Kategori Proyek</label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  >
                    <option value="Operasional">Operasional</option>
                    <option value="Penjualan">Penjualan</option>
                    <option value="SDM">SDM</option>
                    <option value="Peralatan">Peralatan</option>
                    <option value="Pemeliharaan">Pemeliharaan</option>
                    <option value="Kualitas">Kualitas</option>
                    <option value="Pelayanan">Pelayanan</option>
                    <option value="Keuangan">Keuangan</option>
                    <option value="Pemasaran">Pemasaran</option>
                    <option value="Gudang">Gudang</option>
                    <option value="Sistem">Sistem</option>
                    <option value="Perbaikan">Perbaikan</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Latar Belakang Proyek</label>
                  <textarea
                    rows={2}
                    value={pBg}
                    onChange={(e) => setPBg(e.target.value)}
                    placeholder="Alasan inisiasi proyek..."
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Masalah Utama yang Diselesaikan</label>
                  <textarea
                    rows={2}
                    value={pProblem}
                    onChange={(e) => setPProblem(e.target.value)}
                    placeholder="Kendala konkret yang ada..."
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Tujuan Proyek</label>
                  <input
                    type="text"
                    value={pObjective}
                    onChange={(e) => setPObjective(e.target.value)}
                    placeholder="Tujuan yang ingin dicapai..."
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Target Hasil Konkret</label>
                  <input
                    type="text"
                    value={pTarget}
                    onChange={(e) => setPTarget(e.target.value)}
                    placeholder="Hasil terukur (contoh: Peningkatan kepatuhan 95%)..."
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">PIC (Penanggung Jawab) *</label>
                  <input
                    type="text"
                    required
                    value={pPic}
                    onChange={(e) => setPPic(e.target.value)}
                    placeholder="Nama PIC..."
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Target Selesai *</label>
                  <input
                    type="date"
                    required
                    value={pEndDate}
                    onChange={(e) => setPEndDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Prioritas</label>
                  <select
                    value={pPriority}
                    onChange={(e) => setPPriority(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Mendesak">Mendesak</option>
                    <option value="Kritis">Kritis</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 bg-purple-50 rounded-xl border border-purple-200 text-xs">
                <input
                  type="checkbox"
                  id="chk-p-report"
                  checked={pReport}
                  onChange={(e) => setPReport(e.target.checked)}
                  className="w-4 h-4 rounded text-purple-600"
                />
                <label htmlFor="chk-p-report" className="text-purple-900 font-bold cursor-pointer">
                  Tampilkan otomatis di Laporan Manajemen Owner
                </label>
              </div>
            </>
          )}

          {/* 2. TASK FORM */}
          {type === 'task' && (
            <>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nama Tugas *</label>
                <input
                  type="text"
                  required
                  value={tName}
                  onChange={(e) => setTName(e.target.value)}
                  placeholder="Contoh: Kalibrasi sensor suhu & pembersihan kondensor freezer"
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Unit Bisnis *</label>
                  <select
                    value={tBizId}
                    onChange={(e) => setTBizId(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  >
                    {businesses.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Proyek Terkait (Opsional)</label>
                  <select
                    value={tProjId}
                    onChange={(e) => setTProjId(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  >
                    <option value="">-- Bukan Bagian Proyek --</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.businessName})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">PIC (Penanggung Jawab) *</label>
                  <input
                    type="text"
                    required
                    list="staff-list-task"
                    value={tPic}
                    onChange={(e) => setTPic(e.target.value)}
                    placeholder="Pilih atau ketik nama staf..."
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  />
                  <datalist id="staff-list-task">
                    {pics
                      .filter((p) => !tBizId || p.businessId === tBizId)
                      .map((p) => (
                        <option key={p.id} value={p.name}>
                          {p.role} - {p.businessName}
                        </option>
                      ))}
                  </datalist>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Batas Waktu *</label>
                  <input
                    type="date"
                    required
                    value={tDueDate}
                    onChange={(e) => setTDueDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Prioritas</label>
                  <select
                    value={tPriority}
                    onChange={(e) => setTPriority(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Mendesak">Mendesak</option>
                    <option value="Kritis">Kritis</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Deskripsi / Petunjuk Kerja</label>
                <textarea
                  rows={2}
                  value={tDesc}
                  onChange={(e) => setTDesc(e.target.value)}
                  placeholder="Detail instruksi langkah kerja..."
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                />
              </div>

              {/* Subtasks */}
              <div className="space-y-2">
                <label className="font-bold text-slate-700 block">Langkah-Langkah Subtask (Opsional)</label>
                {tSubtasks.map((sub, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      value={sub}
                      onChange={(e) => {
                        const copy = [...tSubtasks];
                        copy[idx] = e.target.value;
                        setTSubtasks(copy);
                      }}
                      placeholder={`Langkah ${idx + 1}...`}
                      className="flex-1 p-2 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-900 outline-hidden"
                    />
                    {tSubtasks.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setTSubtasks(tSubtasks.filter((_, i) => i !== idx))}
                        className="text-slate-400 hover:text-rose-500 px-2"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setTSubtasks([...tSubtasks, ''])}
                  className="text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Langkah Subtask</span>
                </button>
              </div>
            </>
          )}

          {/* 3. ISSUE FORM */}
          {type === 'issue' && (
            <>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Judul Masalah / Temuan *</label>
                <input
                  type="text"
                  required
                  value={iTitle}
                  onChange={(e) => setITitle(e.target.value)}
                  placeholder="Contoh: Suhu freezer melonjak 12°C di atas batas aman"
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Unit Bisnis *</label>
                  <select
                    value={iBizId}
                    onChange={(e) => setIBizId(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  >
                    {businesses.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Kategori Masalah</label>
                  <select
                    value={iCategory}
                    onChange={(e) => setICategory(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  >
                    <option value="Kerapian & Kebersihan">Kerapian & Kebersihan</option>
                    <option value="Peralatan & Mesin">Peralatan & Mesin</option>
                    <option value="Stok & Inventaris">Stok & Inventaris</option>
                    <option value="Pelayanan & Pelanggan">Pelayanan & Pelanggan</option>
                    <option value="Kepatuhan SOP">Kepatuhan SOP</option>
                    <option value="Disiplin Staf">Disiplin Staf</option>
                    <option value="Keuangan & Kasir">Keuangan & Kasir</option>
                    <option value="Fasilitas & Bangunan">Fasilitas & Bangunan</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Sumber Temuan</label>
                  <select
                    value={iSource}
                    onChange={(e) => setISource(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  >
                    <option value="Inspeksi Langsung">Inspeksi Langsung</option>
                    <option value="Keluhan Pelanggan">Keluhan Pelanggan</option>
                    <option value="Laporan Karyawan">Laporan Karyawan</option>
                    <option value="Audit Internal">Audit Internal</option>
                    <option value="Rekomendasi Manajer">Rekomendasi Manajer</option>
                    <option value="Kerusakan Alat">Kerusakan Alat</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Prioritas</label>
                  <select
                    value={iPriority}
                    onChange={(e) => setIPriority(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  >
                    <option value="Kritis">Kritis</option>
                    <option value="Mendesak">Mendesak</option>
                    <option value="Normal">Normal</option>
                    <option value="Rendah">Rendah</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Deskripsi Masalah</label>
                <textarea
                  rows={2}
                  value={iDesc}
                  onChange={(e) => setIDesc(e.target.value)}
                  placeholder="Jelaskan kondisi faktual di lapangan..."
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Akar Masalah (Root Cause)</label>
                  <input
                    type="text"
                    value={iRootCause}
                    onChange={(e) => setIRootCause(e.target.value)}
                    placeholder="Penyebab mendasar terjadinya masalah..."
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Dampak</label>
                  <input
                    type="text"
                    value={iImpact}
                    onChange={(e) => setIImpact(e.target.value)}
                    placeholder="Dampak pada operasional/finansial..."
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  />
                </div>
              </div>
            </>
          )}

          {/* 4. VISIT FORM */}
          {type === 'visit' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Unit Bisnis *</label>
                  <select
                    value={vBizId}
                    onChange={(e) => setVBizId(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  >
                    {businesses.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Tanggal *</label>
                    <input
                      type="date"
                      required
                      value={vDate}
                      onChange={(e) => setVDate(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Waktu</label>
                    <input
                      type="text"
                      value={vTime}
                      onChange={(e) => setVTime(e.target.value)}
                      placeholder="10:00"
                      className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Tujuan & Agenda Kunjungan *</label>
                <input
                  type="text"
                  required
                  value={vPurpose}
                  onChange={(e) => setVPurpose(e.target.value)}
                  placeholder="Contoh: Inspeksi kelayakan cold storage & kecepatan pelayanan kasir"
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Pengunjung (Manajer)</label>
                  <input
                    type="text"
                    value={vVisitor}
                    onChange={(e) => setVVisitor(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Orang yang Ditemui di Lokasi</label>
                  <input
                    type="text"
                    value={vPeopleMet}
                    onChange={(e) => setVPeopleMet(e.target.value)}
                    placeholder="Contoh: Rian (Kepala Dapur), Sita (Kasir)"
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Temuan Positif</label>
                  <textarea
                    rows={2}
                    value={vPositive}
                    onChange={(e) => setVPositive(e.target.value)}
                    placeholder="Hal baik yang ditemukan..."
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Temuan Negatif</label>
                  <textarea
                    rows={2}
                    value={vNegative}
                    onChange={(e) => setVNegative(e.target.value)}
                    placeholder="Kendala yang perlu perbaikan..."
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Tindak Lanjut yang Diperlukan (Follow-up)</label>
                <input
                  type="text"
                  value={vFollowUp}
                  onChange={(e) => setVFollowUp(e.target.value)}
                  placeholder="Langkah lanjutan pasca kunjungan..."
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                />
              </div>
            </>
          )}

          {/* 5. ACTION PLAN FORM */}
          {type === 'action_plan' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Unit Bisnis *</label>
                  <select
                    value={aBizId}
                    onChange={(e) => setABizId(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  >
                    {businesses.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Batas Waktu *</label>
                  <input
                    type="date"
                    required
                    value={aDueDate}
                    onChange={(e) => setADueDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Temuan Masalah *</label>
                <input
                  type="text"
                  required
                  value={aFinding}
                  onChange={(e) => setAFinding(e.target.value)}
                  placeholder="Temuan masalah yang ingin diperbaiki..."
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Akar Masalah (Root Cause)</label>
                <input
                  type="text"
                  value={aRootCause}
                  onChange={(e) => setARootCause(e.target.value)}
                  placeholder="Penyebab dasar..."
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Tindakan Korektif (Langsung) *</label>
                  <textarea
                    rows={2}
                    required
                    value={aCorrective}
                    onChange={(e) => setACorrective(e.target.value)}
                    placeholder="Langkah perbaikan instan..."
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Tindakan Pencegahan (Rutin) *</label>
                  <textarea
                    rows={2}
                    required
                    value={aPreventive}
                    onChange={(e) => setAPreventive(e.target.value)}
                    placeholder="SOP / checklist agar tidak terulang..."
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">PIC *</label>
                <input
                  type="text"
                  required
                  value={aPic}
                  onChange={(e) => setAPic(e.target.value)}
                  placeholder="Nama penanggung jawab tindakan..."
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                />
              </div>
            </>
          )}

          {/* 6. OWNER DECISION FORM */}
          {type === 'decision' && (
            <>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Judul Pengajuan Keputusan *</label>
                <input
                  type="text"
                  required
                  value={dTitle}
                  onChange={(e) => setDTitle(e.target.value)}
                  placeholder="Contoh: Pengadaan Kompresor Baru Cold Storage Geprek Rempah"
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Unit Bisnis *</label>
                  <select
                    value={dBizId}
                    onChange={(e) => setDBizId(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  >
                    {businesses.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Kategori Keputusan</label>
                  <select
                    value={dCategory}
                    onChange={(e) => setDCategory(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  >
                    <option value="Peralatan">Peralatan</option>
                    <option value="Anggaran">Anggaran</option>
                    <option value="Pembelian">Pembelian</option>
                    <option value="Renovasi">Renovasi</option>
                    <option value="Personel">Personel</option>
                    <option value="Kerjasama">Kerjasama</option>
                    <option value="Kebijakan">Kebijakan</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Urgensi</label>
                  <select
                    value={dUrgency}
                    onChange={(e) => setDUrgency(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  >
                    <option value="Kritis">Kritis</option>
                    <option value="Mendesak">Mendesak</option>
                    <option value="Biasa">Biasa</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Estimasi Biaya (Rp)</label>
                <input
                  type="number"
                  value={dCost}
                  onChange={(e) => setDCost(e.target.value ? Number(e.target.value) : '')}
                  placeholder="8500000"
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Rincian Usulan & Penjelasan *</label>
                <textarea
                  rows={2}
                  required
                  value={dDesc}
                  onChange={(e) => setDDesc(e.target.value)}
                  placeholder="Jelaskan kebutuhan dan justifikasi pengajuan..."
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Rekomendasi Manajer Operasional</label>
                  <textarea
                    rows={2}
                    value={dRecom}
                    onChange={(e) => setDRecom(e.target.value)}
                    placeholder="Saran dan pertimbangan terbaik dari manajer..."
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Dampak Jika Terlambat</label>
                  <textarea
                    rows={2}
                    value={dImpact}
                    onChange={(e) => setDImpact(e.target.value)}
                    placeholder="Risiko operasional jika belum diputuskan..."
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  />
                </div>
              </div>
            </>
          )}

          {/* 7. BUSINESS FORM */}
          {type === 'business' && (
            <>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nama Unit Bisnis *</label>
                <input
                  type="text"
                  required
                  value={bName}
                  onChange={(e) => setBName(e.target.value)}
                  placeholder="Contoh: Barbershop Gentlemans"
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Kategori Bisnis</label>
                  <select
                    value={bCategory}
                    onChange={(e) => setBCategory(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  >
                    <option value="F&B">F&B</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Beauty">Beauty</option>
                    <option value="Retail">Retail</option>
                    <option value="Otomotif">Otomotif</option>
                    <option value="Jasa">Jasa</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">PIC / Manajer Toko</label>
                  <input
                    type="text"
                    value={bManager}
                    onChange={(e) => setBManager(e.target.value)}
                    placeholder="Nama PIC Unit..."
                    className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Lokasi / Alamat</label>
                <input
                  type="text"
                  value={bLocation}
                  onChange={(e) => setBLocation(e.target.value)}
                  placeholder="Alamat unit usaha..."
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Deskripsi Singkat</label>
                <textarea
                  rows={2}
                  value={bDesc}
                  onChange={(e) => setBDesc(e.target.value)}
                  placeholder="Keterangan unit bisnis..."
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 outline-hidden"
                />
              </div>
            </>
          )}

          {/* Footer Submit Buttons */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={closeFormModal}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className={`px-5 py-2 text-xs font-bold text-white rounded-xl shadow-xs transition-all ${modalMeta.color} hover:opacity-90 active:scale-98`}
            >
              Simpan Data
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
