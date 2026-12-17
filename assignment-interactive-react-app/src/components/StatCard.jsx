export default function StatCard({ label, value, hint, icon: Icon }) {
  return (
    <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">{label}</p>
          <p className="text-2xl font-bold text-[#111827] dark:text-[#F8FAFC]">{value}</p>
          {hint && <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-1">{hint}</p>}
        </div>
        {Icon && (
          <div className="p-2.5 rounded-lg bg-[#2563EB]/10 dark:bg-[#3B82F6]/15 text-[#2563EB] dark:text-[#3B82F6]">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}
