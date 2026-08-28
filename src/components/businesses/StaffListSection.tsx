import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { PIC, StaffStatus } from '../../types';
import {
  Users,
  Plus,
  Search,
  Filter,
  Phone,
  Mail,
  Clock,
  Briefcase,
  ExternalLink,
  Edit2,
  Trash2,
  CheckSquare,
  Award,
  ChevronRight,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { formatDateShort } from '../../utils/formatters';

interface Props {
  businessId: string;
  onOpenAddModal: () => void;
  onOpenEditModal: (staff: PIC) => void;
  onOpenDetailModal: (staff: PIC) => void;
}

export const StaffListSection: React.FC<Props> = ({
  businessId,
  onOpenAddModal,
  onOpenEditModal,
  onOpenDetailModal,
}) => {
  const { pics, tasks, deletePIC, openConfirmDialog } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Filter staff by business
  const bizStaff = useMemo(() => {
    return pics.filter((p) => p.businessId === businessId);
  }, [pics, businessId]);

  // Statistics
  const totalCount = bizStaff.length;
  const activeCount = bizStaff.filter((s) => s.status === 'Aktif' || (s.isActive && !s.status)).length;
  const probationCount = bizStaff.filter((s) => s.status === 'Probation').length;
  const onLeaveCount = bizStaff.filter((s) => s.status === 'Cuti').length;

  const filteredStaff = useMemo(() => {
    return bizStaff.filter((s) => {
      const matchStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'Aktif' && (s.status === 'Aktif' || (!s.status && s.isActive))) ||
        s.status === statusFilter;

      const q = searchQuery.toLowerCase();
      const matchSearch =
        !searchQuery ||
        s.name.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        (s.employeeId && s.employeeId.toLowerCase().includes(q)) ||
        (s.department && s.department.toLowerCase().includes(q)) ||
        s.phone.toLowerCase().includes(q);

      return matchStatus && matchSearch;
    });
  }, [bizStaff, statusFilter, searchQuery]);

  const handleDelete = (staff: PIC, e: React.MouseEvent) => {
    e.stopPropagation();
    openConfirmDialog({
      title: 'Hapus Data Karyawan?',
      message: `Apakah Anda yakin ingin menghapus data "${staff.name}" (${staff.role}) dari unit bisnis ${staff.businessName}?`,
      confirmLabel: 'Ya, Hapus',
      cancelLabel: 'Batal',
      isDanger: true,
      onConfirm: () => deletePIC(staff.id),
    });
  };

  const calculateTenure = (dateStr?: string) => {
    if (!dateStr) return '-';
    const start = new Date(dateStr);
    const now = new Date();
    const diffMonths =
      (now.getFullYear() - start.getFullYear()) * 12 +
      (now.getMonth() - start.getMonth());
    if (diffMonths < 1) return '< 1 bln';
    const years = Math.floor(diffMonths / 12);
    const months = diffMonths % 12;
    if (years === 0) return `${months} bln`;
    if (months === 0) return `${years} thn`;
    return `${years} th ${months} bln`;
  };

  return (
    <div id="staff-list-section" className="space-y-4">
      {/* Top Banner & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-600" />
            <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
              Daftar Staf & Karyawan Outlet
            </h3>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
              {totalCount} Anggota Tim
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola data staf operasional, nomor kontak WhatsApp, shift tugas, dan penanggung jawab outlet.
          </p>
        </div>

        <button
          onClick={onOpenAddModal}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-xs transition-all self-start sm:self-auto shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Tambah Karyawan</span>
        </button>
      </div>

      {/* Stats Summary Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs">
          <span className="text-[10px] text-slate-400 font-bold uppercase">Total Karyawan</span>
          <p className="text-lg font-black text-slate-900 mt-0.5">{totalCount} Orang</p>
        </div>
        <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs">
          <span className="text-[10px] text-emerald-600 font-bold uppercase">Karyawan Aktif</span>
          <p className="text-lg font-black text-emerald-700 mt-0.5">{activeCount} Orang</p>
        </div>
        <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs">
          <span className="text-[10px] text-amber-600 font-bold uppercase">Probation / Percobaan</span>
          <p className="text-lg font-black text-amber-700 mt-0.5">{probationCount} Orang</p>
        </div>
        <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs">
          <span className="text-[10px] text-blue-600 font-bold uppercase">Sedang Cuti</span>
          <p className="text-lg font-black text-blue-700 mt-0.5">{onLeaveCount} Orang</p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 bg-white p-3 rounded-xl border border-slate-200">
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, NIK, jabatan, no. HP..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-900 focus:bg-white outline-hidden"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-none pb-0.5 sm:pb-0">
          {(['ALL', 'Aktif', 'Probation', 'Cuti', 'Non-aktif'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === st
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'ALL' ? 'Semua Status' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Staff List Grid */}
      {filteredStaff.length === 0 ? (
        <div className="p-8 bg-white rounded-xl border border-slate-200 text-center space-y-3">
          <Users className="w-10 h-10 text-slate-300 mx-auto stroke-1" />
          <div>
            <p className="text-sm font-bold text-slate-700">
              {searchQuery || statusFilter !== 'ALL'
                ? 'Tidak ada staf yang sesuai dengan filter'
                : 'Belum ada data staf untuk unit bisnis ini'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Tambahkan data PIC, Store Manager, Crew Dapur, Stylist, atau Staf Toko untuk memulai.
            </p>
          </div>
          <button
            onClick={onOpenAddModal}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Karyawan Pertama</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filteredStaff.map((staff) => {
            const staffTasks = tasks.filter(
              (t) =>
                t.picId === staff.id ||
                t.picName?.toLowerCase() === staff.name.toLowerCase()
            );
            const activeTasksCount = staffTasks.filter((t) => t.status !== 'Selesai').length;

            return (
              <div
                key={staff.id}
                onClick={() => onOpenDetailModal(staff)}
                className="p-4 bg-white rounded-xl border border-slate-200 hover:border-emerald-300 shadow-2xs hover:shadow-sm cursor-pointer transition-all flex flex-col justify-between group space-y-3"
              >
                <div>
                  {/* Top Card: Avatar, Name, NIK, Status */}
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl ${
                          staff.avatarColor || 'bg-emerald-600'
                        } text-white flex items-center justify-center font-extrabold text-sm shadow-2xs shrink-0`}
                      >
                        {staff.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-extrabold text-slate-900 text-sm group-hover:text-emerald-950 transition-colors">
                            {staff.name}
                          </h4>
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium">
                          {staff.employeeId && (
                            <span className="font-mono text-slate-600 font-bold bg-slate-100 px-1.5 py-0.2 rounded-md">
                              {staff.employeeId}
                            </span>
                          )}
                          <span>•</span>
                          <span className="text-slate-700 font-semibold">{staff.role}</span>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap ${
                        staff.status === 'Aktif' || (!staff.status && staff.isActive)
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

                  {/* Details Meta */}
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs pt-2.5 border-t border-slate-100">
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <a
                        href={`https://wa.me/${staff.phone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="font-mono text-[11px] font-semibold text-emerald-700 hover:underline truncate"
                      >
                        {staff.phone}
                      </a>
                    </div>

                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span className="text-[11px] font-medium truncate">
                        {staff.shift ? staff.shift.split(' ')[0] : 'Pagi'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Briefcase className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span className="text-[11px] text-slate-700 font-medium truncate">
                        {staff.employmentType ? staff.employmentType.split(' ')[0] : 'Tetap'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-slate-600">
                      <CheckSquare className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span className="text-[11px] font-semibold text-blue-700">
                        {activeTasksCount} Tugas Aktif
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Bottom Actions */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-medium">
                    Masa kerja: {calculateTenure(staff.joinDate)}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenEditModal(staff);
                      }}
                      className="p-1.5 text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                      title="Edit Karyawan"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => handleDelete(staff, e)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Hapus Karyawan"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onOpenDetailModal(staff)}
                      className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                      title="Lihat Detail"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
