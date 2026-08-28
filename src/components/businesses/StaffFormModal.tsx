import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PIC, EmploymentType, StaffStatus, ShiftType, Business } from '../../types';
import {
  X,
  User,
  Building2,
  Briefcase,
  Phone,
  Mail,
  Calendar,
  Clock,
  ShieldCheck,
  Award,
  HeartHandshake,
  FileText,
  Check,
  Sparkles
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  initialBusinessId?: string;
  editStaff?: PIC | null;
}

const AVATAR_COLORS = [
  'bg-emerald-600',
  'bg-blue-600',
  'bg-teal-600',
  'bg-purple-600',
  'bg-indigo-600',
  'bg-rose-600',
  'bg-amber-600',
  'bg-slate-700',
];

export const StaffFormModal: React.FC<Props> = ({
  isOpen,
  onClose,
  initialBusinessId,
  editStaff,
}) => {
  const { businesses, createPIC, updatePIC } = useApp();

  const isEdit = !!editStaff;
  const defaultBizId = editStaff?.businessId || initialBusinessId || (businesses.length > 0 ? businesses[0].id : '');

  // Form State
  const [businessId, setBusinessId] = useState(defaultBizId);
  const [name, setName] = useState(editStaff?.name || '');
  const [employeeId, setEmployeeId] = useState(editStaff?.employeeId || '');
  const [role, setRole] = useState(editStaff?.role || '');
  const [department, setDepartment] = useState(editStaff?.department || 'Operasional Toko');
  const [phone, setPhone] = useState(editStaff?.phone || '');
  const [email, setEmail] = useState(editStaff?.email || '');
  const [employmentType, setEmploymentType] = useState<EmploymentType>(
    editStaff?.employmentType || 'Tetap (Full-time)'
  );
  const [shift, setShift] = useState<ShiftType>(
    editStaff?.shift || 'Pagi (07:00 - 15:00)'
  );
  const [status, setStatus] = useState<StaffStatus>(editStaff?.status || 'Aktif');
  const [joinDate, setJoinDate] = useState(
    editStaff?.joinDate || new Date().toISOString().split('T')[0]
  );
  const [salaryRate, setSalaryRate] = useState(editStaff?.salaryRate || '');
  const [responsibilities, setResponsibilities] = useState(editStaff?.responsibilities || '');
  const [skillsText, setSkillsText] = useState(editStaff?.skills ? editStaff.skills.join(', ') : '');
  const [notes, setNotes] = useState(editStaff?.notes || '');
  const [avatarColor, setAvatarColor] = useState(editStaff?.avatarColor || 'bg-emerald-600');

  // Emergency contact
  const [emergencyName, setEmergencyName] = useState(editStaff?.emergencyContact?.name || '');
  const [emergencyRel, setEmergencyRel] = useState(editStaff?.emergencyContact?.relationship || 'Keluarga');
  const [emergencyPhone, setEmergencyPhone] = useState(editStaff?.emergencyContact?.phone || '');

  if (!isOpen) return null;

  const currentBiz = businesses.find((b) => b.id === businessId);

  // Auto-generate employee ID helper
  const handleAutoGenerateNIK = () => {
    if (!currentBiz) return;
    const bizCode = currentBiz.name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .substring(0, 3)
      .toUpperCase();
    const randomNum = Math.floor(100 + Math.random() * 900);
    setEmployeeId(`AP-${bizCode}-${randomNum}`);
  };

  // Role recommendations based on business category
  const getRoleSuggestions = () => {
    const cat = currentBiz?.category;
    if (cat === 'F&B') {
      return ['Supervisor Outlet F&B', 'Store Manager', 'Head Cook', 'Fryer Master', 'Barista', 'Kasir POS', 'Kitchen Crew'];
    }
    if (cat === 'Salon' || cat === 'Salon & Kecantikan') {
      return ['Senior Stylist & Floor Head', 'Junior Stylist', 'Hair Wash Crew', 'Terapis Spa', 'Kasir Salon'];
    }
    if (cat === 'Kecantikan') {
      return ['Lead Aesthetician', 'Beauty Consultant', 'Beautician & Therapist', 'Staff Beauty Advisor', 'Kasir & Front Office'];
    }
    if (cat === 'Gudang' || cat === 'Gudang / Warehouse') {
      return ['Warehouse Supervisor', 'Checker Inbound/Outbound', 'Operator Forklift', 'Admin Stok & WMS', 'Staf Packing'];
    }
    return ['Store Manager', 'Supervisor', 'Staf Administrasi', 'Kasir', 'Staf Lapangan'];
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !phone.trim()) {
      alert('Mohon isi nama lengkap dan nomor telepon karyawan.');
      return;
    }

    const selectedBiz = businesses.find((b) => b.id === businessId);
    const parsedSkills = skillsText
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const staffData: Omit<PIC, 'id'> = {
      name: name.trim(),
      employeeId: employeeId.trim() || undefined,
      role: role.trim() || 'Staf Operasional',
      department: department.trim() || undefined,
      businessId,
      businessName: selectedBiz?.name || 'Unit Bisnis',
      phone: phone.trim(),
      email: email.trim() || undefined,
      employmentType,
      shift,
      status,
      joinDate,
      salaryRate: salaryRate.trim() || undefined,
      skills: parsedSkills.length > 0 ? parsedSkills : undefined,
      responsibilities: responsibilities.trim() || undefined,
      notes: notes.trim() || undefined,
      avatarColor,
      isActive: status === 'Aktif' || status === 'Probation',
      emergencyContact: emergencyName.trim()
        ? {
            name: emergencyName.trim(),
            relationship: emergencyRel.trim() || 'Keluarga',
            phone: emergencyPhone.trim() || phone.trim(),
          }
        : undefined,
    };

    if (isEdit && editStaff) {
      updatePIC(editStaff.id, staffData);
    } else {
      createPIC(staffData);
    }

    onClose();
  };

  return (
    <div
      id="staff-form-modal-backdrop"
      className="fixed inset-0 z-60 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto print:hidden animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        id="staff-form-modal-dialog"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in zoom-in-95 duration-150 my-auto"
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black shadow-xs">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 text-base sm:text-lg leading-tight">
                {isEdit ? `Edit Data Karyawan: ${editStaff.name}` : 'Tambah Staf / Karyawan Baru'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Pengelolaan profil SDM, penugasan unit bisnis, shift, dan kontak darurat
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

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* SECTION 1: PENEMPATAN & IDENTITAS UTAMA */}
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
              <Building2 className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Penempatan Unit Bisnis & Identitas
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Unit Bisnis */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Unit Bisnis APRISE <span className="text-rose-500">*</span>
                </label>
                <select
                  value={businessId}
                  onChange={(e) => setBusinessId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 focus:bg-white outline-hidden"
                  required
                >
                  {businesses.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.category})
                    </option>
                  ))}
                </select>
              </div>

              {/* NIK / ID Karyawan */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700">
                    NIK / ID Karyawan
                  </label>
                  <button
                    type="button"
                    onClick={handleAutoGenerateNIK}
                    className="text-[10px] font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" />
                    Auto NIK
                  </button>
                </div>
                <input
                  type="text"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  placeholder="Contoh: AP-GPK-005"
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:bg-white outline-hidden font-mono"
                />
              </div>

              {/* Nama Lengkap */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Lengkap Karyawan <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Masukkan nama lengkap karyawan..."
                  className="w-full px-3 py-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 focus:bg-white outline-hidden"
                  required
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: JABATAN & HUBUNGAN KERJA */}
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
              <Briefcase className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Jabatan & Status Kepegawaian
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Jabatan / Role */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Jabatan / Posisi <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Contoh: Store Manager, Head Chef, Beautician..."
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:bg-white outline-hidden font-medium mb-1.5"
                  required
                />
                {/* Suggestions */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] text-slate-400 font-medium">Saran:</span>
                  {getRoleSuggestions().slice(0, 5).map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => setRole(sug)}
                      className="px-2 py-0.5 rounded-md text-[10px] bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 transition-colors"
                    >
                      + {sug}
                    </button>
                  ))}
                </div>
              </div>

              {/* Departemen */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Departemen / Bagian
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Contoh: Kitchen, Service, Treatment, Gudang"
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:bg-white outline-hidden"
                />
              </div>

              {/* Tipe Hubungan Kerja */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tipe Hubungan Kerja
                </label>
                <select
                  value={employmentType}
                  onChange={(e) => setEmploymentType(e.target.value as EmploymentType)}
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:bg-white outline-hidden font-medium"
                >
                  <option value="Tetap (Full-time)">Tetap (Full-time)</option>
                  <option value="Kontrak">Kontrak (PKWT)</option>
                  <option value="Paruh Waktu (Part-time)">Paruh Waktu (Part-time)</option>
                  <option value="Harian Lepas">Harian Lepas</option>
                  <option value="Magang / Intern">Magang / Intern</option>
                </select>
              </div>

              {/* Status Karyawan */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Status Karyawan
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['Aktif', 'Probation', 'Cuti', 'Non-aktif'] as StaffStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatus(st)}
                      className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all text-center ${
                        status === st
                          ? st === 'Aktif'
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                            : st === 'Probation'
                            ? 'bg-amber-500 text-white border-amber-500 shadow-2xs'
                            : st === 'Cuti'
                            ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                            : 'bg-slate-700 text-white border-slate-700'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Shift Kerja */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Jadwal Shift Kerja
                </label>
                <select
                  value={shift}
                  onChange={(e) => setShift(e.target.value as ShiftType)}
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:bg-white outline-hidden font-medium"
                >
                  <option value="Pagi (07:00 - 15:00)">Pagi (07:00 - 15:00)</option>
                  <option value="Siang (11:00 - 19:00)">Siang (11:00 - 19:00)</option>
                  <option value="Sore / Malam (15:00 - 23:00)">Sore / Malam (15:00 - 23:00)</option>
                  <option value="Normal Kantor (08:30 - 17:00)">Normal Kantor (08:30 - 17:00)</option>
                  <option value="Fleksibel / On-Call">Fleksibel / On-Call</option>
                </select>
              </div>

              {/* Tanggal Bergabung */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tanggal Bergabung
                </label>
                <input
                  type="date"
                  value={joinDate}
                  onChange={(e) => setJoinDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:bg-white outline-hidden"
                />
              </div>

              {/* Skema Kompensasi / Insentif */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Skema Kompensasi (Opsional)
                </label>
                <input
                  type="text"
                  value={salaryRate}
                  onChange={(e) => setSalaryRate(e.target.value)}
                  placeholder="Contoh: Gaji Pokok + Insentif Omset"
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:bg-white outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: KONTAK KARYAWAN & DARURAT */}
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
              <Phone className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Kontak & Kontak Darurat (Emergency)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Nomor Telepon / WhatsApp */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  No. Telepon / WhatsApp <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:bg-white outline-hidden font-mono"
                  required
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email Karyawan
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama.karyawan@aprise.co.id"
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:bg-white outline-hidden"
                />
              </div>

              {/* Emergency Contact */}
              <div className="sm:col-span-2 p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                  <HeartHandshake className="w-4 h-4 text-rose-500" />
                  <span>Kontak Darurat (Keluarga / Kerabat Dekat)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nama Kontak</label>
                    <input
                      type="text"
                      value={emergencyName}
                      onChange={(e) => setEmergencyName(e.target.value)}
                      placeholder="Nama keluarga..."
                      className="w-full px-2.5 py-1.5 bg-white rounded-lg border border-slate-200 text-xs text-slate-900 outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Hubungan</label>
                    <input
                      type="text"
                      value={emergencyRel}
                      onChange={(e) => setEmergencyRel(e.target.value)}
                      placeholder="Istri / Suami / Orang Tua"
                      className="w-full px-2.5 py-1.5 bg-white rounded-lg border border-slate-200 text-xs text-slate-900 outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">No. HP Darurat</label>
                    <input
                      type="tel"
                      value={emergencyPhone}
                      onChange={(e) => setEmergencyPhone(e.target.value)}
                      placeholder="081298765432"
                      className="w-full px-2.5 py-1.5 bg-white rounded-lg border border-slate-200 text-xs text-slate-900 outline-hidden font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 4: TANGGUNG JAWAB & KEAHLIAN */}
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
              <Award className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Deskripsi Tugas & Keahlian Khusus
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tanggung Jawab Utama di Outlet
                </label>
                <textarea
                  value={responsibilities}
                  onChange={(e) => setResponsibilities(e.target.value)}
                  rows={2}
                  placeholder="Rincian lingkup tugas harian karyawan..."
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:bg-white outline-hidden resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Keahlian & Sertifikasi (Pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  placeholder="Contoh: SOP Deep Frying, Kasir Moka POS, First Aid, Balayage Hair"
                  className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:bg-white outline-hidden"
                />
              </div>

              {/* Avatar Color Picker */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Warna Avatar Profil
                </label>
                <div className="flex items-center gap-2">
                  {AVATAR_COLORS.map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setAvatarColor(col)}
                      className={`w-7 h-7 rounded-full ${col} flex items-center justify-center transition-all ${
                        avatarColor === col ? 'ring-2 ring-offset-2 ring-slate-900 scale-110' : 'hover:opacity-90'
                      }`}
                    >
                      {avatarColor === col && <Check className="w-3.5 h-3.5 text-white" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Footer Submit Buttons */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Batal
            </button>

            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>{isEdit ? 'Simpan Perubahan' : 'Simpan Data Karyawan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
