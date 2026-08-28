import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import {
  Business,
  PIC,
  Project,
  Task,
  Issue,
  ActionPlan,
  StoreVisit,
  OwnerDecision,
  OperationalInspection,
  ActivityLog,
  Achievement,
  AppNotification,
  FilterState,
  TaskStatus,
  ProjectCondition,
  OwnerReport,
  DecisionStatus,
  ManagerProfile
} from '../types';
import {
  initializeStorageIfEmpty,
  reloadAllSampleData,
  resetAllDataToClean,
  BusinessRepository,
  PICRepository,
  ProjectRepository,
  TaskRepository,
  IssueRepository,
  ActionPlanRepository,
  VisitRepository,
  DecisionRepository,
  InspectionRepository,
  ActivityLogRepository,
  AchievementRepository,
  NotificationRepository,
  ManagerProfileRepository,
  ReportRepository
} from '../services/storage';

export type NavMenu =
  | 'command-center'
  | 'businesses'
  | 'projects'
  | 'tasks'
  | 'operations'
  | 'visits'
  | 'issues'
  | 'action-plans'
  | 'owner-decisions'
  | 'reports'
  | 'activity-log'
  | 'managers'
  | 'settings'
  | 'calendar';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  text: string;
}

export interface ConfirmDialogState {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDanger?: boolean;
  onConfirm: () => void;
}

interface FormModalState {
  isOpen: boolean;
  type: 'project' | 'task' | 'issue' | 'action_plan' | 'visit' | 'decision' | 'business' | 'pic' | 'manager' | null;
  initialData?: any;
}

interface AppContextType {
  // Navigation & Filter
  currentMenu: NavMenu;
  setCurrentMenu: (menu: NavMenu) => void;
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  
  // Data State
  businesses: Business[];
  pics: PIC[];
  projects: Project[];
  tasks: Task[];
  issues: Issue[];
  actionPlans: ActionPlan[];
  visits: StoreVisit[];
  decisions: OwnerDecision[];
  inspections: OperationalInspection[];
  activityLogs: ActivityLog[];
  achievements: Achievement[];
  notifications: AppNotification[];
  reports: OwnerReport[];
  managerProfiles: ManagerProfile[];
  activeManager: ManagerProfile;
  activeManagerId: string;
  
  // Toast & Modals
  toasts: ToastMessage[];
  showToast: (text: string, type?: ToastMessage['type']) => void;
  confirmDialog: ConfirmDialogState;
  openConfirmDialog: (config: Omit<ConfirmDialogState, 'isOpen'>) => void;
  closeConfirmDialog: () => void;

  // Search & Global Modals
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isQuickActionOpen: boolean;
  setIsQuickActionOpen: (open: boolean) => void;
  isNotificationOpen: boolean;
  setIsNotificationOpen: (open: boolean) => void;

  // Selected details modal target
  selectedProjectId: string | null;
  setSelectedProjectId: (id: string | null) => void;
  selectedTaskId: string | null;
  setSelectedTaskId: (id: string | null) => void;
  selectedBusinessId: string | null;
  setSelectedBusinessId: (id: string | null) => void;
  selectedIssueId: string | null;
  setSelectedIssueId: (id: string | null) => void;
  selectedVisitId: string | null;
  setSelectedVisitId: (id: string | null) => void;
  selectedDecisionId: string | null;
  setSelectedDecisionId: (id: string | null) => void;
  selectedActionPlanId: string | null;
  setSelectedActionPlanId: (id: string | null) => void;
  selectedManagerId: string | null;
  setSelectedManagerId: (id: string | null) => void;
  selectedReportId: string | null;
  setSelectedReportId: (id: string | null) => void;

  // Form modals state
  formModal: FormModalState;
  formModalState: FormModalState;
  openFormModal: (type: 'project' | 'task' | 'issue' | 'action_plan' | 'visit' | 'decision' | 'business' | 'pic' | 'manager', initialData?: any) => void;
  closeFormModal: () => void;

  // Verification modal state
  verificationModal: {
    isOpen: boolean;
    type: 'task' | 'action_plan';
    item: Task | ActionPlan | null;
  };
  openVerificationModal: (type: 'task' | 'action_plan', item: Task | ActionPlan) => void;
  closeVerificationModal: () => void;

  // CRUD Actions
  createProject: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => Project;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;

  createTask: (task: Omit<Task, 'id' | 'createdAt'>) => Task;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  submitTaskForVerification: (id: string, proofNote: string, proofUrl?: string) => void;
  completeTaskWithProof: (id: string, proofNote: string, proofUrl?: string) => void;
  verifyTask: (id: string, approved: boolean, reopenReason?: string) => void;

  createIssue: (issue: Omit<Issue, 'id' | 'createdAt'>) => Issue;
  updateIssue: (id: string, updates: Partial<Issue>) => void;
  deleteIssue: (id: string) => void;

  createActionPlan: (plan: Omit<ActionPlan, 'id' | 'createdAt'>) => ActionPlan;
  updateActionPlan: (id: string, updates: Partial<ActionPlan>) => void;
  deleteActionPlan: (id: string) => void;
  submitActionPlanProof: (id: string, proofNote: string, proofUrl?: string) => void;
  verifyActionPlan: (id: string, approved: boolean, reopenReason?: string) => void;

  createVisit: (visit: Omit<StoreVisit, 'id' | 'createdAt'>) => StoreVisit;
  updateVisit: (id: string, updates: Partial<StoreVisit>) => void;
  deleteVisit: (id: string) => void;

  createDecision: (decision: Omit<OwnerDecision, 'id' | 'createdAt'>) => OwnerDecision;
  createOwnerDecision: (decision: Omit<OwnerDecision, 'id' | 'createdAt'>) => OwnerDecision;
  updateDecision: (id: string, updates: Partial<OwnerDecision>) => void;
  deleteDecision: (id: string) => void;
  markDecisionDiscussed: (id: string) => void;
  setDecisionStatus: (id: string, status: OwnerDecision['status'], ownerNotes?: string) => void;
  recordOwnerDecision: (id: string, status: DecisionStatus, ownerNotes: string) => void;

  updateInspectionStatus: (id: string, status: OperationalInspection['status'], notes?: string) => void;
  createInspection: (inspection: Omit<OperationalInspection, 'id'>) => void;

  createBusiness: (biz: Omit<Business, 'id' | 'createdAt'>) => Business;
  updateBusiness: (id: string, updates: Partial<Business>) => void;
  deleteBusiness: (id: string) => void;

  createPIC: (pic: Omit<PIC, 'id'>) => PIC;
  updatePIC: (id: string, updates: Partial<PIC>) => void;
  deletePIC: (id: string) => void;

  // Manager Profiles CRUD & Switching
  createManagerProfile: (profile: Omit<ManagerProfile, 'id' | 'createdAt'>) => ManagerProfile;
  updateManagerProfile: (id: string, updates: Partial<ManagerProfile>) => void;
  deleteManagerProfile: (id: string) => boolean;
  setActiveManagerId: (id: string) => void;

  // Owner Reports CRUD & Editing before export
  createReport: (report: Omit<OwnerReport, 'id' | 'createdAt'>) => OwnerReport;
  updateReport: (id: string, updates: Partial<OwnerReport>) => void;
  deleteReport: (id: string) => boolean;

  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;

  // Data reset actions
  handleReloadSampleData: () => void;
  handleResetData: () => void;

  // Quick navigation helper
  navigateTo: (menu: NavMenu, filterBizId?: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Navigation & Filter
  const [currentMenu, setCurrentMenu] = useState<NavMenu>('command-center');
  const [filters, setFilters] = useState<FilterState>({
    businessId: 'ALL',
    dateRange: 'this_month',
    searchQuery: '',
  });

  // State collections
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [pics, setPics] = useState<PIC[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [actionPlans, setActionPlans] = useState<ActionPlan[]>([]);
  const [visits, setVisits] = useState<StoreVisit[]>([]);
  const [decisions, setDecisions] = useState<OwnerDecision[]>([]);
  const [inspections, setInspections] = useState<OperationalInspection[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [reports, setReports] = useState<OwnerReport[]>([]);
  const [managerProfiles, setManagerProfiles] = useState<ManagerProfile[]>([]);
  const [activeManagerId, setActiveManagerIdState] = useState<string>('mgr-1');

  // UI States
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isQuickActionOpen, setIsQuickActionOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  // Selected Entities
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [selectedBusinessId, setSelectedBusinessId] = useState<string | null>(null);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [selectedVisitId, setSelectedVisitId] = useState<string | null>(null);
  const [selectedDecisionId, setSelectedDecisionId] = useState<string | null>(null);
  const [selectedActionPlanId, setSelectedActionPlanId] = useState<string | null>(null);
  const [selectedManagerId, setSelectedManagerId] = useState<string | null>(null);
  const [selectedReportId, setSelectedReportId] = useState<string | null>('rep-1');

  // Modal forms
  const [formModalState, setFormModalState] = useState<FormModalState>({
    isOpen: false,
    type: null,
  });

  // Verification modal
  const [verificationModal, setVerificationModal] = useState<{
    isOpen: boolean;
    type: 'task' | 'action_plan';
    item: Task | ActionPlan | null;
  }>({
    isOpen: false,
    type: 'task',
    item: null,
  });

  // Load Initial Data from storage
  const loadAllData = () => {
    initializeStorageIfEmpty();
    setBusinesses(BusinessRepository.getAll());
    setPics(PICRepository.getAll());
    setProjects(ProjectRepository.getAll());
    setTasks(TaskRepository.getAll());
    setIssues(IssueRepository.getAll());
    setActionPlans(ActionPlanRepository.getAll());
    setVisits(VisitRepository.getAll());
    setDecisions(DecisionRepository.getAll());
    setInspections(InspectionRepository.getAll());
    setActivityLogs(ActivityLogRepository.getAll());
    setAchievements(AchievementRepository.getAll());
    setNotifications(NotificationRepository.getAll());
    setReports(ReportRepository.getAll());
    const managers = ManagerProfileRepository.getAll();
    setManagerProfiles(managers);
    const activeId = ManagerProfileRepository.getActiveId();
    setActiveManagerIdState(activeId);
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Toast helper
  const showToast = (text: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const openConfirmDialog = (config: Omit<ConfirmDialogState, 'isOpen'>) => {
    setConfirmDialog({ ...config, isOpen: true });
  };

  const closeConfirmDialog = () => {
    setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
  };

  const openFormModal = (
    type: 'project' | 'task' | 'issue' | 'action_plan' | 'visit' | 'decision' | 'business' | 'pic',
    initialData?: any
  ) => {
    setFormModalState({ isOpen: true, type, initialData });
  };

  const closeFormModal = () => {
    setFormModalState({ isOpen: false, type: null, initialData: undefined });
  };

  const openVerificationModal = (type: 'task' | 'action_plan', item: Task | ActionPlan) => {
    setVerificationModal({ isOpen: true, type, item });
  };

  const closeVerificationModal = () => {
    setVerificationModal({ isOpen: false, type: 'task', item: null });
  };

  const navigateTo = (menu: NavMenu, filterBizId?: string) => {
    if (filterBizId) {
      setFilters((prev) => ({ ...prev, businessId: filterBizId }));
    }
    setCurrentMenu(menu);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ----------------------------------------------------
  // BUSINESS CRUD
  // ----------------------------------------------------
  const createBusiness = (data: Omit<Business, 'id' | 'createdAt'>): Business => {
    const newBiz: Business = {
      ...data,
      id: `biz-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    BusinessRepository.create(newBiz);
    setBusinesses(BusinessRepository.getAll());
    showToast(`Unit bisnis "${newBiz.name}" berhasil dibuat.`);
    return newBiz;
  };

  const updateBusiness = (id: string, updates: Partial<Business>) => {
    const updated = BusinessRepository.update(id, updates);
    if (updated) {
      setBusinesses(BusinessRepository.getAll());
      showToast(`Data bisnis "${updated.name}" berhasil diperbarui.`);
    }
  };

  const deleteBusiness = (id: string) => {
    const biz = businesses.find((b) => b.id === id);
    if (biz) {
      BusinessRepository.delete(id);
      setBusinesses(BusinessRepository.getAll());
      showToast(`Bisnis "${biz.name}" berhasil dihapus.`);
    }
  };

  // ----------------------------------------------------
  // PIC / STAFF CRUD
  // ----------------------------------------------------
  const createPIC = (data: Omit<PIC, 'id'>): PIC => {
    const newPIC: PIC = {
      ...data,
      id: `pic-${Date.now()}`,
      isActive: data.isActive !== undefined ? data.isActive : true,
    };
    PICRepository.create(newPIC);
    setPics(PICRepository.getAll());

    ActivityLogRepository.log({
      entityType: 'pic',
      entityId: newPIC.id,
      entityName: newPIC.name,
      businessName: newPIC.businessName,
      action: 'Tambah Staf / Karyawan',
      description: `Karyawan baru "${newPIC.name}" (${newPIC.role}) ditambahkan ke ${newPIC.businessName}.`,
      actorName: activeManager?.name || 'Manajer Operasional',
    });
    setActivityLogs(ActivityLogRepository.getAll());

    showToast(`Karyawan "${newPIC.name}" (${newPIC.role}) berhasil ditambahkan ke ${newPIC.businessName}.`);
    return newPIC;
  };

  const updatePIC = (id: string, updates: Partial<PIC>) => {
    const updated = PICRepository.update(id, updates);
    if (updated) {
      setPics(PICRepository.getAll());

      ActivityLogRepository.log({
        entityType: 'pic',
        entityId: updated.id,
        entityName: updated.name,
        businessName: updated.businessName,
        action: 'Pembaruan Data Karyawan',
        description: `Informasi karyawan "${updated.name}" (${updated.role}) berhasil diperbarui.`,
        actorName: activeManager?.name || 'Manajer Operasional',
      });
      setActivityLogs(ActivityLogRepository.getAll());

      showToast(`Data karyawan "${updated.name}" berhasil diperbarui.`);
    }
  };

  const deletePIC = (id: string) => {
    const pic = pics.find((p) => p.id === id);
    if (pic) {
      PICRepository.delete(id);
      setPics(PICRepository.getAll());

      ActivityLogRepository.log({
        entityType: 'pic',
        entityId: id,
        entityName: pic.name,
        businessName: pic.businessName,
        action: 'Hapus Data Karyawan',
        description: `Karyawan "${pic.name}" (${pic.role}) dihapus dari daftar unit bisnis ${pic.businessName}.`,
        actorName: activeManager?.name || 'Manajer Operasional',
      });
      setActivityLogs(ActivityLogRepository.getAll());

      showToast(`Karyawan "${pic.name}" berhasil dihapus dari sistem.`);
    }
  };

  // ----------------------------------------------------
  // PROJECT CRUD
  // ----------------------------------------------------
  const createProject = (data: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Project => {
    const newProject: Project = {
      ...data,
      id: `proj-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    ProjectRepository.create(newProject);
    setProjects(ProjectRepository.getAll());

    ActivityLogRepository.log({
      entityType: 'project',
      entityId: newProject.id,
      entityName: newProject.name,
      businessName: newProject.businessName,
      action: 'Proyek Dibuat',
      description: `Proyek baru "${newProject.name}" dimulai dengan target selesai ${newProject.endDate}.`,
      actorName: 'Manajer Operasional',
    });
    setActivityLogs(ActivityLogRepository.getAll());

    showToast(`Proyek "${newProject.name}" berhasil dibuat.`);
    return newProject;
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    const updated = ProjectRepository.update(id, updates);
    if (updated) {
      setProjects(ProjectRepository.getAll());

      if (updates.condition || updates.currentStage || updates.managerAssessment) {
        ActivityLogRepository.log({
          entityType: 'project',
          entityId: updated.id,
          entityName: updated.name,
          businessName: updated.businessName,
          action: 'Pembaruan Proyek',
          description: `Kondisi proyek diperbarui menjadi "${updated.condition}" (Tahap: ${updated.currentStage}).`,
          actorName: 'Manajer Operasional',
        });
        setActivityLogs(ActivityLogRepository.getAll());
      }

      showToast(`Proyek "${updated.name}" berhasil diperbarui.`);
    }
  };

  const deleteProject = (id: string) => {
    const proj = projects.find((p) => p.id === id);
    if (proj) {
      ProjectRepository.delete(id);
      setProjects(ProjectRepository.getAll());
      showToast(`Proyek "${proj.name}" berhasil dihapus.`);
    }
  };

  // ----------------------------------------------------
  // TASK CRUD & VERIFICATION FLOW
  // ----------------------------------------------------
  const createTask = (data: Omit<Task, 'id' | 'createdAt'>): Task => {
    const newTask: Task = {
      ...data,
      id: `task-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    TaskRepository.create(newTask);
    setTasks(TaskRepository.getAll());

    ActivityLogRepository.log({
      entityType: 'task',
      entityId: newTask.id,
      entityName: newTask.name,
      businessName: newTask.businessName,
      action: 'Tugas Dibuat',
      description: `Tugas "${newTask.name}" ditugaskan kepada ${newTask.picName} (Batas: ${newTask.dueDate}).`,
      actorName: 'Manajer Operasional',
    });
    setActivityLogs(ActivityLogRepository.getAll());

    showToast(`Tugas "${newTask.name}" berhasil dibuat.`);
    return newTask;
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    const updated = TaskRepository.update(id, updates);
    if (updated) {
      setTasks(TaskRepository.getAll());
      showToast(`Tugas "${updated.name}" berhasil diperbarui.`);
    }
  };

  const deleteTask = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      TaskRepository.delete(id);
      setTasks(TaskRepository.getAll());
      showToast(`Tugas "${task.name}" berhasil dihapus.`);
    }
  };

  const submitTaskForVerification = (id: string, proofNote: string, proofUrl?: string) => {
    const updated = TaskRepository.update(id, {
      status: 'Menunggu Verifikasi',
      progress: 100,
      completionProof: proofNote,
      completionProofUrl: proofUrl,
      completionNote: proofNote,
      completedAt: new Date().toISOString(),
    });
    if (updated) {
      setTasks(TaskRepository.getAll());

      ActivityLogRepository.log({
        entityType: 'task',
        entityId: updated.id,
        entityName: updated.name,
        businessName: updated.businessName,
        action: 'Menunggu Verifikasi',
        description: `${updated.picName} menyelesaikan tugas dan mengunggah bukti pengerjaan.`,
        actorName: updated.picName,
      });
      setActivityLogs(ActivityLogRepository.getAll());

      NotificationRepository.create({
        id: `notif-${Date.now()}`,
        type: 'warning',
        title: 'Pekerjaan Menunggu Verifikasi',
        message: `Tugas "${updated.name}" di ${updated.businessName} siap diperiksa.`,
        linkType: 'verification',
        targetId: updated.id,
        createdAt: new Date().toISOString(),
        isRead: false,
      });
      setNotifications(NotificationRepository.getAll());

      showToast('Pekerjaan dikirim untuk verifikasi.');
    }
  };

  const verifyTask = (id: string, approved: boolean, reopenReason?: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    if (approved) {
      const updated = TaskRepository.update(id, {
        status: 'Selesai',
        progress: 100,
        verifierName: 'Manajer Operasional',
        verifiedAt: new Date().toISOString(),
      });
      if (updated) {
        setTasks(TaskRepository.getAll());
        ActivityLogRepository.log({
          entityType: 'task',
          entityId: updated.id,
          entityName: updated.name,
          businessName: updated.businessName,
          action: 'Pekerjaan Disetujui',
          description: `Tugas "${updated.name}" telah diverifikasi dan disetujui oleh Manajer Operasional.`,
          actorName: 'Manajer Operasional',
        });
        setActivityLogs(ActivityLogRepository.getAll());
        showToast('Pekerjaan berhasil disetujui.');
      }
    } else {
      const updated = TaskRepository.update(id, {
        status: 'Dikerjakan',
        progress: 50,
        reopenReason: reopenReason || 'Hasil pekerjaan belum memenuhi standar.',
      });
      if (updated) {
        setTasks(TaskRepository.getAll());
        ActivityLogRepository.log({
          entityType: 'task',
          entityId: updated.id,
          entityName: updated.name,
          businessName: updated.businessName,
          action: 'Pekerjaan Dibuka Kembali',
          description: `Tugas "${updated.name}" dibuka kembali: "${reopenReason}".`,
          actorName: 'Manajer Operasional',
        });
        setActivityLogs(ActivityLogRepository.getAll());
        showToast('Pekerjaan dibuka kembali untuk perbaikan.', 'warning');
      }
    }
  };

  // ----------------------------------------------------
  // ISSUE CRUD
  // ----------------------------------------------------
  const createIssue = (data: Omit<Issue, 'id' | 'createdAt'>): Issue => {
    const newIssue: Issue = {
      ...data,
      id: `issue-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    IssueRepository.create(newIssue);
    setIssues(IssueRepository.getAll());

    ActivityLogRepository.log({
      entityType: 'issue',
      entityId: newIssue.id,
      entityName: newIssue.title,
      businessName: newIssue.businessName,
      action: 'Masalah Dicatat',
      description: `Masalah baru "${newIssue.title}" (${newIssue.priority}) ditemukan dari ${newIssue.source}.`,
      actorName: 'Manajer Operasional',
    });
    setActivityLogs(ActivityLogRepository.getAll());

    showToast(`Masalah "${newIssue.title}" berhasil dicatat.`);
    return newIssue;
  };

  const updateIssue = (id: string, updates: Partial<Issue>) => {
    const updated = IssueRepository.update(id, updates);
    if (updated) {
      setIssues(IssueRepository.getAll());
      showToast(`Masalah "${updated.title}" berhasil diperbarui.`);
    }
  };

  const deleteIssue = (id: string) => {
    const issue = issues.find((i) => i.id === id);
    if (issue) {
      IssueRepository.delete(id);
      setIssues(IssueRepository.getAll());
      showToast(`Masalah "${issue.title}" berhasil dihapus.`);
    }
  };

  // ----------------------------------------------------
  // ACTION PLAN CRUD & VERIFICATION
  // ----------------------------------------------------
  const createActionPlan = (data: Omit<ActionPlan, 'id' | 'createdAt'>): ActionPlan => {
    const newPlan: ActionPlan = {
      ...data,
      id: `ap-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    ActionPlanRepository.create(newPlan);
    setActionPlans(ActionPlanRepository.getAll());

    ActivityLogRepository.log({
      entityType: 'action_plan',
      entityId: newPlan.id,
      entityName: newPlan.finding,
      businessName: newPlan.businessName,
      action: 'Rencana Tindakan Dibuat',
      description: `Rencana tindakan dibuat untuk PIC ${newPlan.picName} (Batas: ${newPlan.dueDate}).`,
      actorName: 'Manajer Operasional',
    });
    setActivityLogs(ActivityLogRepository.getAll());

    showToast('Rencana tindakan berhasil dibuat.');
    return newPlan;
  };

  const updateActionPlan = (id: string, updates: Partial<ActionPlan>) => {
    const updated = ActionPlanRepository.update(id, updates);
    if (updated) {
      setActionPlans(ActionPlanRepository.getAll());
      showToast('Rencana tindakan berhasil diperbarui.');
    }
  };

  const deleteActionPlan = (id: string) => {
    ActionPlanRepository.delete(id);
    setActionPlans(ActionPlanRepository.getAll());
    showToast('Rencana tindakan berhasil dihapus.');
  };

  const submitActionPlanProof = (id: string, proofNote: string, proofUrl?: string) => {
    const updated = ActionPlanRepository.update(id, {
      status: 'Menunggu Verifikasi',
      proofNote,
      proofUrl,
    });
    if (updated) {
      setActionPlans(ActionPlanRepository.getAll());
      showToast('Bukti tindakan berhasil dikirim untuk verifikasi.');
    }
  };

  const verifyActionPlan = (id: string, approved: boolean, reopenReason?: string) => {
    if (approved) {
      const updated = ActionPlanRepository.update(id, {
        status: 'Selesai',
        result: 'Berhasil',
        verifiedAt: new Date().toISOString(),
      });
      if (updated) {
        setActionPlans(ActionPlanRepository.getAll());
        showToast('Rencana tindakan berhasil diverifikasi & selesai.');
      }
    } else {
      const updated = ActionPlanRepository.update(id, {
        status: 'Dibuka Kembali',
        result: 'Belum Berhasil',
        reopenReason,
      });
      if (updated) {
        setActionPlans(ActionPlanRepository.getAll());
        showToast('Rencana tindakan dibuka kembali.', 'warning');
      }
    }
  };

  // ----------------------------------------------------
  // STORE VISIT CRUD
  // ----------------------------------------------------
  const createVisit = (data: Omit<StoreVisit, 'id' | 'createdAt'>): StoreVisit => {
    const newVisit: StoreVisit = {
      ...data,
      id: `visit-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    VisitRepository.create(newVisit);
    setVisits(VisitRepository.getAll());

    ActivityLogRepository.log({
      entityType: 'visit',
      entityId: newVisit.id,
      entityName: `Kunjungan ${newVisit.businessName}`,
      businessName: newVisit.businessName,
      action: 'Kunjungan Lapangan Dicatat',
      description: `Kunjungan di ${newVisit.businessName} selesai dicatat (Kondisi: ${newVisit.generalCondition}).`,
      actorName: 'Manajer Operasional',
    });
    setActivityLogs(ActivityLogRepository.getAll());

    showToast(`Kunjungan ke "${newVisit.businessName}" berhasil dicatat.`);
    return newVisit;
  };

  const updateVisit = (id: string, updates: Partial<StoreVisit>) => {
    const updated = VisitRepository.update(id, updates);
    if (updated) {
      setVisits(VisitRepository.getAll());
      showToast('Data kunjungan berhasil diperbarui.');
    }
  };

  const deleteVisit = (id: string) => {
    VisitRepository.delete(id);
    setVisits(VisitRepository.getAll());
    showToast('Data kunjungan berhasil dihapus.');
  };

  // ----------------------------------------------------
  // OWNER DECISION CRUD & ACTIONS
  // ----------------------------------------------------
  const createDecision = (data: Omit<OwnerDecision, 'id' | 'createdAt'>): OwnerDecision => {
    const newDecision: OwnerDecision = {
      ...data,
      id: `dec-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    DecisionRepository.create(newDecision);
    setDecisions(DecisionRepository.getAll());

    ActivityLogRepository.log({
      entityType: 'decision',
      entityId: newDecision.id,
      entityName: newDecision.title,
      businessName: newDecision.businessName,
      action: 'Pengajuan Keputusan Owner',
      description: `Pengajuan "${newDecision.title}" diajukan dengan urgensi ${newDecision.urgency}.`,
      actorName: 'Manajer Operasional',
    });
    setActivityLogs(ActivityLogRepository.getAll());

    showToast(`Permintaan keputusan Owner "${newDecision.title}" berhasil diajukan.`);
    return newDecision;
  };

  const updateDecision = (id: string, updates: Partial<OwnerDecision>) => {
    const updated = DecisionRepository.update(id, updates);
    if (updated) {
      setDecisions(DecisionRepository.getAll());
      showToast('Data keputusan Owner berhasil diperbarui.');
    }
  };

  const deleteDecision = (id: string) => {
    const d = decisions.find((dec) => dec.id === id);
    if (d) {
      DecisionRepository.delete(id);
      setDecisions(DecisionRepository.getAll());
      showToast(`Keputusan "${d.title}" berhasil dihapus.`);
    }
  };

  const markDecisionDiscussed = (id: string) => {
    const updated = DecisionRepository.update(id, { isDiscussed: true });
    if (updated) {
      setDecisions(DecisionRepository.getAll());
      showToast('Telah ditandai sudah dibahas bersama Owner.');
    }
  };

  const setDecisionStatus = (id: string, status: OwnerDecision['status'], ownerNotes?: string) => {
    const updated = DecisionRepository.update(id, {
      status,
      ownerNotes: ownerNotes !== undefined ? ownerNotes : undefined,
      decisionNotes: ownerNotes !== undefined ? ownerNotes : undefined,
      decidedAt: status === 'Disetujui' || status === 'Ditolak' ? new Date().toISOString() : undefined,
    });
    if (updated) {
      setDecisions(DecisionRepository.getAll());
      ActivityLogRepository.log({
        entityType: 'decision',
        entityId: updated.id,
        entityName: updated.title,
        businessName: updated.businessName,
        action: `Status Keputusan: ${status}`,
        description: `Keputusan Owner untuk "${updated.title}" diubah menjadi "${status}".`,
        actorName: 'Manajer Operasional',
      });
      setActivityLogs(ActivityLogRepository.getAll());
      showToast(`Status keputusan diubah menjadi: ${status}`);
    }
  };

  const recordOwnerDecision = (id: string, status: DecisionStatus, ownerNotes: string) => {
    setDecisionStatus(id, status, ownerNotes);
  };

  // ----------------------------------------------------
  // INSPECTIONS
  // ----------------------------------------------------
  const updateInspectionStatus = (id: string, status: OperationalInspection['status'], notes?: string) => {
    InspectionRepository.updateStatus(id, status, notes);
    setInspections(InspectionRepository.getAll());
    showToast('Pemeriksaan operasional diperbarui.');
  };

  const createInspection = (data: Omit<OperationalInspection, 'id'>) => {
    const newInsp: OperationalInspection = {
      ...data,
      id: `insp-${Date.now()}`,
    };
    InspectionRepository.create(newInsp);
    setInspections(InspectionRepository.getAll());
    showToast('Item pemeriksaan baru berhasil ditambahkan.');
  };

  // ----------------------------------------------------
  // MANAGER PROFILES CRUD & ACTIVE PROFILE
  // ----------------------------------------------------
  const activeManager = useMemo<ManagerProfile>(() => {
    const found = managerProfiles.find((m) => m.id === activeManagerId);
    if (found) return found;
    if (managerProfiles.length > 0) return managerProfiles[0];
    return {
      id: 'mgr-1',
      name: 'Budi Santoso, S.T., M.M.',
      email: 'budi.santoso@aprise.co.id',
      phone: '0812-8899-1234',
      role: 'General Manager Operasional',
      department: 'Direktorat Operasional & Pengendalian Kualitas',
      avatarColor: 'bg-emerald-600',
      assignedBusinessIds: [],
      status: 'Aktif',
      joinDate: '2024-03-01',
      bio: 'Manajer operasional grup bisnis APRISE.',
      specialization: 'Multi-unit Operations',
      signatureTitle: 'General Manager Operasional APRISE Group',
      createdAt: '2024-03-01T00:00:00Z',
    };
  }, [managerProfiles, activeManagerId]);

  const setActiveManagerId = (id: string) => {
    ManagerProfileRepository.setActiveId(id);
    setActiveManagerIdState(id);
    const target = managerProfiles.find(m => m.id === id);
    if (target) {
      showToast(`Beralih ke profil manajer: ${target.name}`);
    }
  };

  const createManagerProfile = (data: Omit<ManagerProfile, 'id' | 'createdAt'>): ManagerProfile => {
    const newManager: ManagerProfile = {
      ...data,
      id: `mgr-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    ManagerProfileRepository.create(newManager);
    const updatedList = ManagerProfileRepository.getAll();
    setManagerProfiles(updatedList);

    ActivityLogRepository.log({
      entityType: 'manager',
      entityId: newManager.id,
      entityName: newManager.name,
      businessName: 'APRISE Operational HQ',
      action: 'Tambah Akun Manajer',
      description: `Profil manajer baru "${newManager.name}" (${newManager.role}) berhasil ditambahkan.`,
      actorName: activeManager.name,
    });
    setActivityLogs(ActivityLogRepository.getAll());

    showToast(`Profil manajer "${newManager.name}" berhasil dibuat!`);
    return newManager;
  };

  const updateManagerProfile = (id: string, updates: Partial<ManagerProfile>) => {
    const updated = ManagerProfileRepository.update(id, updates);
    if (updated) {
      const updatedList = ManagerProfileRepository.getAll();
      setManagerProfiles(updatedList);

      ActivityLogRepository.log({
        entityType: 'manager',
        entityId: id,
        entityName: updated.name,
        businessName: 'APRISE Operational HQ',
        action: 'Update Profil Manajer',
        description: `Data profil manajer "${updated.name}" berhasil diperbarui.`,
        actorName: activeManager.name,
      });
      setActivityLogs(ActivityLogRepository.getAll());

      showToast(`Profil manajer "${updated.name}" berhasil diperbarui.`);
    }
  };

  const deleteManagerProfile = (id: string): boolean => {
    const target = managerProfiles.find(m => m.id === id);
    if (!target) return false;
    
    if (managerProfiles.length <= 1) {
      showToast('Minimal harus ada 1 profil manajer dalam sistem.', 'warning');
      return false;
    }

    const success = ManagerProfileRepository.delete(id);
    if (success) {
      const updatedList = ManagerProfileRepository.getAll();
      setManagerProfiles(updatedList);
      const newActiveId = ManagerProfileRepository.getActiveId();
      setActiveManagerIdState(newActiveId);

      ActivityLogRepository.log({
        entityType: 'manager',
        entityId: id,
        entityName: target.name,
        businessName: 'APRISE Operational HQ',
        action: 'Hapus Profil Manajer',
        description: `Profil manajer "${target.name}" telah dihapus dari sistem.`,
        actorName: activeManager.name,
      });
      setActivityLogs(ActivityLogRepository.getAll());

      showToast(`Profil manajer "${target.name}" berhasil dihapus.`);
      return true;
    }
    return false;
  };

  // ----------------------------------------------------
  // OWNER REPORTS CRUD & EDITING
  // ----------------------------------------------------
  const createReport = (data: Omit<OwnerReport, 'id' | 'createdAt'>): OwnerReport => {
    const newReport: OwnerReport = {
      ...data,
      id: `rep-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    ReportRepository.create(newReport);
    const list = ReportRepository.getAll();
    setReports(list);
    setSelectedReportId(newReport.id);

    ActivityLogRepository.log({
      entityType: 'report',
      entityId: newReport.id,
      entityName: newReport.title,
      businessName: newReport.businessScope || 'Seluruh Bisnis APRISE',
      action: 'Buat Laporan Owner',
      description: `Dokumen laporan "${newReport.title}" (${newReport.periodType}) berhasil dibuat.`,
      actorName: activeManager?.name || 'Manajer Operasional',
    });
    setActivityLogs(ActivityLogRepository.getAll());

    showToast(`Dokumen laporan "${newReport.title}" berhasil dibuat dan siap diedit.`);
    return newReport;
  };

  const updateReport = (id: string, updates: Partial<OwnerReport>) => {
    const updated = ReportRepository.update(id, updates);
    if (updated) {
      setReports(ReportRepository.getAll());

      ActivityLogRepository.log({
        entityType: 'report',
        entityId: updated.id,
        entityName: updated.title,
        businessName: updated.businessScope || 'Seluruh Bisnis APRISE',
        action: 'Pembaruan Laporan Owner',
        description: `Laporan "${updated.title}" diperbarui (Status: ${updated.status}).`,
        actorName: activeManager?.name || 'Manajer Operasional',
      });
      setActivityLogs(ActivityLogRepository.getAll());

      showToast(`Perubahan pada laporan "${updated.title}" berhasil disimpan.`);
    }
  };

  const deleteReport = (id: string): boolean => {
    const target = reports.find((r) => r.id === id);
    if (target) {
      ReportRepository.delete(id);
      const updatedList = ReportRepository.getAll();
      setReports(updatedList);
      if (selectedReportId === id) {
        setSelectedReportId(updatedList.length > 0 ? updatedList[0].id : null);
      }

      ActivityLogRepository.log({
        entityType: 'report',
        entityId: id,
        entityName: target.title,
        businessName: target.businessScope || 'Seluruh Bisnis APRISE',
        action: 'Hapus Laporan Owner',
        description: `Dokumen laporan "${target.title}" telah dihapus dari sistem.`,
        actorName: activeManager?.name || 'Manajer Operasional',
      });
      setActivityLogs(ActivityLogRepository.getAll());

      showToast(`Laporan "${target.title}" berhasil dihapus.`);
      return true;
    }
    return false;
  };

  // ----------------------------------------------------
  // NOTIFICATIONS
  // ----------------------------------------------------
  const markNotificationAsRead = (id: string) => {
    NotificationRepository.markAsRead(id);
    setNotifications(NotificationRepository.getAll());
  };

  const markAllNotificationsAsRead = () => {
    NotificationRepository.markAllAsRead();
    setNotifications(NotificationRepository.getAll());
    showToast('Semua notifikasi ditandai telah dibaca.');
  };

  // ----------------------------------------------------
  // RESET / RELOAD SAMPLE DATA
  // ----------------------------------------------------
  const handleReloadSampleData = () => {
    reloadAllSampleData();
    loadAllData();
    showToast('Data contoh realistis APRISE berhasil dimuat ulang!');
  };

  const handleResetData = () => {
    resetAllDataToClean();
    loadAllData();
    showToast('Seluruh data berhasil diatur ulang ke kondisi awal.');
  };

  return (
    <AppContext.Provider
      value={{
        currentMenu,
        setCurrentMenu,
        filters,
        setFilters,
        businesses,
        pics,
        projects,
        tasks,
        issues,
        actionPlans,
        visits,
        decisions,
        inspections,
        activityLogs,
        achievements,
        notifications,
        reports,
        managerProfiles,
        activeManager,
        activeManagerId,
        toasts,
        showToast,
        confirmDialog,
        openConfirmDialog,
        closeConfirmDialog,
        isSearchOpen,
        setIsSearchOpen,
        isQuickActionOpen,
        setIsQuickActionOpen,
        isNotificationOpen,
        setIsNotificationOpen,
        selectedProjectId,
        setSelectedProjectId,
        selectedTaskId,
        setSelectedTaskId,
        selectedBusinessId,
        setSelectedBusinessId,
        selectedIssueId,
        setSelectedIssueId,
        selectedVisitId,
        setSelectedVisitId,
        selectedDecisionId,
        setSelectedDecisionId,
        selectedActionPlanId,
        setSelectedActionPlanId,
        selectedManagerId,
        setSelectedManagerId,
        selectedReportId,
        setSelectedReportId,
        formModal: formModalState,
        formModalState,
        openFormModal,
        closeFormModal,
        verificationModal,
        openVerificationModal,
        closeVerificationModal,
        createProject,
        updateProject,
        deleteProject,
        createTask,
        updateTask,
        deleteTask,
        submitTaskForVerification,
        completeTaskWithProof: submitTaskForVerification,
        verifyTask,
        createIssue,
        updateIssue,
        deleteIssue,
        createActionPlan,
        updateActionPlan,
        deleteActionPlan,
        submitActionPlanProof,
        verifyActionPlan,
        createVisit,
        updateVisit,
        deleteVisit,
        createDecision,
        createOwnerDecision: createDecision,
        updateDecision,
        deleteDecision,
        markDecisionDiscussed,
        setDecisionStatus,
        recordOwnerDecision,
        updateInspectionStatus,
        createInspection,
        createBusiness,
        updateBusiness,
        deleteBusiness,
        createPIC,
        updatePIC,
        deletePIC,
        createManagerProfile,
        updateManagerProfile,
        deleteManagerProfile,
        setActiveManagerId,
        createReport,
        updateReport,
        deleteReport,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        handleReloadSampleData,
        handleResetData,
        navigateTo,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
