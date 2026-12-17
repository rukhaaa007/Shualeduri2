import { Search, X } from 'lucide-react';

export default function SearchBar({
  value,
  onChange,
  placeholder = 'ძიება მოდელის, ძრავის ან კლასის მიხედვით...',
  label = 'ტექსტური ძიება',
}) {
  return (
    <div className="relative">
      <label htmlFor="autox-search-input" className="sr-only">
        {label}
      </label>
      <Search className="w-4 h-4 text-[#64748B] dark:text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        id="autox-search-input"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-9 py-2.5 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] text-sm text-[#111827] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-[#9CA3AF] focus:border-[#2563EB] dark:focus:border-[#3B82F6] transition-colors"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="ძიების გასუფთავება"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-[#64748B] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F8FAFC]"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
