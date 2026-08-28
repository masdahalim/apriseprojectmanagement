import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Search,
  X,
  Building2,
  FolderKanban,
  CheckSquare,
  AlertOctagon,
  Users,
  Compass,
  ArrowRight,
  UserCheck,
  FileText,
  CalendarDays,
  LayoutDashboard
} from 'lucide-react';
import { formatDateShort } from '../../utils/formatters';

export const SearchPaletteModal: React.FC = () => {
  const {
    isSearchOpen,
    setIsSearchOpen,
    businesses,
    projects,
    tasks,
    issues,
    pics,
    visits,
    managerProfiles,
    reports,
    setSelectedProjectId,
    setSelectedTaskId,
    setSelectedBusinessId,
    setSelectedIssueId,
    setSelectedVisitId,
    setSelectedReportId,
    setCurrentMenu,
  } = useApp();

  const [query, setQuery] = useState('');

  // Keyboard shortcut listener Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setIsSearchOpen]);

  const searchResults = useMemo(() => {
    const clean = query.trim().toLowerCase();
    if (!clean) return { businesses: [], projects: [], tasks: [], issues: [], pics: [], visits: [], managers: [], reports: [] };

    return {
      businesses: businesses.filter(
        (b) => b.name.toLowerCase().includes(clean) || b.category.toLowerCase().includes(clean)
      ),
      projects: projects.filter(
        (p) =>
          p.name.toLowerCase().includes(clean) ||
          p.businessName.toLowerCase().includes(clean) ||
          p.category.toLowerCase().includes(clean) ||
          p.picName.toLowerCase().includes(clean)
      ),
      tasks: tasks.filter(
        (t) =>
          t.name.toLowerCase().includes(clean) ||
          t.businessName.toLowerCase().includes(clean) ||
          t.picName.toLowerCase().includes(clean)
      ),
      issues: issues.filter(
        (i) =>
          i.title.toLowerCase().includes(clean) ||
          i.businessName.toLowerCase().includes(clean) ||
          i.description.toLowerCase().includes(clean)
      ),
      pics: pics.filter(
        (p) =>
          (p.name && p.name.toLowerCase().includes(clean)) ||
          (p.role && p.role.toLowerCase().includes(clean)) ||
          (p.businessName && p.businessName.toLowerCase().includes(clean))
      ),
      visits: visits.filter(
        (v) =>
          (v.businessName && v.businessName.toLowerCase().includes(clean)) ||
          (v.purpose && v.purpose.toLowerCase().includes(clean)) ||
          (v.findings && v.findings.toLowerCase().includes(clean)) ||
          (v.positiveFindings && v.positiveFindings.toLowerCase().includes(clean)) ||
          (v.negativeFindings && v.negativeFindings.toLowerCase().includes(clean)) ||
          (v.visitorName && v.visitorName.toLowerCase().includes(clean))
      ),
      managers: (managerProfiles || []).filter(
        (m) =>
          m.name.toLowerCase().includes(clean) ||
          m.role.toLowerCase().includes(clean) ||
          m.department.toLowerCase().includes(clean) ||
          m.email.toLowerCase().includes(clean)
      ),
      reports: (reports || []).filter(
        (r) =>
          r.title.toLowerCase().includes(clean) ||
          r.authorName.toLowerCase().includes(clean) ||
          r.executiveSummary.toLowerCase().includes(clean)
      ),
    };
  }, [query, businesses, projects, tasks, issues, pics, visits, managerProfiles, reports]);

  const totalResults =
    searchResults.businesses.length +
    searchResults.projects.length +
    searchResults.tasks.length +
    searchResults.issues.length +
    searchResults.pics.length +
    searchResults.visits.length +
    searchResults.managers.length +
    searchResults.reports.length;

  if (!isSearchOpen) return null;

  return (
    <div
      id="search-palette-backdrop"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-start justify-center p-4 sm:pt-20 print:hidden animate-in fade-in duration-150"
      onClick={() => setIsSearchOpen(false)}
    >
      <div
        id="search-palette-dialog"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-150"
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 bg-slate-50/50">
          <Search className="w-5 h-5 text-emerald-600 shrink-0" />
          <input
            id="search-palette-input"
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik untuk mencari proyek, tugas, masalah, bisnis, PIC, kunjungan..."
            className="w-full bg-transparent text-slate-900 text-sm sm:text-base outline-hidden placeholder:text-slate-400"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-md"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setIsSearchOpen(false)}
            className="px-2 py-1 text-xs font-semibold text-slate-500 bg-slate-200/80 rounded-md hover:bg-slate-300 transition-colors"
          >
            ESC
          </button>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {!query ? (
            <div className="py-6 space-y-5">
              <div className="text-center text-slate-400">
                <Search className="w-8 h-8 mx-auto mb-2 text-slate-300 stroke-1" />
                <p className="text-sm font-bold text-slate-700">Pencarian Universal Operasional APRISE</p>
                <p className="text-xs text-slate-400 mt-0.5 max-w-xs mx-auto">
                  Ketik kata kunci nama bisnis, PIC, judul proyek, tugas, masalah, atau buka menu:
                </p>
              </div>

              {/* Quick Jump Menus */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1 mb-2">
                  Akses Cepat Menu
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <button
                    onClick={() => {
                      setCurrentMenu('calendar');
                      setIsSearchOpen(false);
                    }}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-800 hover:text-emerald-900 border border-slate-200/80 hover:border-emerald-300 transition-all text-left"
                  >
                    <CalendarDays className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="font-bold text-xs">Kalender Operasional</span>
                  </button>

                  <button
                    onClick={() => {
                      setCurrentMenu('command-center');
                      setIsSearchOpen(false);
                    }}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-800 hover:text-emerald-900 border border-slate-200/80 hover:border-emerald-300 transition-all text-left"
                  >
                    <LayoutDashboard className="w-4 h-4 text-blue-600 shrink-0" />
                    <span className="font-bold text-xs">Dashboard Utama</span>
                  </button>

                  <button
                    onClick={() => {
                      setCurrentMenu('tasks');
                      setIsSearchOpen(false);
                    }}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-800 hover:text-emerald-900 border border-slate-200/80 hover:border-emerald-300 transition-all text-left"
                  >
                    <CheckSquare className="w-4 h-4 text-purple-600 shrink-0" />
                    <span className="font-bold text-xs">Daftar Tugas</span>
                  </button>

                  <button
                    onClick={() => {
                      setCurrentMenu('visits');
                      setIsSearchOpen(false);
                    }}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-800 hover:text-emerald-900 border border-slate-200/80 hover:border-emerald-300 transition-all text-left"
                  >
                    <Compass className="w-4 h-4 text-teal-600 shrink-0" />
                    <span className="font-bold text-xs">Kunjungan Toko</span>
                  </button>

                  <button
                    onClick={() => {
                      setCurrentMenu('reports');
                      setIsSearchOpen(false);
                    }}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-800 hover:text-emerald-900 border border-slate-200/80 hover:border-emerald-300 transition-all text-left"
                  >
                    <FileText className="w-4 h-4 text-amber-600 shrink-0" />
                    <span className="font-bold text-xs">Laporan Owner</span>
                  </button>

                  <button
                    onClick={() => {
                      setCurrentMenu('businesses');
                      setIsSearchOpen(false);
                    }}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-800 hover:text-emerald-900 border border-slate-200/80 hover:border-emerald-300 transition-all text-left"
                  >
                    <Building2 className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span className="font-bold text-xs">8 Unit Bisnis</span>
                  </button>
                </div>
              </div>
            </div>
          ) : totalResults === 0 ? (
            <div className="py-12 text-center text-slate-500">
              <p className="text-sm font-medium">Tidak ada hasil ditemukan untuk "{query}".</p>
              <p className="text-xs text-slate-400 mt-1">Coba gunakan kata kunci nama bisnis atau kata umum.</p>
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              {/* Projects */}
              {searchResults.projects.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-2 px-1">
                    <FolderKanban className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Proyek ({searchResults.projects.length})</span>
                  </div>
                  <div className="space-y-1.5">
                    {searchResults.projects.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setSelectedProjectId(p.id);
                          setCurrentMenu('projects');
                          setIsSearchOpen(false);
                        }}
                        className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 text-left border border-slate-100 hover:border-emerald-200 transition-all group"
                      >
                        <div>
                          <p className="font-semibold text-slate-900 group-hover:text-emerald-900">{p.name}</p>
                          <p className="text-[11px] text-slate-500">{p.businessName} • PIC: {p.picName}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white border border-slate-200 text-slate-700">
                            {p.condition}
                          </span>
                          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Tasks */}
              {searchResults.tasks.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-2 px-1">
                    <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Tugas ({searchResults.tasks.length})</span>
                  </div>
                  <div className="space-y-1.5">
                    {searchResults.tasks.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => {
                          setSelectedTaskId(t.id);
                          setCurrentMenu('tasks');
                          setIsSearchOpen(false);
                        }}
                        className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 text-left border border-slate-100 hover:border-emerald-200 transition-all group"
                      >
                        <div>
                          <p className="font-semibold text-slate-900 group-hover:text-emerald-900">{t.name}</p>
                          <p className="text-[11px] text-slate-500">{t.businessName} • Batas: {formatDateShort(t.dueDate)} • PIC: {t.picName}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white border border-slate-200 text-slate-700">
                            {t.status}
                          </span>
                          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Issues */}
              {searchResults.issues.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-2 px-1">
                    <AlertOctagon className="w-3.5 h-3.5 text-amber-600" />
                    <span>Masalah & Temuan ({searchResults.issues.length})</span>
                  </div>
                  <div className="space-y-1.5">
                    {searchResults.issues.map((i) => (
                      <button
                        key={i.id}
                        onClick={() => {
                          setSelectedIssueId(i.id);
                          setCurrentMenu('issues');
                          setIsSearchOpen(false);
                        }}
                        className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-amber-50 text-left border border-slate-100 hover:border-amber-200 transition-all group"
                      >
                        <div>
                          <p className="font-semibold text-slate-900 group-hover:text-amber-950">{i.title}</p>
                          <p className="text-[11px] text-slate-500">{i.businessName} • Prioritas: {i.priority}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white border border-slate-200 text-slate-700">
                          {i.status}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Businesses */}
              {searchResults.businesses.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-2 px-1">
                    <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Bisnis ({searchResults.businesses.length})</span>
                  </div>
                  <div className="space-y-1.5">
                    {searchResults.businesses.map((b) => (
                      <button
                        key={b.id}
                        onClick={() => {
                          setSelectedBusinessId(b.id);
                          setCurrentMenu('businesses');
                          setIsSearchOpen(false);
                        }}
                        className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 text-left border border-slate-100 hover:border-emerald-200 transition-all group"
                      >
                        <div>
                          <p className="font-semibold text-slate-900 group-hover:text-emerald-900">{b.name}</p>
                          <p className="text-[11px] text-slate-500">{b.category} • Manager: {b.managerName || '-'}</p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Managers */}
              {searchResults.managers.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-2 px-1">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Akun Manajer ({searchResults.managers.length})</span>
                  </div>
                  <div className="space-y-1.5">
                    {searchResults.managers.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => {
                          setCurrentMenu('managers');
                          setIsSearchOpen(false);
                        }}
                        className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 text-left border border-slate-100 hover:border-emerald-200 transition-all group"
                      >
                        <div>
                          <p className="font-semibold text-slate-900 group-hover:text-emerald-900">{m.name}</p>
                          <p className="text-[11px] text-slate-500">{m.role} • {m.department} • {m.email}</p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Reports */}
              {searchResults.reports.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-2 px-1">
                    <FileText className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Laporan Owner ({searchResults.reports.length})</span>
                  </div>
                  <div className="space-y-1.5">
                    {searchResults.reports.map((rep) => (
                      <button
                        key={rep.id}
                        onClick={() => {
                          setSelectedReportId(rep.id);
                          setCurrentMenu('reports');
                          setIsSearchOpen(false);
                        }}
                        className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 text-left border border-slate-100 hover:border-emerald-200 transition-all group"
                      >
                        <div>
                          <p className="font-semibold text-slate-900 group-hover:text-emerald-900">{rep.title}</p>
                          <p className="text-[11px] text-slate-500 line-clamp-1">
                            {rep.authorName} • Status: {rep.status || 'Final'}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Visits */}
              {searchResults.visits.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-2 px-1">
                    <Compass className="w-3.5 h-3.5 text-teal-600" />
                    <span>Kunjungan Toko ({searchResults.visits.length})</span>
                  </div>
                  <div className="space-y-1.5">
                    {searchResults.visits.map((v) => (
                      <button
                        key={v.id}
                        onClick={() => {
                          setSelectedVisitId(v.id);
                          setCurrentMenu('visits');
                          setIsSearchOpen(false);
                        }}
                        className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-teal-50 text-left border border-slate-100 hover:border-teal-200 transition-all group"
                      >
                        <div>
                          <p className="font-semibold text-slate-900 group-hover:text-teal-900">{v.purpose}</p>
                          <p className="text-[11px] text-slate-500">{v.businessName} • {formatDateShort(v.date)} • Oleh: {v.visitorName || 'Manajer'}</p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* PICs */}
              {searchResults.pics.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-2 px-1">
                    <Users className="w-3.5 h-3.5 text-emerald-600" />
                    <span>PIC Penanggung Jawab ({searchResults.pics.length})</span>
                  </div>
                  <div className="space-y-1.5">
                    {searchResults.pics.map((pic) => (
                      <div
                        key={pic.id}
                        className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between"
                      >
                        <div>
                          <p className="font-semibold text-slate-900">{pic.name}</p>
                          <p className="text-[11px] text-slate-500">{pic.role} — {pic.businessName}</p>
                        </div>
                        <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          {pic.phone}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
