import { SearchX } from 'lucide-react';

export default function EmptyState({
  title = 'თქვენი მოთხოვნის შესაბამისი ავტომობილი ვერ მოიძებნა.',
  description = 'სცადეთ სხვა გამოშვების წელი, მარკა ან გაასუფთავეთ დამატებითი ფილტრები.',
  actionLabel = 'ფილტრების გასუფთავება',
  onAction,
}) {
  return (
    <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-8 text-center max-w-xl mx-auto">
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-100 dark:bg-[#14171C] text-[#64748B] dark:text-[#9CA3AF] mb-3">
        <SearchX className="w-6 h-6" />
      </div>
      <h3 className="text-base font-bold text-[#111827] dark:text-[#F8FAFC] mb-1">{title}</h3>
      <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mb-4">{description}</p>
      {onAction && (
        <button
          type="button"
          onClick={onAction}
          className="px-4 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-slate-50 dark:bg-[#14171C] hover:border-[#2563EB] dark:hover:border-[#3B82F6] text-sm font-medium text-[#111827] dark:text-[#F8FAFC] transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
