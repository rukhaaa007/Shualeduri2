import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= totalPages; i += 1) {
    pages.push(i);
  }

  return (
    <nav
      className="flex items-center justify-center gap-1.5 pt-4 flex-wrap"
      aria-label="გვერდების ნავიგაცია"
    >
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="წინა გვერდი"
        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] text-xs font-medium text-[#111827] dark:text-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed hover:border-[#2563EB] dark:hover:border-[#3B82F6] transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        წინა
      </button>

      {pages.map((page) => (
        <button
          key={page}
          type="button"
          onClick={() => onPageChange(page)}
          aria-current={page === currentPage ? 'page' : undefined}
          className={`min-w-[36px] h-9 px-2.5 rounded-lg text-xs font-semibold transition-colors ${
            page === currentPage
              ? 'bg-[#2563EB] dark:bg-[#3B82F6] text-white'
              : 'border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] text-[#111827] dark:text-[#F8FAFC] hover:border-[#2563EB] dark:hover:border-[#3B82F6]'
          }`}
        >
          {page}
        </button>
      ))}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label="შემდეგი გვერდი"
        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] text-xs font-medium text-[#111827] dark:text-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed hover:border-[#2563EB] dark:hover:border-[#3B82F6] transition-colors"
      >
        შემდეგი
        <ChevronRight className="w-4 h-4" />
      </button>
    </nav>
  );
}
