import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { ManagerProfile, ManagerStatus } from '../../types';
import {
  UserCheck,
  Plus,
  Search,
  Building2,
  Mail,
  Phone,
  Calendar,
  Award,
  Edit3,
  Trash2,
  CheckCircle2,
  ShieldCheck,
  Briefcase,
  Layers,
  X,
  FileSignature,
  Clock,
  Sparkles,
  Eye,
  Check
} from 'lucide-react';
import { formatDateIndo } from '../../utils/formatters';

const AVATAR_COLORS = [
  { label: 'Emerald (Default)', class: 'bg-emerald-600', ring: 'ring-emerald-500' },
  { label: 'Blue', class: 'bg-blue-600', ring: 'ring-blue-500' },
  { label: 'Indigo', class: 'bg-indigo-600', ring: 'ring-indigo-500' },
  { label: 'Purple', class: 'bg-purple-600', ring: 'ring-purple-500' },
  { label: 'Amber', class: 'bg-amber-600', ring: 'ring-amber-500' },
  { label: 'Rose', class: 'bg-rose-600', ring: 'ring-rose-500' },
  { label: 'Teal', class: 'bg-teal-600', ring: 'ring-teal-500' },
  { label: 'Slate Dark', class: 'bg-slate-800', ring: 'ring-slate-700' },
];

export const ManagerProfileView: React.FC = () => {
  const {
    managerProfiles,
    activeManager,
    activeManagerId,
    setActiveManagerId,
    createManagerProfile,
    updateManagerProfile,
    deleteManagerProfile,
    businesses,
    tasks,
    projects,
    openConfirmDialog
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ManagerStatus>('ALL');
  
  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingManager, setEditingManager] = useState<ManagerProfile | null>(null);
  const [detailManager, setDetailManager] = useState<ManagerProfile | null>(null);

  // Form Fields State
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formRole, setFormRole] = useState('');
  const [formDepartment, setFormDepartment] = useState('');
  const [formStatus, setFormStatus] = useState<ManagerStatus>('Aktif');
  const [formJoinDate, setFormJoinDate] = useState(new Date().toISOString().split('T')[0]);
  const [formBio, setFormBio] = useState('');
  const [formSpecialization, setFormSpecialization] = useState('');
  const [formSignatureTitle, setFormSignatureTitle] = useState('');
  const [formAvatarColor, setFormAvatarColor] = useState('bg-emerald-600');
  const [formAssignedBizIds, setFormAssignedBizIds] = useState<string[]>([]);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Filtered managers list
  const filteredManagers = useMemo(() => {
    return managerProfiles.filter((mgr) => {
      const matchSearch =
        mgr.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        mgr.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        mgr.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
        mgr.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (mgr.specialization && mgr.specialization.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchStatus = statusFilter === 'ALL' || mgr.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [managerProfiles, searchQuery, statusFilter]);

  // Open Add Modal
  const handleOpenAdd = () => {
    setEditingManager(null);
    setFormName('');
    setFormEmail('');
    setFormPhone('');
    setFormRole('Manajer Operasional');
    setFormDepartment('Divisi Operasional & Standarisasi Cabang');
    setFormStatus('Aktif');
    setFormJoinDate(new Date().toISOString().split('T')[0]);
    setFormBio('');
    setFormSpecialization('');
    setFormSignatureTitle('Manajer Operasional APRISE Group');
    setFormAvatarColor('bg-emerald-600');
    setFormAssignedBizIds(businesses.map((b) => b.id)); // default all
    setFormErrors({});
    setIsFormOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (mgr: ManagerProfile) => {
    setEditingManager(mgr);
    setFormName(mgr.name);
    setFormEmail(mgr.email);
    setFormPhone(mgr.phone);
    setFormRole(mgr.role);
    setFormDepartment(mgr.department);
    setFormStatus(mgr.status);
    setFormJoinDate(mgr.joinDate);
    setFormBio(mgr.bio || '');
    setFormSpecialization(mgr.specialization || '');
    setFormSignatureTitle(mgr.signatureTitle || '');
    setFormAvatarColor(mgr.avatarColor || 'bg-emerald-600');
    setFormAssignedBizIds(mgr.assignedBusinessIds || []);
    setFormErrors({});
    setIsFormOpen(true);
  };

  // Toggle business assignment in form
  const toggleBusinessAssignment = (bizId: string) => {
    setFormAssignedBizIds((prev) =>
      prev.includes(bizId) ? prev.filter((id) => id !== bizId) : [...prev, bizId]
    );
  };

  // Select all or deselect all businesses
  const handleSelectAllBiz = () => {
    if (formAssignedBizIds.length === businesses.length) {
      setFormAssignedBizIds([]);
    } else {
      setFormAssignedBizIds(businesses.map((b) => b.id));
    }
  };

  // Validate form
  const validateForm = () => {
    const errs: Record<string, string> = {};
    if (!formName.trim()) errs.name = 'Nama lengkap wajib diisi.';
    if (!formEmail.trim()) {
      errs.email = 'Email wajib diisi.';
    } else if (!formEmail.includes('@')) {
      errs.email = 'Format email tidak valid.';
    }
    if (!formPhone.trim()) errs.phone = 'Nomor telepon/WhatsApp wajib diisi.';
    if (!formRole.trim()) errs.role = 'Jabatan/role wajib diisi.';
    if (!formDepartment.trim()) errs.department = 'Departemen wajib diisi.';
    if (!formJoinDate) errs.joinDate = 'Tanggal bergabung wajib diisi.';
    
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Save form
  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      name: formName.trim(),
      email: formEmail.trim(),
      phone: formPhone.trim(),
      role: formRole.trim(),
      department: formDepartment.trim(),
      status: formStatus,
      joinDate: formJoinDate,
      bio: formBio.trim() || undefined,
      specialization: formSpecialization.trim() || undefined,
      signatureTitle: formSignatureTitle.trim() || `${formRole.trim()} APRISE Group`,
      avatarColor: formAvatarColor,
      assignedBusinessIds: formAssignedBizIds,
    };

    if (editingManager) {
      updateManagerProfile(editingManager.id, payload);
    } else {
      createManagerProfile(payload);
    }

    setIsFormOpen(false);
    setEditingManager(null);
  };

  // Delete manager with confirmation
  const handleDelete = (mgr: ManagerProfile) => {
    if (managerProfiles.length <= 1) {
      alert('Minimal harus ada 1 profil manajer dalam sistem.');
      return;
    }

    openConfirmDialog({
      title: 'Hapus Profil Manajer?',
      message: `Apakah Anda yakin ingin menghapus akun manajer "${mgr.name}"? Data riwayat yang terhubung tidak akan terhapus.`,
      confirmLabel: 'Ya, Hapus Akun',
      onConfirm: () => {
        deleteManagerProfile(mgr.id);
        if (detailManager?.id === mgr.id) {
          setDetailManager(null);
        }
      },
    });
  };

  // Helper for initials
  const getInitials = (name: string) => {
    const parts = name.replace(/^(dr\.|drg\.|ir\.|prof\.)\s*/i, '').trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div id="manager-profile-view" className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                Profil Akun Manajer Operasional
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Kelola akun manajer, pembagian unit bisnis binaan, spesialisasi, dan alih profil aktif
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            id="btn-add-manager-profile"
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-sm font-semibold rounded-xl shadow-xs shadow-emerald-200 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Akun Manajer</span>
          </button>
        </div>
      </div>

      {/* ACTIVE MANAGER HIGHLIGHT BANNER */}
      {activeManager && (
        <div
          id="active-manager-banner"
          className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 text-white rounded-2xl p-5 sm:p-6 border border-slate-800 shadow-md"
        >
          <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div className="flex items-start sm:items-center gap-4 sm:gap-5">
              <div
                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl ${
                  activeManager.avatarColor || 'bg-emerald-600'
                } text-white font-bold text-xl sm:text-2xl flex items-center justify-center shadow-lg ring-4 ring-emerald-500/30 shrink-0`}
              >
                {getInitials(activeManager.name)}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    <CheckCircle2 className="w-3 h-3" />
                    Profil Sedang Aktif di Command Center
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
                    {activeManager.status}
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                  {activeManager.name}
                </h2>
                <p className="text-xs sm:text-sm text-emerald-400 font-medium flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 shrink-0" />
                  {activeManager.role} • {activeManager.department}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-800">
              <button
                id="btn-detail-active-mgr"
                onClick={() => setDetailManager(activeManager)}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-medium rounded-xl border border-slate-700 transition-colors"
              >
                <Eye className="w-3.5 h-3.5 text-slate-400" />
                <span>Lihat Detail Lengkap</span>
              </button>
              <button
                id="btn-edit-active-mgr"
                onClick={() => handleOpenEdit(activeManager)}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold rounded-xl transition-colors shadow-xs"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Profil Ini</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar for Active Manager */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-slate-800/80 text-xs">
            <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
              <p className="text-slate-400 text-[11px] flex items-center gap-1">
                <Mail className="w-3 h-3 text-slate-400" /> Email Resmi
              </p>
              <p className="text-white font-medium truncate mt-0.5">{activeManager.email}</p>
            </div>
            <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
              <p className="text-slate-400 text-[11px] flex items-center gap-1">
                <Phone className="w-3 h-3 text-slate-400" /> Telepon / WA
              </p>
              <p className="text-white font-medium truncate mt-0.5">{activeManager.phone}</p>
            </div>
            <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
              <p className="text-slate-400 text-[11px] flex items-center gap-1">
                <Building2 className="w-3 h-3 text-emerald-400" /> Unit Bisnis Binaan
              </p>
              <p className="text-emerald-400 font-bold mt-0.5">
                {activeManager.assignedBusinessIds?.length || 0} Unit Bisnis
              </p>
            </div>
            <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
              <p className="text-slate-400 text-[11px] flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-400" /> Bergabung Sejak
              </p>
              <p className="text-white font-medium mt-0.5">{formatDateIndo(activeManager.joinDate)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200 shadow-2xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="input-search-manager"
            type="text"
            placeholder="Cari manajer berdasarkan nama, jabatan, email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-1.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 placeholder:text-slate-400"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs text-slate-500 font-medium whitespace-nowrap">Filter Status:</span>
          {(['ALL', 'Aktif', 'Cuti', 'Non-Aktif'] as const).map((status) => (
            <button
              key={status}
              id={`filter-manager-status-${status}`}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === status
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {status === 'ALL' ? 'Semua Akun' : status}
            </button>
          ))}
        </div>
      </div>

      {/* MANAGERS GRID LIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredManagers.map((mgr) => {
          const isActive = mgr.id === activeManagerId;
          const assignedBusinesses = businesses.filter((b) =>
            mgr.assignedBusinessIds?.includes(b.id)
          );

          return (
            <div
              key={mgr.id}
              id={`manager-card-${mgr.id}`}
              className={`bg-white rounded-2xl border transition-all duration-150 flex flex-col justify-between overflow-hidden shadow-xs hover:shadow-md ${
                isActive
                  ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                  : 'border-slate-200/90 hover:border-slate-300'
              }`}
            >
              {/* Card Top Section */}
              <div className="p-5">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-xl ${
                        mgr.avatarColor || 'bg-emerald-600'
                      } text-white font-bold text-base flex items-center justify-center shadow-xs shrink-0`}
                    >
                      {getInitials(mgr.name)}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-bold text-slate-900 text-base leading-snug">
                          {mgr.name}
                        </h3>
                      </div>
                      <p className="text-xs text-slate-500 font-medium leading-tight mt-0.5">
                        {mgr.role}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold border shrink-0 ${
                      mgr.status === 'Aktif'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : mgr.status === 'Cuti'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {mgr.status}
                  </span>
                </div>

                {/* Department & Specialization */}
                <div className="space-y-1.5 mb-4 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-medium text-slate-700 truncate">{mgr.department}</span>
                  </div>
                  {mgr.specialization && (
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Award className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span className="text-slate-600 truncate">{mgr.specialization}</span>
                    </div>
                  )}
                </div>

                {/* Contact details */}
                <div className="bg-slate-50/80 rounded-xl p-3 space-y-1.5 text-xs text-slate-600 border border-slate-100 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Mail className="w-3 h-3" /> Email:
                    </span>
                    <a
                      href={`mailto:${mgr.email}`}
                      className="font-medium text-slate-800 hover:text-emerald-600 truncate max-w-[170px]"
                    >
                      {mgr.email}
                    </a>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Phone className="w-3 h-3" /> Telepon:
                    </span>
                    <span className="font-medium text-slate-800">{mgr.phone}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Masuk:
                    </span>
                    <span className="text-slate-700">{formatDateIndo(mgr.joinDate)}</span>
                  </div>
                </div>

                {/* Supervised businesses */}
                <div>
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center justify-between">
                    <span>Unit Bisnis Binaan</span>
                    <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.2 rounded text-[10px]">
                      {assignedBusinesses.length} Unit
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
                    {assignedBusinesses.length > 0 ? (
                      assignedBusinesses.map((b) => (
                        <span
                          key={b.id}
                          className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[11px] rounded-md font-medium border border-slate-200/70 truncate"
                        >
                          {b.name}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400 text-xs italic">
                        Belum ada unit bisnis yang ditugaskan
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {isActive ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-600 text-white shadow-2xs">
                      <Check className="w-3.5 h-3.5" />
                      Aktif Digunakan
                    </span>
                  ) : (
                    <button
                      id={`btn-set-active-${mgr.id}`}
                      onClick={() => setActiveManagerId(mgr.id)}
                      className="px-2.5 py-1 bg-white hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 transition-colors shadow-2xs cursor-pointer"
                    >
                      Pilih Profil Ini
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    id={`btn-detail-mgr-${mgr.id}`}
                    onClick={() => setDetailManager(mgr)}
                    className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-white rounded-lg transition-colors border border-transparent hover:border-slate-200"
                    title="Lihat Detail Profil"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    id={`btn-edit-mgr-${mgr.id}`}
                    onClick={() => handleOpenEdit(mgr)}
                    className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-white rounded-lg transition-colors border border-transparent hover:border-slate-200"
                    title="Edit Profil"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  {managerProfiles.length > 1 && (
                    <button
                      id={`btn-delete-mgr-${mgr.id}`}
                      onClick={() => handleDelete(mgr)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Hapus Profil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredManagers.length === 0 && (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <UserCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">Tidak ada profil manajer yang cocok</h3>
          <p className="text-xs text-slate-500 mt-1">Coba sesuaikan kata kunci pencarian atau filter status akun</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('ALL');
            }}
            className="mt-4 px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg"
          >
            Reset Filter
          </button>
        </div>
      )}

      {/* ========================================================
          MODAL CREATE / EDIT MANAGER PROFILE
          ======================================================== */}
      {isFormOpen && (
        <div
          id="modal-manager-form"
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto print:hidden animate-in fade-in duration-150"
          onClick={() => setIsFormOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150"
          >
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl">
                  {editingManager ? <Edit3 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {editingManager ? 'Edit Akun Manajer Operasional' : 'Tambah Akun Manajer Baru'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Lengkapi data profil dan unit bisnis binaan manajer
                  </p>
                </div>
              </div>
              <button
                id="btn-close-mgr-form"
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSaveForm} className="p-6 overflow-y-auto space-y-4 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Nama Lengkap */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Lengkap & Gelar <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="input-mgr-name"
                    type="text"
                    required
                    placeholder="Contoh: Budi Santoso, S.T., M.M."
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                  {formErrors.name && <p className="text-[11px] text-rose-500 mt-1">{formErrors.name}</p>}
                </div>

                {/* Email Kantor */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Kantor <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="input-mgr-email"
                    type="email"
                    required
                    placeholder="budi.santoso@aprise.co.id"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                  {formErrors.email && <p className="text-[11px] text-rose-500 mt-1">{formErrors.email}</p>}
                </div>

                {/* Telepon / WA */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nomor WhatsApp / Telepon <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="input-mgr-phone"
                    type="text"
                    required
                    placeholder="0812-8899-1234"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                  {formErrors.phone && <p className="text-[11px] text-rose-500 mt-1">{formErrors.phone}</p>}
                </div>

                {/* Jabatan / Role */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Jabatan Operasional <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="input-mgr-role"
                    type="text"
                    required
                    placeholder="Contoh: General Manager Operasional"
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                  {formErrors.role && <p className="text-[11px] text-rose-500 mt-1">{formErrors.role}</p>}
                </div>

                {/* Departemen / Divisi */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Divisi / Departemen <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="input-mgr-dept"
                    type="text"
                    required
                    placeholder="Contoh: Direktorat Operasional & Pengendalian Kualitas"
                    value={formDepartment}
                    onChange={(e) => setFormDepartment(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                  {formErrors.department && (
                    <p className="text-[11px] text-rose-500 mt-1">{formErrors.department}</p>
                  )}
                </div>

                {/* Status & Tanggal Bergabung */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Status Akun <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="select-mgr-status"
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as ManagerStatus)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Cuti">Cuti</option>
                    <option value="Non-Aktif">Non-Aktif</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tanggal Bergabung <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="input-mgr-joindate"
                    type="date"
                    required
                    value={formJoinDate}
                    onChange={(e) => setFormJoinDate(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>

                {/* Warna Avatar */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Warna Identitas Avatar
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {AVATAR_COLORS.map((col) => (
                      <button
                        type="button"
                        key={col.class}
                        onClick={() => setFormAvatarColor(col.class)}
                        className={`w-7 h-7 rounded-full ${col.class} flex items-center justify-center transition-all ${
                          formAvatarColor === col.class
                            ? `ring-3 ring-offset-2 ${col.ring} scale-110`
                            : 'opacity-80 hover:opacity-100'
                        }`}
                        title={col.label}
                      >
                        {formAvatarColor === col.class && (
                          <Check className="w-3.5 h-3.5 text-white" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Spesialisasi Keahlian */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Spesialisasi & Fokus Keahlian
                  </label>
                  <input
                    id="input-mgr-specialization"
                    type="text"
                    placeholder="Contoh: Multi-unit Operations, Cost Control & SOP Standardization"
                    value={formSpecialization}
                    onChange={(e) => setFormSpecialization(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>

                {/* Format Gelar Tanda Tangan Laporan */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Format Tanda Tangan Laporan Owner
                  </label>
                  <input
                    id="input-mgr-sig-title"
                    type="text"
                    placeholder="Contoh: General Manager Operasional APRISE Group"
                    value={formSignatureTitle}
                    onChange={(e) => setFormSignatureTitle(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Nama ini akan dicantumkan secara otomatis pada dokumen export laporan resmi ke Owner.
                  </p>
                </div>

                {/* Biodata Singkat */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Biodata / Ringkasan Tanggung Jawab
                  </label>
                  <textarea
                    id="input-mgr-bio"
                    rows={2}
                    placeholder="Tuliskan ringkasan pengalaman atau ruang lingkup operasional manajer..."
                    value={formBio}
                    onChange={(e) => setFormBio(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none"
                  />
                </div>

                {/* Unit Bisnis Binaan (Multi Select) */}
                <div className="sm:col-span-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold text-slate-700">
                      Unit Bisnis yang Ditugaskan / Dibina ({formAssignedBizIds.length} Dipilih)
                    </label>
                    <button
                      type="button"
                      onClick={handleSelectAllBiz}
                      className="text-xs text-emerald-700 font-semibold hover:underline"
                    >
                      {formAssignedBizIds.length === businesses.length ? 'Batal Pilih Semua' : 'Pilih Semua Unit'}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-200">
                    {businesses.map((biz) => {
                      const isChecked = formAssignedBizIds.includes(biz.id);
                      return (
                        <label
                          key={biz.id}
                          className={`flex items-center gap-2.5 p-2 rounded-lg text-xs cursor-pointer transition-colors ${
                            isChecked
                              ? 'bg-emerald-50 text-emerald-950 font-medium border border-emerald-200'
                              : 'hover:bg-slate-100 text-slate-700 border border-transparent'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleBusinessAssignment(biz.id)}
                            className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                          />
                          <div className="truncate">
                            <span className="block font-medium truncate">{biz.name}</span>
                            <span className="text-[10px] text-slate-400 block truncate">
                              {biz.category}
                            </span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-xl font-medium"
                >
                  Batal
                </button>
                <button
                  id="btn-submit-mgr-form"
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl shadow-xs shadow-emerald-200 transition-colors"
                >
                  {editingManager ? 'Simpan Perubahan' : 'Buat Akun Manajer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL DETAIL PROFIL MANAJER
          ======================================================== */}
      {detailManager && (
        <div
          id="modal-manager-detail"
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto print:hidden animate-in fade-in duration-150"
          onClick={() => setDetailManager(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150"
          >
            {/* Header with Avatar Banner */}
            <div className="bg-slate-900 text-white p-6 relative">
              <button
                id="btn-close-mgr-detail"
                onClick={() => setDetailManager(null)}
                className="absolute right-4 top-4 p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-4">
                <div
                  className={`w-16 h-16 rounded-2xl ${
                    detailManager.avatarColor || 'bg-emerald-600'
                  } text-white font-bold text-2xl flex items-center justify-center shadow-lg ring-4 ring-slate-800 shrink-0`}
                >
                  {getInitials(detailManager.name)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-white">{detailManager.name}</h2>
                  </div>
                  <p className="text-xs text-emerald-400 font-medium">{detailManager.role}</p>
                  <p className="text-xs text-slate-400">{detailManager.department}</p>
                </div>
              </div>
            </div>

            {/* Content Details */}
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <p className="text-slate-400">Email Resmi</p>
                  <p className="font-semibold text-slate-800 truncate mt-0.5">{detailManager.email}</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <p className="text-slate-400">Nomor Telepon / WA</p>
                  <p className="font-semibold text-slate-800 mt-0.5">{detailManager.phone}</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <p className="text-slate-400">Status Akun</p>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold mt-0.5 ${
                      detailManager.status === 'Aktif'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {detailManager.status}
                  </span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <p className="text-slate-400">Tanggal Bergabung</p>
                  <p className="font-semibold text-slate-800 mt-0.5">
                    {formatDateIndo(detailManager.joinDate)}
                  </p>
                </div>
              </div>

              {detailManager.specialization && (
                <div>
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Spesialisasi & Keahlian
                  </h4>
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    {detailManager.specialization}
                  </p>
                </div>
              )}

              {detailManager.bio && (
                <div>
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Biodata & Ruang Lingkup
                  </h4>
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 leading-relaxed">
                    {detailManager.bio}
                  </p>
                </div>
              )}

              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Unit Bisnis yang Dibina ({detailManager.assignedBusinessIds?.length || 0} Unit)
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {businesses
                    .filter((b) => detailManager.assignedBusinessIds?.includes(b.id))
                    .map((b) => (
                      <span
                        key={b.id}
                        className="px-2.5 py-1 bg-emerald-50 text-emerald-800 text-xs font-medium rounded-lg border border-emerald-200/60"
                      >
                        {b.name} ({b.category})
                      </span>
                    ))}
                </div>
              </div>

              {/* Action Buttons in Modal */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100 gap-2">
                <div>
                  {detailManager.id !== activeManagerId && (
                    <button
                      id="btn-set-active-from-detail"
                      onClick={() => {
                        setActiveManagerId(detailManager.id);
                        setDetailManager(null);
                      }}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-xs"
                    >
                      Jadikan Manajer Aktif
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const mgr = detailManager;
                      setDetailManager(null);
                      handleOpenEdit(mgr);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Profil</span>
                  </button>
                  <button
                    onClick={() => setDetailManager(null)}
                    className="px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-xl hover:bg-slate-800"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
