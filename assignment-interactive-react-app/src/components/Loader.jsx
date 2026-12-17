import { Loader2 } from 'lucide-react';

export function SkeletonCard() {
  return (
    <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] overflow-hidden animate-pulse">
      <div className="h-44 bg-slate-200 dark:bg-[#14171C]" />
      <div className="p-4 space-y-3">
        <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-[#2A303A]" />
        <div className="h-3 w-1/3 rounded bg-slate-200 dark:bg-[#2A303A]" />
        <div className="grid grid-cols-2 gap-2 pt-2">
          <div className="h-8 rounded bg-slate-100 dark:bg-[#14171C]" />
          <div className="h-8 rounded bg-slate-100 dark:bg-[#14171C]" />
        </div>
      </div>
    </div>
  );
}

export default function Loader({ message = 'მონაცემები იტვირთება...', showSkeletons = false, count = 6 }) {
  return (
    <div className="space-y-6" role="status" aria-live="polite">
      <div className="flex items-center justify-center gap-3 py-4 text-sm font-medium text-[#2563EB] dark:text-[#3B82F6]">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>{message}</span>
      </div>

      {showSkeletons && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: count }).map((_, idx) => (
            <SkeletonCard key={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
