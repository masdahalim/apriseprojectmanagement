import React from 'react';
import { useApp } from '../../context/AppContext';
import { Building2, Calendar, Filter } from 'lucide-react';

export const FilterBar: React.FC = () => {
  const { filters, setFilters, businesses } = useApp();

  return (
    <div
      id="global-filter-bar"
      className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6 print:hidden"
    >
      <div className="flex items-center gap-2 text-slate-800 font-semibold text-xs sm:text-sm">
        <Filter className="w-4 h-4 text-emerald-600" />
        <span>Filter Operasional:</span>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        {/* Business Selector */}
        <div className="flex items-center gap-1.5 bg-slate-100/90 px-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-700">
          <Building2 className="w-3.5 h-3.5 text-slate-500" />
          <select
            id="filter-select-business"
            value={filters.businessId}
            onChange={(e) => setFilters((prev) => ({ ...prev, businessId: e.target.value }))}
            className="bg-transparent font-medium text-slate-900 outline-hidden cursor-pointer"
          >
            <option value="ALL">Semua Bisnis (8 Unit)</option>
            {businesses.map((biz) => (
              <option key={biz.id} value={biz.id}>
                {biz.name} ({biz.category})
              </option>
            ))}
          </select>
        </div>

        {/* Date Range Selector Buttons */}
        <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs">
          <button
            id="filter-period-today"
            type="button"
            onClick={() => setFilters((prev) => ({ ...prev, dateRange: 'today' }))}
            className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
              filters.dateRange === 'today'
                ? 'bg-white text-emerald-700 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Hari Ini
          </button>
          <button
            id="filter-period-week"
            type="button"
            onClick={() => setFilters((prev) => ({ ...prev, dateRange: 'this_week' }))}
            className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
              filters.dateRange === 'this_week'
                ? 'bg-white text-emerald-700 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Minggu Ini
          </button>
          <button
            id="filter-period-month"
            type="button"
            onClick={() => setFilters((prev) => ({ ...prev, dateRange: 'this_month' }))}
            className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
              filters.dateRange === 'this_month'
                ? 'bg-white text-emerald-700 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bulan Ini
          </button>
          <button
            id="filter-period-custom"
            type="button"
            onClick={() => setFilters((prev) => ({ ...prev, dateRange: 'custom' }))}
            className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
              filters.dateRange === 'custom'
                ? 'bg-white text-emerald-700 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Kustom
          </button>
        </div>

        {/* Custom Date Pickers if selected */}
        {filters.dateRange === 'custom' && (
          <div className="flex items-center gap-1.5 text-xs bg-slate-50 px-2 py-1 rounded-xl border border-slate-200">
            <input
              type="date"
              value={filters.customStartDate || ''}
              onChange={(e) => setFilters((prev) => ({ ...prev, customStartDate: e.target.value }))}
              className="bg-white px-2 py-1 rounded border border-slate-300 text-xs"
            />
            <span className="text-slate-400">-</span>
            <input
              type="date"
              value={filters.customEndDate || ''}
              onChange={(e) => setFilters((prev) => ({ ...prev, customEndDate: e.target.value }))}
              className="bg-white px-2 py-1 rounded border border-slate-300 text-xs"
            />
          </div>
        )}
      </div>
    </div>
  );
};
