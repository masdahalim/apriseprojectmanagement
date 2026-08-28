import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Task, TaskStatus } from '../../types';
import {
  CheckSquare,
  Clock,
  Building2,
  User,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  FolderKanban,
  GripVertical,
  Plus,
  ArrowRight,
  MoveRight,
  Sparkles,
  ChevronRight,
  ListTodo,
} from 'lucide-react';
import { formatDateShort, getOverdueDays } from '../../utils/formatters';

interface TaskKanbanBoardProps {
  tasks: Task[];
  onSelectTask: (taskId: string) => void;
}

interface KanbanColumnDef {
  status: TaskStatus;
  label: string;
  sublabel: string;
  badgeColor: string;
  headerBg: string;
  colBg: string;
  dropBorder: string;
  icon: React.ElementType;
}

export const TaskKanbanBoard: React.FC<TaskKanbanBoardProps> = ({
  tasks,
  onSelectTask,
}) => {
  const { updateTask, openFormModal, openVerificationModal } = useApp();

  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [activeDropCol, setActiveDropCol] = useState<TaskStatus | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const columns: KanbanColumnDef[] = [
    {
      status: 'Belum Dimulai',
      label: 'Belum Dimulai',
      sublabel: 'Antrean rencana tugas',
      badgeColor: 'bg-slate-100 text-slate-700 border-slate-300',
      headerBg: 'bg-slate-100 text-slate-800 border-slate-300',
      colBg: 'bg-slate-50/70 border-slate-200/90',
      dropBorder: 'border-slate-400 bg-slate-100/80',
      icon: Clock,
    },
    {
      status: 'Dikerjakan',
      label: 'Sedang Dikerjakan',
      sublabel: 'Proses eksekusi lapangan',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-300',
      headerBg: 'bg-blue-50 text-blue-900 border-blue-200',
      colBg: 'bg-blue-50/30 border-blue-100/90',
      dropBorder: 'border-blue-500 bg-blue-100/60 ring-2 ring-blue-300',
      icon: ListTodo,
    },
    {
      status: 'Tertunda',
      label: 'Tertunda / Terkendala',
      sublabel: 'Menunggu prasyarat/isu',
      badgeColor: 'bg-rose-100 text-rose-800 border-rose-300',
      headerBg: 'bg-rose-50 text-rose-900 border-rose-200',
      colBg: 'bg-rose-50/30 border-rose-100/90',
      dropBorder: 'border-rose-500 bg-rose-100/60 ring-2 ring-rose-300',
      icon: AlertOctagon,
    },
    {
      status: 'Menunggu Verifikasi',
      label: 'Menunggu Verifikasi',
      sublabel: 'Bukti siap diperiksa',
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
      headerBg: 'bg-amber-50 text-amber-900 border-amber-200',
      colBg: 'bg-amber-50/30 border-amber-100/90',
      dropBorder: 'border-amber-500 bg-amber-100/60 ring-2 ring-amber-300',
      icon: ShieldCheck,
    },
    {
      status: 'Selesai',
      label: 'Selesai Terverifikasi',
      sublabel: 'Tuntas & tervalidasi',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      headerBg: 'bg-emerald-50 text-emerald-900 border-emerald-200',
      colBg: 'bg-emerald-50/30 border-emerald-100/90',
      dropBorder: 'border-emerald-500 bg-emerald-100/60 ring-2 ring-emerald-300',
      icon: CheckCircle2,
    },
  ];

  // Drag & Drop Handlers
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedTaskId(taskId);
  };

  const handleDragOver = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (activeDropCol !== status) {
      setActiveDropCol(status);
    }
  };

  const handleDragLeave = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    if (activeDropCol === status) {
      setActiveDropCol(null);
    }
  };

  const handleDrop = (e: React.DragEvent, targetStatus: TaskStatus) => {
    e.preventDefault();
    setActiveDropCol(null);
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    setDraggedTaskId(null);

    if (!taskId) return;

    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    if (task.status === targetStatus) return;

    // Logic updates based on target status
    const updates: Partial<Task> = { status: targetStatus };

    if (targetStatus === 'Selesai') {
      updates.progress = 100;
      updates.completedAt = new Date().toISOString();
      showToast(`Tugas "${task.name}" berhasil dipindahkan ke Selesai.`);
    } else if (targetStatus === 'Dikerjakan' && task.progress === 0) {
      updates.progress = 25;
      showToast(`Tugas "${task.name}" mulai Dikerjakan (Progres 25%).`);
    } else if (targetStatus === 'Menunggu Verifikasi') {
      updates.progress = 90;
      showToast(`Tugas "${task.name}" diajukan ke Verifikasi.`);
    } else if (targetStatus === 'Belum Dimulai') {
      updates.progress = 0;
      showToast(`Tugas "${task.name}" dikembalikan ke Belum Dimulai.`);
    } else {
      showToast(`Status tugas "${task.name}" diubah menjadi ${targetStatus}.`);
    }

    updateTask(taskId, updates);
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
    setActiveDropCol(null);
  };

  // Quick move handler for dropdown/buttons (Accessibility & Mobile)
  const handleQuickMove = (e: React.MouseEvent, taskId: string, targetStatus: TaskStatus) => {
    e.stopPropagation();
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === targetStatus) return;

    const updates: Partial<Task> = { status: targetStatus };
    if (targetStatus === 'Selesai') {
      updates.progress = 100;
      updates.completedAt = new Date().toISOString();
    } else if (targetStatus === 'Dikerjakan' && task.progress === 0) {
      updates.progress = 25;
    }
    updateTask(taskId, updates);
    showToast(`Status tugas diubah ke ${targetStatus}`);
  };

  return (
    <div className="space-y-4">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Kanban Board Container (5 Horizontal Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-start select-none">
        {columns.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.status);
          const isDropActive = activeDropCol === col.status;
          const ColIcon = col.icon;

          const overdueInCol = colTasks.filter(
            (t) => t.status !== 'Selesai' && getOverdueDays(t.dueDate) > 0
          ).length;

          return (
            <div
              key={col.status}
              id={`kanban-col-${col.status.toLowerCase().replace(/\s+/g, '-')}`}
              onDragOver={(e) => handleDragOver(e, col.status)}
              onDragLeave={(e) => handleDragLeave(e, col.status)}
              onDrop={(e) => handleDrop(e, col.status)}
              className={`rounded-2xl border transition-all duration-200 flex flex-col min-h-[580px] ${
                isDropActive ? col.dropBorder : col.colBg
              }`}
            >
              {/* Column Header */}
              <div className={`p-3.5 rounded-t-2xl border-b flex items-center justify-between ${col.headerBg}`}>
                <div className="flex items-center gap-2 min-w-0">
                  <ColIcon className="w-4 h-4 shrink-0 opacity-80" />
                  <div className="truncate">
                    <h3 className="font-extrabold text-xs uppercase tracking-wider truncate">
                      {col.label}
                    </h3>
                    <p className="text-[10px] opacity-75 truncate">{col.sublabel}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {overdueInCol > 0 && (
                    <span
                      title={`${overdueInCol} tugas melewati batas waktu`}
                      className="px-1.5 py-0.5 rounded-md bg-rose-500 text-white text-[9px] font-black"
                    >
                      {overdueInCol} Telat
                    </span>
                  )}
                  <span className="w-6 h-6 rounded-full bg-white/90 text-slate-800 text-xs font-black flex items-center justify-center shadow-2xs border border-black/5">
                    {colTasks.length}
                  </span>
                </div>
              </div>

              {/* Droppable Card Area */}
              <div className="p-2.5 space-y-2.5 flex-1 flex flex-col">
                {colTasks.length === 0 ? (
                  <div
                    className={`flex-1 flex flex-col items-center justify-center p-6 text-center border-2 border-dashed rounded-xl transition-colors ${
                      isDropActive
                        ? 'border-blue-400 bg-blue-50/50 text-blue-700'
                        : 'border-slate-200/80 text-slate-400'
                    }`}
                  >
                    <ColIcon className="w-6 h-6 mb-1.5 opacity-40" />
                    <p className="text-[11px] font-semibold">Tarik & Lepas Kartu ke Sini</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Tidak ada tugas dalam kolom ini</p>
                  </div>
                ) : (
                  colTasks.map((task) => {
                    const isDragging = draggedTaskId === task.id;
                    const isOverdue =
                      task.status !== 'Selesai' && getOverdueDays(task.dueDate) > 0;
                    const isPendingVerif = task.status === 'Menunggu Verifikasi';

                    return (
                      <div
                        key={task.id}
                        id={`task-card-${task.id}`}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        onDragEnd={handleDragEnd}
                        onClick={() => onSelectTask(task.id)}
                        className={`p-3.5 bg-white rounded-xl border transition-all cursor-grab active:cursor-grabbing shadow-2xs hover:shadow-md space-y-2.5 group relative ${
                          isDragging
                            ? 'opacity-40 scale-95 border-dashed border-blue-500 ring-2 ring-blue-300'
                            : isOverdue
                            ? 'border-rose-300 hover:border-rose-400'
                            : isPendingVerif
                            ? 'border-amber-300 hover:border-amber-400 ring-1 ring-amber-200'
                            : 'border-slate-200 hover:border-blue-400'
                        }`}
                      >
                        {/* Drag Grip Handle & Top Tags */}
                        <div className="flex items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1 min-w-0">
                            <GripVertical className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500 shrink-0 cursor-grab" />
                            <span className="text-[10px] font-bold text-slate-600 truncate max-w-[110px] bg-slate-100 px-1.5 py-0.5 rounded">
                              {task.businessName}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                task.priority === 'Kritis'
                                  ? 'bg-rose-100 text-rose-800'
                                  : task.priority === 'Mendesak'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {task.priority}
                            </span>
                          </div>
                        </div>

                        {/* Title */}
                        <h4 className="font-bold text-slate-900 text-xs leading-snug group-hover:text-blue-900 line-clamp-2">
                          {task.name}
                        </h4>

                        {/* Project Link if available */}
                        {task.projectName && (
                          <div className="flex items-center gap-1 text-[10px] text-blue-600 bg-blue-50/70 px-2 py-0.5 rounded-md truncate">
                            <FolderKanban className="w-3 h-3 shrink-0" />
                            <span className="truncate">{task.projectName}</span>
                          </div>
                        )}

                        {/* Progress Bar & Sub-items */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="text-slate-500 font-medium">Progres</span>
                            <span className="font-mono font-bold text-slate-700">{task.progress}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                task.status === 'Selesai'
                                  ? 'bg-emerald-500'
                                  : isOverdue
                                  ? 'bg-rose-500'
                                  : 'bg-blue-600'
                              }`}
                              style={{ width: `${task.progress}%` }}
                            />
                          </div>
                        </div>

                        {/* Bottom Row: PIC, Due Date & Overdue Badge */}
                        <div className="flex items-center justify-between text-[10px] text-slate-500 pt-2 border-t border-slate-100">
                          <div className="flex items-center gap-1 truncate max-w-[100px]" title={task.picName}>
                            <User className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate font-medium">{task.picName.split(' ')[0]}</span>
                          </div>

                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            <span
                              className={`font-mono ${
                                isOverdue ? 'text-rose-600 font-black' : 'text-slate-600'
                              }`}
                            >
                              {formatDateShort(task.dueDate)}
                            </span>
                          </div>
                        </div>

                        {/* Action Toolbar on Card Hover / Direct Verif button */}
                        {isPendingVerif && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openVerificationModal('task', task);
                            }}
                            className="w-full py-1.5 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1 shadow-2xs transition-colors"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Verifikasi Tugas</span>
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
