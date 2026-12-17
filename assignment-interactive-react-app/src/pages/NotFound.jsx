import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="py-16 text-center space-y-4">
      <p className="text-5xl font-extrabold text-[#2563EB] dark:text-[#3B82F6]">404</p>
      <h1 className="text-2xl font-bold text-[#111827] dark:text-[#F8FAFC]">
        გვერდი ვერ მოიძებნა
      </h1>
      <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] max-w-md mx-auto">
        მოთხოვნილი მისამართი არ არსებობს ან გადატანილია. დაბრუნდით მთავარ გვერდზე.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] dark:bg-[#3B82F6] text-white text-sm font-semibold hover:opacity-90"
      >
        <Home className="w-4 h-4" />
        მთავარ გვერდზე დაბრუნება
      </Link>
    </div>
  );
}
