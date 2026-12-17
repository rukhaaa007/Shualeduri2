import { useState } from 'react';
import { SlidersHorizontal, RotateCcw } from 'lucide-react';
import SearchBar from './SearchBar';
import {
  translateDriveType,
  translateFuelType,
  translateTransmission,
  translateVehicleClass,
} from '../utils/translations';

export default function FilterPanel({
  searchQuery,
  onSearchChange,
  filters,
  onFilterChange,
  sortBy,
  onSortChange,
  filterOptions,
  onResetFilters,
}) {
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);

  const selectClass =
    'w-full px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] text-xs sm:text-sm text-[#111827] dark:text-[#F8FAFC] focus:border-[#2563EB] dark:focus:border-[#3B82F6]';

  return (
    <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-4 space-y-4">
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex-1">
          <SearchBar value={searchQuery} onChange={onSearchChange} />
        </div>

        <div className="flex items-center gap-2">
          <div className="flex-1 md:w-56">
            <label htmlFor="sort-select" className="sr-only">
              დახარისხება
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className={selectClass}
            >
              <option value="name_asc">დახარისხება: ანბანით (A–Z)</option>
              <option value="year_desc">გამოშვების წლით (ახალი → ძველი)</option>
              <option value="consumption_asc">საწვავის მოხმარება (ზრდადობით)</option>
              <option value="consumption_desc">საწვავის მოხმარება (კლებადობით)</option>
              <option value="displacement_desc">ძრავის მოცულობით (დიდი → მცირე)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setIsMobileExpanded((prev) => !prev)}
            className="md:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-slate-50 dark:bg-[#14171C] text-xs font-medium text-[#111827] dark:text-[#F8FAFC]"
          >
            <SlidersHorizontal className="w-4 h-4" />
            ფილტრები
          </button>
        </div>
      </div>

      <div
        className={`${
          isMobileExpanded ? 'grid' : 'hidden md:grid'
        } grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 pt-2 border-t border-[#E2E8F0] dark:border-[#2A303A]`}
      >
        <div>
          <label htmlFor="filter-fuel" className="block text-[11px] font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
            საწვავის ტიპი
          </label>
          <select
            id="filter-fuel"
            value={filters.fuelType}
            onChange={(e) => onFilterChange('fuelType', e.target.value)}
            className={selectClass}
          >
            <option value="">ყველა</option>
            {filterOptions.fuelTypes.map((ft) => (
              <option key={ft} value={ft}>
                {translateFuelType(ft)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-displ" className="block text-[11px] font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
            ძრავის მოცულობა
          </label>
          <select
            id="filter-displ"
            value={filters.displacement}
            onChange={(e) => onFilterChange('displacement', e.target.value)}
            className={selectClass}
          >
            <option value="">ყველა</option>
            {filterOptions.displacements.map((d) => (
              <option key={d} value={d}>
                {d} ლ
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-trany" className="block text-[11px] font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
            ტრანსმისია
          </label>
          <select
            id="filter-trany"
            value={filters.transmission}
            onChange={(e) => onFilterChange('transmission', e.target.value)}
            className={selectClass}
          >
            <option value="">ყველა</option>
            {filterOptions.transmissions.map((t) => (
              <option key={t} value={t}>
                {translateTransmission(t)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-drive" className="block text-[11px] font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
            წამყვანი თვლები
          </label>
          <select
            id="filter-drive"
            value={filters.drive}
            onChange={(e) => onFilterChange('drive', e.target.value)}
            className={selectClass}
          >
            <option value="">ყველა</option>
            {filterOptions.drives.map((d) => (
              <option key={d} value={d}>
                {translateDriveType(d)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-class" className="block text-[11px] font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
            ავტომობილის კლასი
          </label>
          <select
            id="filter-class"
            value={filters.vClass}
            onChange={(e) => onFilterChange('vClass', e.target.value)}
            className={selectClass}
          >
            <option value="">ყველა</option>
            {filterOptions.vClasses.map((vc) => (
              <option key={vc} value={vc}>
                {translateVehicleClass(vc)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-consumption" className="block text-[11px] font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
            მოხმარება (ლ/100კმ)
          </label>
          <div className="flex gap-1.5">
            <select
              id="filter-consumption"
              value={filters.consumptionRange}
              onChange={(e) => onFilterChange('consumptionRange', e.target.value)}
              className={selectClass}
            >
              <option value="">ყველა</option>
              <option value="eco">≤ 7 ლ/100კმ</option>
              <option value="mid">7 – 10 ლ/100კმ</option>
              <option value="high">&gt; 10 ლ/100კმ</option>
              <option value="ev">მხოლოდ ელექტრო</option>
            </select>

            <button
              type="button"
              onClick={onResetFilters}
              title="ფილტრების გასუფთავება"
              aria-label="ფილტრების გასუფთავება"
              className="shrink-0 px-2.5 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-slate-50 dark:bg-[#14171C] text-[#64748B] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F8FAFC] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
