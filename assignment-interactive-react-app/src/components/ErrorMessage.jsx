import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function ErrorMessage({
  title = 'მონაცემების მიღება ვერ მოხერხდა.',
  description = 'შეამოწმეთ ინტერნეტთან კავშირი ან სცადეთ მოგვიანებით — სერვისი დროებით მიუწვდომელია.',
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-rose-300 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-950/20 p-6 text-center max-w-xl mx-auto"
    >
      <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 mb-3">
        <AlertTriangle className="w-5 h-5" />
      </div>
      <h3 className="text-base font-bold text-[#111827] dark:text-[#F8FAFC] mb-1">{title}</h3>
      <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mb-4">{description}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2563EB] dark:bg-[#3B82F6] hover:opacity-90 text-white text-sm font-medium transition-opacity"
        >
          <RefreshCw className="w-4 h-4" />
          ხელახლა ცდა
        </button>
      )}
    </div>
  );
}
