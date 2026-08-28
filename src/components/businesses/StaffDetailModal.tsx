import React from 'react';
import { useApp } from '../../context/AppContext';
import { PIC } from '../../types';
import {
  X,
  User,
  Building2,
  Briefcase,
  Phone,
  Mail,
  Calendar,
  Clock,
  Award,
  HeartHandshake,
  CheckSquare,
  FileText,
  Edit2,
  Trash2,
  ExternalLink,
  Plus,
  ShieldCheck
} from 'lucide-react';
import { formatDateShort } from '../../utils/formatters';

interface Props {
  staff: PIC | null;
  onClose: () => void;
  onEdit: (staff: PIC) => void;
}

export const StaffDetailModal: React.FC<Props> = ({ staff, onClose, onEdit }) => {
  const {
    tasks,
    projects,
    actionPlans,
    deletePIC,
    setSelectedTaskId,
    setSelectedProjectId,
    openFormModal,
    openConfirmDialog,
    navigateTo,
  } = useApp();

  if (!staff) return null;

  // Filter tasks assigned to this staff
  const staffTasks = tasks.filter(
    (t) =>
      t.picId === staff.id ||
      t.picName?.toLowerCase() === staff.name.toLowerCase() ||
      (t.businessId === staff.businessId && t.picName?.toLowerCase().includes(staff.name.toLowerCase()))
  );

  const activeTasks = staffTasks.filter((t) => t.status !== 'Selesai');
  const completedTasks = staffTasks.filter((t) => t.status === 'Selesai');

  // Filter projects where staff is PIC
  const staffProjects = projects.filter(
    (p) =>
      p.picId === staff.id ||
      p.picName?.toLowerCase() === staff.name.toLowerCase()
  );

  // Filter action plans where staff is PIC
  const staffActionPlans = actionPlans.filter(
    (a) =>
      a.picId === staff.id ||
      a.picName?.toLowerCase() === staff.name.toLowerCase()
  );

  const calculateTenure = (dateStr?: string) => {
    if (!dateStr) return '-';
    const start = new Date(dateStr);
    const now = new Date();
    const diffMonths =
      (now.getFullYear() - start.getFullYear()) * 12 +
      (now.getMonth() - start.getMonth());
    if (diffMonths < 1) return 'Karyawan Baru (< 1 bulan)';
    const years = Math.floor(diffMonths / 12);
    const months = diffMonths % 12;
    if (years === 0) return `${months} bulan`;
    if (months === 0) return `${years} tahun`;
    return `${years} thn ${months} bln`;
  };

  const handleDelete = () => {
    openConfirmDialog({
      title: 'Hapus Data Karyawan?',
      message: `Apakah Anda yakin ingin menghapus data "${staff.name}" (${staff.role}) dari unit bisnis ${staff.businessName}? Riwayat tugas yang sudah dikerjakan akan tetap tersimpan.`,
      confirmLabel: 'Ya, Hapus Karyawan',
      cancelLabel: 'Batal',
      isDanger: true,
      onConfirm: () => {
        deletePIC(staff.id);
        onClose();
      },
    });
  };

  return (
    <div
      id="staff-detail-modal-backdrop"
      className="fixed inset-0 z-60 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto print:hidden animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        id="staff-detail-modal-dialog"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in zoom-in-95 duration-150 my-auto"
      >
        {/* Modal Top Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50/80 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-12 h-12 rounded-2xl ${
                staff.avatarColor || 'bg-emerald-600'
              } text-white flex items-center justify-center font-black text-lg shadow-sm shrink-0`}
            >
              {staff.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-extrabold text-slate-900 text-lg leading-tight">
                  {staff.name}
                </h2>
                {staff.employeeId && (
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-slate-200 text-slate-700">
                    {staff.employeeId}
                  </span>
                )}
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    staff.status === 'Aktif'
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      : staff.status === 'Probation'
                      ? 'bg-amber-100 text-amber-800 border-amber-200'
                      : staff.status === 'Cuti'
                      ? 'bg-blue-100 text-blue-800 border-blue-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {staff.status || 'Aktif'}
                </span>
              </div>
              <p className="text-xs text-slate-600 font-medium mt-0.5 flex items-center gap-2">
                <span>{staff.role}</span>
                <span>•</span>
                <span className="text-emerald-700 font-bold">{staff.businessName}</span>
                {staff.department && (
                  <>
                    <span>•</span>
                    <span className="text-slate-500">{staff.department}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                onEdit(staff);
              }}
              className="p-2 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-colors"
              title="Edit Data Karyawan"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={handleDelete}
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
              title="Hapus Karyawan"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-xl transition-colors ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-50/40">
          {/* Quick Stats Ribbon */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
              <p className="text-[11px] text-slate-400 font-medium">Tugas Aktif</p>
              <p className="text-xl font-black text-blue-700 mt-0.5">{activeTasks.length}</p>
              <p className="text-[10px] text-slate-500">Sedang dikerjakan</p>
            </div>
            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
              <p className="text-[11px] text-slate-400 font-medium">Tugas Tuntas</p>
              <p className="text-xl font-black text-emerald-700 mt-0.5">{completedTasks.length}</p>
              <p className="text-[10px] text-slate-500">Selesai terverifikasi</p>
            </div>
            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
              <p className="text-[11px] text-slate-400 font-medium">Masa Kerja</p>
              <p className="text-sm font-black text-slate-800 mt-1">{calculateTenure(staff.joinDate)}</p>
              <p className="text-[10px] text-slate-500">Sejak {staff.joinDate ? formatDateShort(staff.joinDate) : '-'}</p>
            </div>
          </div>

          {/* Contact & Shift Info */}
          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Informasi Kepegawaian & Kontak
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="flex items-center gap-2 text-slate-700">
                <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <span className="text-[10px] text-slate-400 block">WhatsApp / Telepon</span>
                  <a
                    href={`https://wa.me/${staff.phone.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-emerald-700 hover:underline flex items-center gap-1 font-mono"
                  >
                    {staff.phone}
                    <ExternalLink className="w-3 h-3 inline" />
                  </a>
                </div>
              </div>

              {staff.email && (
                <div className="flex items-center gap-2 text-slate-700">
                  <Mail className="w-4 h-4 text-blue-600 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-400 block">Email Kantor</span>
                    <span className="font-semibold text-slate-800">{staff.email}</span>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 text-slate-700">
                <Briefcase className="w-4 h-4 text-purple-600 shrink-0" />
                <div>
                  <span className="text-[10px] text-slate-400 block">Hubungan Kerja</span>
                  <span className="font-bold text-slate-800">{staff.employmentType || 'Tetap (Full-time)'}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-slate-700">
                <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                <div>
                  <span className="text-[10px] text-slate-400 block">Shift Kerja</span>
                  <span className="font-bold text-slate-800">{staff.shift || 'Pagi (07:00 - 15:00)'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          {staff.emergencyContact && staff.emergencyContact.name && (
            <div className="p-3.5 bg-rose-50/60 rounded-xl border border-rose-200/80 text-xs space-y-1.5">
              <div className="flex items-center gap-2 text-rose-800 font-bold">
                <HeartHandshake className="w-4 h-4 text-rose-600" />
                <span>Kontak Darurat (Emergency Contact)</span>
              </div>
              <div className="flex items-center justify-between text-slate-700">
                <div>
                  <span className="font-bold text-slate-900">{staff.emergencyContact.name}</span>
                  <span className="text-slate-500 ml-1">({staff.emergencyContact.relationship})</span>
                </div>
                <a
                  href={`tel:${staff.emergencyContact.phone}`}
                  className="font-bold font-mono text-rose-700 hover:underline flex items-center gap-1"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {staff.emergencyContact.phone}
                </a>
              </div>
            </div>
          )}

          {/* Responsibilities & Skills */}
          {(staff.responsibilities || (staff.skills && staff.skills.length > 0)) && (
            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
              {staff.responsibilities && (
                <div>
                  <span className="text-xs font-bold text-slate-900 block mb-1">
                    Tanggung Jawab Utama di Outlet:
                  </span>
                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    {staff.responsibilities}
                  </p>
                </div>
              )}

              {staff.skills && staff.skills.length > 0 && (
                <div>
                  <span className="text-xs font-bold text-slate-900 block mb-1.5">
                    Keahlian & Kemampuan:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {staff.skills.map((sk) => (
                      <span
                        key={sk}
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1"
                      >
                        <Award className="w-3 h-3 text-emerald-600" />
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Assigned Tasks Section */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-emerald-600" />
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Tugas yang Ditugaskan ({staffTasks.length})
                </h4>
              </div>

              <button
                onClick={() => {
                  openFormModal('task', {
                    businessId: staff.businessId,
                    picName: staff.name,
                  });
                  onClose();
                }}
                className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                + Beri Tugas
              </button>
            </div>

            {staffTasks.length === 0 ? (
              <div className="p-4 bg-white rounded-xl border border-slate-200 text-center text-xs text-slate-400">
                Belum ada tugas yang ditugaskan kepada staf ini.
              </div>
            ) : (
              <div className="space-y-2">
                {staffTasks.slice(0, 5).map((t) => (
                  <div
                    key={t.id}
                    onClick={() => {
                      setSelectedTaskId(t.id);
                      onClose();
                      navigateTo('tasks');
                    }}
                    className="p-3 bg-white rounded-xl border border-slate-200 hover:border-emerald-300 cursor-pointer transition-all flex items-center justify-between text-xs shadow-2xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{t.name}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Deadline: {formatDateShort(t.dueDate)} • Prioritas: {t.priority}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        t.status === 'Selesai'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : 'bg-amber-100 text-amber-800 border-amber-200'
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            onClick={() => onEdit(staff)}
            className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 transition-colors flex items-center gap-1.5"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit Profil Karyawan</span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
