/**
 * APRISE Operational Command Center - Data Storage Service
 * 
 * CATATAN PENTING ARSITEKTUR:
 * Bagian penyimpanan sementara — nantinya diganti dengan InsForge.
 * Seluruh akses baca/tulis data disentralisasi di service ini agar saat migrasi
 * ke InsForge tidak perlu mengubah komponen antarmuka pengguna.
 */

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
  ManagerProfile,
  OwnerReport
} from '../types';
import {
  INITIAL_BUSINESSES,
  INITIAL_PICS,
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_ISSUES,
  INITIAL_ACTION_PLANS,
  INITIAL_VISITS,
  INITIAL_DECISIONS,
  INITIAL_INSPECTIONS,
  INITIAL_ACTIVITY_LOGS,
  INITIAL_ACHIEVEMENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_MANAGERS,
  INITIAL_REPORTS
} from '../data/initialData';

const STORAGE_KEYS = {
  BUSINESSES: 'aprise_businesses_v1',
  PICS: 'aprise_pics_v1',
  PROJECTS: 'aprise_projects_v1',
  TASKS: 'aprise_tasks_v1',
  ISSUES: 'aprise_issues_v1',
  ACTION_PLANS: 'aprise_action_plans_v1',
  VISITS: 'aprise_visits_v1',
  DECISIONS: 'aprise_decisions_v1',
  INSPECTIONS: 'aprise_inspections_v1',
  ACTIVITY_LOGS: 'aprise_activity_logs_v1',
  ACHIEVEMENTS: 'aprise_achievements_v1',
  NOTIFICATIONS: 'aprise_notifications_v1',
  MANAGERS: 'aprise_managers_v1',
  ACTIVE_MANAGER_ID: 'aprise_active_manager_id_v1',
  REPORTS: 'aprise_owner_reports_v1',
};

function getStoredItem<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch (error) {
    console.error(`Gagal membaca data lokal untuk kunci: ${key}`, error);
    return fallback;
  }
}

function setStoredItem<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Gagal menyimpan data lokal untuk kunci: ${key}`, error);
  }
}

// Inisialisasi awal jika localStorage masih kosong
export function initializeStorageIfEmpty(): void {
  if (!localStorage.getItem(STORAGE_KEYS.BUSINESSES)) {
    reloadAllSampleData();
  }
}

export function reloadAllSampleData(): void {
  setStoredItem(STORAGE_KEYS.BUSINESSES, INITIAL_BUSINESSES);
  setStoredItem(STORAGE_KEYS.PICS, INITIAL_PICS);
  setStoredItem(STORAGE_KEYS.PROJECTS, INITIAL_PROJECTS);
  setStoredItem(STORAGE_KEYS.TASKS, INITIAL_TASKS);
  setStoredItem(STORAGE_KEYS.ISSUES, INITIAL_ISSUES);
  setStoredItem(STORAGE_KEYS.ACTION_PLANS, INITIAL_ACTION_PLANS);
  setStoredItem(STORAGE_KEYS.VISITS, INITIAL_VISITS);
  setStoredItem(STORAGE_KEYS.DECISIONS, INITIAL_DECISIONS);
  setStoredItem(STORAGE_KEYS.INSPECTIONS, INITIAL_INSPECTIONS);
  setStoredItem(STORAGE_KEYS.ACTIVITY_LOGS, INITIAL_ACTIVITY_LOGS);
  setStoredItem(STORAGE_KEYS.ACHIEVEMENTS, INITIAL_ACHIEVEMENTS);
  setStoredItem(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  setStoredItem(STORAGE_KEYS.MANAGERS, INITIAL_MANAGERS);
  setStoredItem(STORAGE_KEYS.ACTIVE_MANAGER_ID, 'mgr-1');
  setStoredItem(STORAGE_KEYS.REPORTS, INITIAL_REPORTS);
}

export function resetAllDataToClean(): void {
  localStorage.clear();
  reloadAllSampleData();
}

/**
 * ==========================================
 * DATA ACCESS METHODS (REPOSITORIES)
 * Bagian penyimpanan sementara — nantinya diganti dengan InsForge.
 * ==========================================
 */

// 1. BUSINESSES
export const BusinessRepository = {
  getAll: (): Business[] => getStoredItem<Business[]>(STORAGE_KEYS.BUSINESSES, INITIAL_BUSINESSES),
  saveAll: (items: Business[]): void => setStoredItem(STORAGE_KEYS.BUSINESSES, items),
  getById: (id: string): Business | undefined => BusinessRepository.getAll().find(b => b.id === id),
  create: (item: Business): Business => {
    const list = BusinessRepository.getAll();
    const updated = [item, ...list];
    BusinessRepository.saveAll(updated);
    return item;
  },
  update: (id: string, updates: Partial<Business>): Business | null => {
    const list = BusinessRepository.getAll();
    const index = list.findIndex(b => b.id === id);
    if (index === -1) return null;
    list[index] = { ...list[index], ...updates };
    BusinessRepository.saveAll(list);
    return list[index];
  },
  delete: (id: string): boolean => {
    const list = BusinessRepository.getAll();
    const filtered = list.filter(b => b.id !== id);
    BusinessRepository.saveAll(filtered);
    return true;
  }
};

// 2. PICS
export const PICRepository = {
  getAll: (): PIC[] => getStoredItem<PIC[]>(STORAGE_KEYS.PICS, INITIAL_PICS),
  saveAll: (items: PIC[]): void => setStoredItem(STORAGE_KEYS.PICS, items),
  getById: (id: string): PIC | undefined => PICRepository.getAll().find(p => p.id === id),
  create: (item: PIC): PIC => {
    const list = PICRepository.getAll();
    const updated = [...list, item];
    PICRepository.saveAll(updated);
    return item;
  },
  update: (id: string, updates: Partial<PIC>): PIC | null => {
    const list = PICRepository.getAll();
    const index = list.findIndex(p => p.id === id);
    if (index === -1) return null;
    list[index] = { ...list[index], ...updates };
    PICRepository.saveAll(list);
    return list[index];
  },
  delete: (id: string): boolean => {
    const list = PICRepository.getAll();
    const filtered = list.filter(p => p.id !== id);
    PICRepository.saveAll(filtered);
    return true;
  }
};

// 3. PROJECTS
export const ProjectRepository = {
  getAll: (): Project[] => getStoredItem<Project[]>(STORAGE_KEYS.PROJECTS, INITIAL_PROJECTS),
  saveAll: (items: Project[]): void => setStoredItem(STORAGE_KEYS.PROJECTS, items),
  getById: (id: string): Project | undefined => ProjectRepository.getAll().find(p => p.id === id),
  create: (item: Project): Project => {
    const list = ProjectRepository.getAll();
    const updated = [item, ...list];
    ProjectRepository.saveAll(updated);
    return item;
  },
  update: (id: string, updates: Partial<Project>): Project | null => {
    const list = ProjectRepository.getAll();
    const index = list.findIndex(p => p.id === id);
    if (index === -1) return null;
    list[index] = { ...list[index], ...updates, updatedAt: new Date().toISOString() };
    ProjectRepository.saveAll(list);
    return list[index];
  },
  delete: (id: string): boolean => {
    const list = ProjectRepository.getAll();
    const filtered = list.filter(p => p.id !== id);
    ProjectRepository.saveAll(filtered);
    return true;
  }
};

// 4. TASKS
export const TaskRepository = {
  getAll: (): Task[] => getStoredItem<Task[]>(STORAGE_KEYS.TASKS, INITIAL_TASKS),
  saveAll: (items: Task[]): void => setStoredItem(STORAGE_KEYS.TASKS, items),
  getById: (id: string): Task | undefined => TaskRepository.getAll().find(t => t.id === id),
  create: (item: Task): Task => {
    const list = TaskRepository.getAll();
    const updated = [item, ...list];
    TaskRepository.saveAll(updated);
    return item;
  },
  update: (id: string, updates: Partial<Task>): Task | null => {
    const list = TaskRepository.getAll();
    const index = list.findIndex(t => t.id === id);
    if (index === -1) return null;
    list[index] = { ...list[index], ...updates };
    TaskRepository.saveAll(list);
    return list[index];
  },
  delete: (id: string): boolean => {
    const list = TaskRepository.getAll();
    const filtered = list.filter(t => t.id !== id);
    TaskRepository.saveAll(filtered);
    return true;
  }
};

// 5. ISSUES
export const IssueRepository = {
  getAll: (): Issue[] => getStoredItem<Issue[]>(STORAGE_KEYS.ISSUES, INITIAL_ISSUES),
  saveAll: (items: Issue[]): void => setStoredItem(STORAGE_KEYS.ISSUES, items),
  getById: (id: string): Issue | undefined => IssueRepository.getAll().find(i => i.id === id),
  create: (item: Issue): Issue => {
    const list = IssueRepository.getAll();
    const updated = [item, ...list];
    IssueRepository.saveAll(updated);
    return item;
  },
  update: (id: string, updates: Partial<Issue>): Issue | null => {
    const list = IssueRepository.getAll();
    const index = list.findIndex(i => i.id === id);
    if (index === -1) return null;
    list[index] = { ...list[index], ...updates };
    IssueRepository.saveAll(list);
    return list[index];
  },
  delete: (id: string): boolean => {
    const list = IssueRepository.getAll();
    const filtered = list.filter(i => i.id !== id);
    IssueRepository.saveAll(filtered);
    return true;
  }
};

// 6. ACTION PLANS
export const ActionPlanRepository = {
  getAll: (): ActionPlan[] => getStoredItem<ActionPlan[]>(STORAGE_KEYS.ACTION_PLANS, INITIAL_ACTION_PLANS),
  saveAll: (items: ActionPlan[]): void => setStoredItem(STORAGE_KEYS.ACTION_PLANS, items),
  getById: (id: string): ActionPlan | undefined => ActionPlanRepository.getAll().find(a => a.id === id),
  create: (item: ActionPlan): ActionPlan => {
    const list = ActionPlanRepository.getAll();
    const updated = [item, ...list];
    ActionPlanRepository.saveAll(updated);
    return item;
  },
  update: (id: string, updates: Partial<ActionPlan>): ActionPlan | null => {
    const list = ActionPlanRepository.getAll();
    const index = list.findIndex(a => a.id === id);
    if (index === -1) return null;
    list[index] = { ...list[index], ...updates };
    ActionPlanRepository.saveAll(list);
    return list[index];
  },
  delete: (id: string): boolean => {
    const list = ActionPlanRepository.getAll();
    const filtered = list.filter(a => a.id !== id);
    ActionPlanRepository.saveAll(filtered);
    return true;
  }
};

// 7. VISITS
export const VisitRepository = {
  getAll: (): StoreVisit[] => getStoredItem<StoreVisit[]>(STORAGE_KEYS.VISITS, INITIAL_VISITS),
  saveAll: (items: StoreVisit[]): void => setStoredItem(STORAGE_KEYS.VISITS, items),
  getById: (id: string): StoreVisit | undefined => VisitRepository.getAll().find(v => v.id === id),
  create: (item: StoreVisit): StoreVisit => {
    const list = VisitRepository.getAll();
    const updated = [item, ...list];
    VisitRepository.saveAll(updated);
    return item;
  },
  update: (id: string, updates: Partial<StoreVisit>): StoreVisit | null => {
    const list = VisitRepository.getAll();
    const index = list.findIndex(v => v.id === id);
    if (index === -1) return null;
    list[index] = { ...list[index], ...updates };
    VisitRepository.saveAll(list);
    return list[index];
  },
  delete: (id: string): boolean => {
    const list = VisitRepository.getAll();
    const filtered = list.filter(v => v.id !== id);
    VisitRepository.saveAll(filtered);
    return true;
  }
};

// 8. OWNER DECISIONS
export const DecisionRepository = {
  getAll: (): OwnerDecision[] => getStoredItem<OwnerDecision[]>(STORAGE_KEYS.DECISIONS, INITIAL_DECISIONS),
  saveAll: (items: OwnerDecision[]): void => setStoredItem(STORAGE_KEYS.DECISIONS, items),
  getById: (id: string): OwnerDecision | undefined => DecisionRepository.getAll().find(d => d.id === id),
  create: (item: OwnerDecision): OwnerDecision => {
    const list = DecisionRepository.getAll();
    const updated = [item, ...list];
    DecisionRepository.saveAll(updated);
    return item;
  },
  update: (id: string, updates: Partial<OwnerDecision>): OwnerDecision | null => {
    const list = DecisionRepository.getAll();
    const index = list.findIndex(d => d.id === id);
    if (index === -1) return null;
    list[index] = { ...list[index], ...updates };
    DecisionRepository.saveAll(list);
    return list[index];
  },
  delete: (id: string): boolean => {
    const list = DecisionRepository.getAll();
    const filtered = list.filter(d => d.id !== id);
    DecisionRepository.saveAll(filtered);
    return true;
  }
};

// 9. OPERATIONAL INSPECTIONS
export const InspectionRepository = {
  getAll: (): OperationalInspection[] => getStoredItem<OperationalInspection[]>(STORAGE_KEYS.INSPECTIONS, INITIAL_INSPECTIONS),
  saveAll: (items: OperationalInspection[]): void => setStoredItem(STORAGE_KEYS.INSPECTIONS, items),
  updateStatus: (id: string, status: OperationalInspection['status'], notes?: string): void => {
    const list = InspectionRepository.getAll();
    const index = list.findIndex(i => i.id === id);
    if (index !== -1) {
      list[index] = {
        ...list[index],
        status,
        notes: notes !== undefined ? notes : list[index].notes,
        lastCheckedDate: new Date().toISOString().split('T')[0]
      };
      InspectionRepository.saveAll(list);
    }
  },
  create: (item: OperationalInspection): OperationalInspection => {
    const list = InspectionRepository.getAll();
    const updated = [...list, item];
    InspectionRepository.saveAll(updated);
    return item;
  }
};

// 10. ACTIVITY LOGS
export const ActivityLogRepository = {
  getAll: (): ActivityLog[] => getStoredItem<ActivityLog[]>(STORAGE_KEYS.ACTIVITY_LOGS, INITIAL_ACTIVITY_LOGS),
  saveAll: (items: ActivityLog[]): void => setStoredItem(STORAGE_KEYS.ACTIVITY_LOGS, items),
  log: (log: Omit<ActivityLog, 'id' | 'timestamp'>): ActivityLog => {
    const list = ActivityLogRepository.getAll();
    const newEntry: ActivityLog = {
      ...log,
      id: `act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString()
    };
    const updated = [newEntry, ...list].slice(0, 100); // keep last 100 logs
    ActivityLogRepository.saveAll(updated);
    return newEntry;
  }
};

// 11. ACHIEVEMENTS
export const AchievementRepository = {
  getAll: (): Achievement[] => getStoredItem<Achievement[]>(STORAGE_KEYS.ACHIEVEMENTS, INITIAL_ACHIEVEMENTS),
  saveAll: (items: Achievement[]): void => setStoredItem(STORAGE_KEYS.ACHIEVEMENTS, items),
  create: (item: Achievement): Achievement => {
    const list = AchievementRepository.getAll();
    const updated = [item, ...list];
    AchievementRepository.saveAll(updated);
    return item;
  }
};

// 12. NOTIFICATIONS
export const NotificationRepository = {
  getAll: (): AppNotification[] => getStoredItem<AppNotification[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS),
  saveAll: (items: AppNotification[]): void => setStoredItem(STORAGE_KEYS.NOTIFICATIONS, items),
  markAsRead: (id: string): void => {
    const list = NotificationRepository.getAll();
    const index = list.findIndex(n => n.id === id);
    if (index !== -1) {
      list[index].isRead = true;
      NotificationRepository.saveAll(list);
    }
  },
  markAllAsRead: (): void => {
    const list = NotificationRepository.getAll().map(n => ({ ...n, isRead: true }));
    NotificationRepository.saveAll(list);
  },
  create: (item: AppNotification): AppNotification => {
    const list = NotificationRepository.getAll();
    const updated = [item, ...list];
    NotificationRepository.saveAll(updated);
    return item;
  }
};

// 13. MANAGER PROFILES
export const ManagerProfileRepository = {
  getAll: (): ManagerProfile[] => getStoredItem<ManagerProfile[]>(STORAGE_KEYS.MANAGERS, INITIAL_MANAGERS),
  saveAll: (items: ManagerProfile[]): void => setStoredItem(STORAGE_KEYS.MANAGERS, items),
  getById: (id: string): ManagerProfile | undefined => ManagerProfileRepository.getAll().find(m => m.id === id),
  getActiveId: (): string => getStoredItem<string>(STORAGE_KEYS.ACTIVE_MANAGER_ID, 'mgr-1'),
  setActiveId: (id: string): void => setStoredItem(STORAGE_KEYS.ACTIVE_MANAGER_ID, id),
  create: (item: ManagerProfile): ManagerProfile => {
    const list = ManagerProfileRepository.getAll();
    const updated = [item, ...list];
    ManagerProfileRepository.saveAll(updated);
    return item;
  },
  update: (id: string, updates: Partial<ManagerProfile>): ManagerProfile | null => {
    const list = ManagerProfileRepository.getAll();
    const index = list.findIndex(m => m.id === id);
    if (index === -1) return null;
    list[index] = { ...list[index], ...updates };
    ManagerProfileRepository.saveAll(list);
    return list[index];
  },
  delete: (id: string): boolean => {
    const list = ManagerProfileRepository.getAll();
    if (list.length <= 1) {
      return false; // Minimum 1 profile must remain
    }
    const filtered = list.filter(m => m.id !== id);
    ManagerProfileRepository.saveAll(filtered);
    // If active manager was deleted, fall back to first remaining
    if (ManagerProfileRepository.getActiveId() === id) {
      ManagerProfileRepository.setActiveId(filtered[0].id);
    }
    return true;
  }
};

// 14. OWNER REPORTS
export const ReportRepository = {
  getAll: (): OwnerReport[] => getStoredItem<OwnerReport[]>(STORAGE_KEYS.REPORTS, INITIAL_REPORTS),
  saveAll: (items: OwnerReport[]): void => setStoredItem(STORAGE_KEYS.REPORTS, items),
  getById: (id: string): OwnerReport | undefined => ReportRepository.getAll().find(r => r.id === id),
  create: (item: OwnerReport): OwnerReport => {
    const list = ReportRepository.getAll();
    const updated = [item, ...list];
    ReportRepository.saveAll(updated);
    return item;
  },
  update: (id: string, updates: Partial<OwnerReport>): OwnerReport | null => {
    const list = ReportRepository.getAll();
    const index = list.findIndex(r => r.id === id);
    if (index === -1) return null;
    list[index] = {
      ...list[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    ReportRepository.saveAll(list);
    return list[index];
  },
  delete: (id: string): boolean => {
    const list = ReportRepository.getAll();
    const filtered = list.filter(r => r.id !== id);
    ReportRepository.saveAll(filtered);
    return true;
  }
};

