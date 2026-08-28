// Tipe Data untuk APRISE Operational Command Center

export type BusinessCategory =
  | 'F&B'
  | 'Salon'
  | 'Kecantikan'
  | 'Salon & Kecantikan'
  | 'Retail'
  | 'Gudang'
  | 'Gudang / Warehouse'
  | 'Head Office'
  | 'Lainnya';

export type HealthStatus = 'Baik' | 'Perlu Perhatian' | 'Bermasalah';

export type ProjectPriority = 'Normal' | 'Mendesak' | 'Kritis';
export type PriorityLevel = ProjectPriority;
export type UrgencyLevel = ProjectPriority;

export type TaskComplexity = 'Rendah' | 'Sedang' | 'Tinggi';

export type ProjectCondition = 'Belum Dimulai' | 'Berjalan' | 'Perlu Perhatian' | 'Terhambat' | 'Selesai' | 'Ditutup';

export type ProjectStage =
  | 'Permintaan / Masalah'
  | 'Penilaian'
  | 'Perencanaan'
  | 'Persetujuan'
  | 'Pelaksanaan'
  | 'Pemantauan'
  | 'Verifikasi'
  | 'Evaluasi'
  | 'Ditutup';

export type ProjectCategory =
  | 'Operasional'
  | 'Penjualan'
  | 'SDM'
  | 'Peralatan'
  | 'Pemeliharaan'
  | 'Kualitas'
  | 'Pelayanan'
  | 'Keuangan'
  | 'Pemasaran'
  | 'Gudang'
  | 'Sistem'
  | 'Perbaikan'
  | 'Lainnya';

export type TaskStatus =
  | 'Belum Dimulai'
  | 'Dikerjakan'
  | 'Tertunda'
  | 'Menunggu Verifikasi'
  | 'Selesai'
  | 'Dibuka Kembali';

export type IssueCategory =
  | 'Kerapian & Kebersihan'
  | 'Peralatan & Mesin'
  | 'Stok & Inventaris'
  | 'Pelayanan & Pelanggan'
  | 'Kepatuhan SOP'
  | 'Disiplin Staf'
  | 'Keuangan & Kasir'
  | 'Fasilitas & Bangunan'
  | 'Lainnya';

export type IssueSource =
  | 'Kunjungan'
  | 'Inspeksi Langsung'
  | 'Keluhan'
  | 'Keluhan Pelanggan'
  | 'Pemeriksaan'
  | 'Laporan Crew'
  | 'Laporan Karyawan'
  | 'Owner'
  | 'Manajer'
  | 'Audit Internal'
  | 'Kerusakan Alat'
  | 'Rekomendasi Manajer'
  | 'Lainnya';

export type IssueStatus =
  | 'Baru'
  | 'Dianalisis'
  | 'Rencana Tindakan'
  | 'Dikerjakan'
  | 'Ditindaklanjuti'
  | 'Menunggu Verifikasi'
  | 'Selesai';

export type ActionPlanStatus =
  | 'Direncanakan'
  | 'Belum Dimulai'
  | 'Dikerjakan'
  | 'Berjalan'
  | 'Menunggu Bukti'
  | 'Menunggu Verifikasi'
  | 'Selesai'
  | 'Dibuka Kembali';

export type DecisionCategory =
  | 'Peralatan'
  | 'Anggaran'
  | 'Pembelian'
  | 'Renovasi'
  | 'Personel'
  | 'Kerjasama'
  | 'Kebijakan'
  | 'Lainnya';

export type DecisionStatus =
  | 'Draft'
  | 'Menunggu Keputusan'
  | 'Disetujui'
  | 'Ditolak'
  | 'Revisi'
  | 'Ditunda'
  | 'Selesai Ditindaklanjuti';

export type ChecklistItemStatus = 'Sesuai' | 'OK' | 'Perlu Perbaikan' | 'Temuan' | 'Belum Diperiksa';

export interface Business {
  id: string;
  name: string;
  category: BusinessCategory;
  description?: string;
  managerName?: string;
  location?: string;
  isActive: boolean;
  createdAt: string;
}

export type EmploymentType =
  | 'Tetap (Full-time)'
  | 'Kontrak'
  | 'Paruh Waktu (Part-time)'
  | 'Harian Lepas'
  | 'Magang / Intern';

export type StaffStatus = 'Aktif' | 'Cuti' | 'Probation' | 'Non-aktif';

export type ShiftType =
  | 'Pagi (07:00 - 15:00)'
  | 'Siang (11:00 - 19:00)'
  | 'Sore / Malam (15:00 - 23:00)'
  | 'Normal Kantor (08:30 - 17:00)'
  | 'Fleksibel / On-Call';

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface PIC {
  id: string;
  name: string;
  employeeId?: string; // NIK / ID Karyawan (e.g. AP-GPK-001)
  role: string; // Jabatan / Posisi
  department?: string; // Departemen (e.g. Kitchen, Service, Kasir, Frontliner, Gudang)
  businessId: string;
  businessName: string;
  phone: string;
  email?: string;
  employmentType?: EmploymentType;
  shift?: ShiftType;
  status?: StaffStatus;
  joinDate?: string; // YYYY-MM-DD
  salaryRate?: string;
  emergencyContact?: EmergencyContact;
  skills?: string[];
  responsibilities?: string;
  notes?: string;
  avatarColor?: string;
  isActive: boolean;
}

export interface ProjectDeliverable {
  id: string;
  title: string;
  isCompleted: boolean;
  dueDate?: string;
}

export interface Project {
  id: string;
  name: string;
  businessId: string;
  businessName: string;
  category: ProjectCategory;
  background: string;
  mainProblem: string;
  objective: string;
  targetResult: string;
  picId?: string;
  picName: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  priority: ProjectPriority;
  condition: ProjectCondition;
  currentStage: ProjectStage;
  managerAssessment: 'Sesuai Rencana' | 'Perlu Perhatian' | 'Terhambat' | 'Kritis';
  notes?: string;
  progress?: number;
  deliverables?: ProjectDeliverable[];
  dependsOnProjectId?: string; // Predecessor project ID
  dependsOnProjectName?: string;
  dependencies?: string[]; // IDs of successor projects
  includeInOwnerReport: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SubTask {
  id: string;
  title: string;
  isCompleted: boolean;
}

export interface Task {
  id: string;
  name: string;
  businessId: string;
  businessName: string;
  projectId?: string;
  projectName?: string;
  issueId?: string;
  category?: string;
  picId?: string;
  picName: string;
  startDate?: string;
  dueDate: string; // YYYY-MM-DD
  priority: ProjectPriority;
  complexity?: TaskComplexity;
  status: TaskStatus;
  progress: number; // 0 - 100
  description?: string;
  subtasks?: SubTask[];
  notes?: string;
  completionProof?: string;
  completionProofUrl?: string;
  completionNote?: string;
  completedAt?: string;
  verifierName?: string;
  verifiedAt?: string;
  reopenReason?: string;
  includeInOwnerReport?: boolean;
  createdAt: string;
}

export interface Issue {
  id: string;
  title: string;
  businessId: string;
  businessName: string;
  category?: string;
  foundDate?: string; // YYYY-MM-DD
  reportedDate?: string;
  source: IssueSource;
  description: string;
  rootCause?: string;
  impact: string;
  priority: ProjectPriority;
  picId?: string;
  picName?: string;
  dueDate?: string;
  status: IssueStatus;
  relatedVisitId?: string;
  includeInOwnerReport?: boolean;
  createdAt: string;
}

export interface ActionPlan {
  id: string;
  issueId?: string;
  issueTitle?: string;
  businessId: string;
  businessName: string;
  finding: string; // Temuan
  rootCause: string; // Penyebab Utama
  correctiveAction: string; // Tindakan Perbaikan
  preventiveAction?: string; // Tindakan Pencegahan
  picId?: string;
  picName: string;
  dueDate: string; // YYYY-MM-DD
  status: ActionPlanStatus;
  proofNote?: string;
  proofUrl?: string;
  verificationNote?: string;
  result?: 'Berhasil' | 'Belum Berhasil';
  reopenReason?: string;
  verifiedAt?: string;
  includeInOwnerReport?: boolean;
  createdAt: string;
}

export interface ChecklistItem {
  id: string;
  category: string;
  item: string;
  status: string;
  note?: string;
}

export interface StoreVisit {
  id: string;
  businessId: string;
  businessName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  visitorName?: string;
  purpose: string;
  generalCondition: string;
  peopleMet: string;
  notes?: string;
  findings?: string;
  goodPoints?: string;
  positiveFindings?: string;
  negativeFindings?: string;
  immediateAction?: string;
  followUpRequired?: string;
  improvementPoints?: string;
  photoUrl?: string;
  followUpPlan?: string;
  checklistItems?: ChecklistItem[];
  picId?: string;
  picName?: string;
  dueDate?: string;
  includeInOwnerReport?: boolean;
  createdAt: string;
}

export interface DecisionOption {
  id: string;
  title: string;
  description: string;
  pros?: string;
  cons?: string;
  estimatedCost?: number;
}

export interface OwnerDecision {
  id: string;
  title: string;
  businessId: string;
  businessName: string;
  category?: string;
  background?: string;
  problem?: string;
  description?: string;
  solutionOptions?: string;
  options?: DecisionOption[];
  managerRecommendation: string;
  estimatedCost?: number; // in IDR
  impactIfApproved?: string;
  impactIfNotDone?: string;
  impactIfDelayed?: string;
  urgency: 'Normal' | 'Mendesak' | 'Kritis';
  requiredDate?: string; // YYYY-MM-DD
  status: DecisionStatus;
  decisionNotes?: string;
  ownerNotes?: string;
  decidedAt?: string;
  isDiscussed?: boolean;
  includeInOwnerReport?: boolean;
  createdAt: string;
}

export interface OperationalInspection {
  id: string;
  businessId: string;
  businessName: string;
  groupName: string; // e.g. Crew, Kebersihan, Produk, Peralatan, Stok, Pelayanan
  itemName: string;
  standard: string;
  status: ChecklistItemStatus;
  notes?: string;
  lastCheckedDate: string;
  checkerName: string;
}

export interface ActivityLog {
  id: string;
  entityType: 'project' | 'task' | 'issue' | 'visit' | 'decision' | 'action_plan' | 'business' | 'manager' | 'report' | 'pic' | 'staff';
  entityId: string;
  entityName: string;
  businessName: string;
  action: string;
  description: string;
  timestamp: string; // ISO
  actorName: string;
}

export interface Achievement {
  id: string;
  title: string;
  businessName: string;
  description: string;
  completedDate: string;
  category: string;
  includeInOwnerReport: boolean;
}

export interface FilterState {
  businessId: string; // 'ALL' or specific business id
  dateRange: 'today' | 'this_week' | 'this_month' | 'custom';
  customStartDate?: string;
  customEndDate?: string;
  searchQuery?: string;
}

export interface AppNotification {
  id: string;
  type: 'urgent' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  linkType?: 'task' | 'project' | 'decision' | 'issue' | 'verification' | 'report';
  targetId?: string;
  createdAt: string;
  isRead: boolean;
}

export type ReportStatus = 'Draft' | 'Final' | 'Disetujui';

export interface OwnerReport {
  id: string;
  title: string;
  periodType: 'weekly' | 'monthly' | 'custom';
  periodLabel?: string;
  startDate: string;
  endDate: string;
  publishDate?: string;
  authorName: string;
  authorRole?: string;
  executiveSummary: string;
  keyHighlights?: string[];
  criticalNotes?: string;
  ownerRecommendations?: string;
  specialInstructions?: string;
  businessScope?: string;
  status: ReportStatus;
  createdAt: string;
  updatedAt?: string;
}

export type ManagerStatus = 'Aktif' | 'Cuti' | 'Non-Aktif';

export interface ManagerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  department: string;
  avatarColor?: string;
  assignedBusinessIds: string[];
  status: ManagerStatus;
  joinDate: string; // YYYY-MM-DD
  bio?: string;
  specialization?: string;
  signatureTitle?: string;
  isCurrentActive?: boolean;
  createdAt: string;
}
