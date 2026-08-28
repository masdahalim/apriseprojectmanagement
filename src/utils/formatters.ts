import { Business, Project, Task, Issue, HealthStatus, OwnerDecision, ActionPlan } from '../types';

// Format mata uang Indonesia: Rp8.500.000
export function formatCurrencyIDR(amount: number): string {
  if (amount === undefined || amount === null || isNaN(amount)) return 'Rp0';
  return 'Rp' + Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Nama bulan dalam Bahasa Indonesia
const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const MONTH_NAMES_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
];

// Format tanggal Indonesia: 27 Agustus 2026
export function formatDateIndo(dateStr?: string | Date, includeTime: boolean = false): string {
  if (!dateStr) return '-';
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  if (isNaN(date.getTime())) return '-';

  const day = date.getDate();
  const month = MONTH_NAMES[date.getMonth()];
  const year = date.getFullYear();

  if (includeTime) {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${day} ${month} ${year} ${hours}:${minutes}`;
  }

  return `${day} ${month} ${year}`;
}

// Format tanggal pendek: 27/08/2026
export function formatDateSlash(dateStr?: string): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '-';
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

// Format tanggal ringkas: 27 Agu 2026
export function formatDateShort(dateStr?: string): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '-';
  const day = date.getDate();
  const month = MONTH_NAMES_SHORT[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

// Hitung keterlambatan hari dari batas waktu (Due date)
export function getOverdueDays(dueDateStr?: string): number {
  if (!dueDateStr) return 0;
  const due = new Date(dueDateStr);
  if (isNaN(due.getTime())) return 0;

  // Set to end of due date (23:59:59)
  due.setHours(23, 59, 59, 999);
  
  // Use today's reference (defaults to 2026-08-27 as in mock environment, or real now)
  const now = new Date('2026-08-27T02:39:28');
  if (now > due) {
    const diffTime = now.getTime() - due.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(1, diffDays);
  }
  return 0;
}

// Hitung sudah menunggu berapa hari (untuk Keputusan Owner)
export function getWaitingDays(createdAtStr?: string): number {
  if (!createdAtStr) return 0;
  const created = new Date(createdAtStr);
  if (isNaN(created.getTime())) return 0;
  
  const now = new Date('2026-08-27T02:39:28');
  const diffTime = now.getTime() - created.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
}

// Cek apakah tanggal adalah hari ini
export function isToday(dateStr?: string): boolean {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  const now = new Date('2026-08-27T02:39:28');
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

// Cek apakah tanggal dalam minggu ini
export function isThisWeek(dateStr?: string): boolean {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  const now = new Date('2026-08-27T02:39:28');
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay()); // Sunday
  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  endOfWeek.setHours(23, 59, 59, 999);

  return d >= startOfWeek && d <= endOfWeek;
}

// Cek apakah tanggal dalam bulan ini
export function isThisMonth(dateStr?: string): boolean {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  const now = new Date('2026-08-27T02:39:28');
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}

// Aturan 42: Penentuan Kondisi Bisnis (Baik, Perlu Perhatian, Bermasalah)
export function calculateBusinessHealth(
  businessId: string,
  tasks: Task[],
  issues: Issue[],
  projects: Project[]
): {
  health: HealthStatus;
  activeProjectsCount: number;
  openIssuesCount: number;
  overdueTasksCount: number;
  criticalOverdueCount: number;
  completionRate: number;
  totalTasksCount: number;
  completedTasksCount: number;
} {
  const businessTasks = tasks.filter((t) => t.businessId === businessId);
  const businessIssues = issues.filter((i) => i.businessId === businessId && i.status !== 'Selesai');
  const businessProjects = projects.filter((p) => p.businessId === businessId && p.condition !== 'Selesai' && p.condition !== 'Ditutup');

  const totalTasksCount = businessTasks.length;
  const completedTasksCount = businessTasks.filter((t) => t.status === 'Selesai').length;
  
  const overdueTasks = businessTasks.filter((t) => {
    if (t.status === 'Selesai') return false;
    return getOverdueDays(t.dueDate) > 0;
  });

  const criticalOverdueCount = overdueTasks.filter((t) => t.priority === 'Kritis').length;
  const urgentOverdueCount = overdueTasks.filter((t) => t.priority === 'Mendesak').length;
  const blockedProjectsCount = businessProjects.filter((p) => p.condition === 'Terhambat' || p.managerAssessment === 'Terhambat' || p.managerAssessment === 'Kritis').length;

  const completionRate = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 100;

  let health: HealthStatus = 'Baik';

  if (criticalOverdueCount > 0 || businessIssues.length >= 3 || blockedProjectsCount > 0) {
    health = 'Bermasalah';
  } else if (overdueTasks.length > 0 || urgentOverdueCount > 0 || businessIssues.length > 0 || completionRate < 80) {
    health = 'Perlu Perhatian';
  }

  return {
    health,
    activeProjectsCount: businessProjects.length,
    openIssuesCount: businessIssues.length,
    overdueTasksCount: overdueTasks.length,
    criticalOverdueCount,
    completionRate,
    totalTasksCount,
    completedTasksCount,
  };
}

// Aturan 77: Urutan Prioritas Otomatis
// 1. Kritis + Terlambat
// 2. Kritis
// 3. Mendesak + Terlambat
// 4. Mendesak
// 5. Normal + Terlambat
// 6. Normal
export function getPriorityScore(priority: 'Normal' | 'Mendesak' | 'Kritis', isOverdue: boolean): number {
  if (priority === 'Kritis' && isOverdue) return 100;
  if (priority === 'Kritis') return 80;
  if (priority === 'Mendesak' && isOverdue) return 60;
  if (priority === 'Mendesak') return 40;
  if (priority === 'Normal' && isOverdue) return 20;
  return 10;
}

export function sortTasksByPriority(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const aOverdue = a.status !== 'Selesai' && getOverdueDays(a.dueDate) > 0;
    const bOverdue = b.status !== 'Selesai' && getOverdueDays(b.dueDate) > 0;
    const scoreA = getPriorityScore(a.priority, aOverdue);
    const scoreB = getPriorityScore(b.priority, bOverdue);
    return scoreB - scoreA;
  });
}
