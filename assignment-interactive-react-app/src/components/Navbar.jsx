import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Heart, GitCompareArrows, Menu, X } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

const NAV_ITEMS = [
  { to: '/', label: 'მთავარი' },
  { to: '/catalog', label: 'კატალოგი' },
  { to: '/compare', label: 'შედარება' },
  { to: '/vin-decoder', label: 'VIN დეკოდერი' },
  { to: '/calculator', label: 'კალკულატორი' },
  { to: '/safety', label: 'უსაფრთხოება' },
  { to: '/ev', label: 'ელექტრო' },
  { to: '/statistics', label: 'სტატისტიკა' },
];

export default function Navbar({ theme, onToggleTheme, favoritesCount, comparedCount }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  // მარშრუტის შეცვლისას მობილური მენიუ ავტომატურად იხურება
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-[#2563EB]/10 dark:bg-[#3B82F6]/15 text-[#2563EB] dark:text-[#3B82F6]'
        : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F8FAFC] hover:bg-slate-100 dark:hover:bg-[#1B1F26]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] dark:border-[#2A303A] bg-[#F5F7FA]/95 dark:bg-[#0B0D10]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* AUTOX მინიმალისტური ლოგო */}
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 group"
            aria-label="AUTOX მთავარი გვერდი"
          >
            <span className="flex items-center justify-center w-9 h-9 rounded-lg bg-[#2563EB] dark:bg-[#3B82F6] text-white font-extrabold text-base tracking-tight">
              A
            </span>
            <div className="flex flex-col leading-none">
              <span className="font-extrabold text-lg tracking-wider text-[#111827] dark:text-[#F8FAFC]">
                AUTO<span className="text-[#2563EB] dark:text-[#3B82F6]">X</span>
              </span>
              <span className="text-[10px] text-[#64748B] dark:text-[#9CA3AF] hidden sm:block">
                საავტომობილო პლატფორმა
              </span>
            </div>
          </Link>

          {/* დესკტოპ ნავიგაცია */}
          <nav className="hidden lg:flex items-center gap-1 overflow-x-auto" aria-label="მთავარი ნავიგაცია">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* მარჯვენა მოქმედებების პანელი */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/compare"
              aria-label={`შედარება (${comparedCount} ავტომობილი)`}
              title="შედარება"
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] text-[#111827] dark:text-[#F8FAFC] hover:border-[#2563EB] dark:hover:border-[#3B82F6] transition-colors"
            >
              <GitCompareArrows className="w-4 h-4" />
              {comparedCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#2563EB] dark:bg-[#3B82F6] text-white text-[10px] font-bold flex items-center justify-center">
                  {comparedCount}
                </span>
              )}
            </Link>

            <Link
              to="/favorites"
              aria-label={`რჩეულები (${favoritesCount} ავტომობილი)`}
              title="რჩეული ავტომობილები"
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] text-[#111827] dark:text-[#F8FAFC] hover:border-[#2563EB] dark:hover:border-[#3B82F6] transition-colors"
            >
              <Heart className="w-4 h-4" />
              {favoritesCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {favoritesCount}
                </span>
              )}
            </Link>

            <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />

            <button
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-expanded={isMenuOpen}
              aria-label={isMenuOpen ? 'მენიუს დახურვა' : 'მენიუს გახსნა'}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] text-[#111827] dark:text-[#F8FAFC]"
            >
              {isMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* მობილური Hamburger მენიუ */}
        {isMenuOpen && (
          <nav
            className="lg:hidden py-3 border-t border-[#E2E8F0] dark:border-[#2A303A] grid grid-cols-2 sm:grid-cols-3 gap-1.5"
            aria-label="მობილური ნავიგაცია"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
            <NavLink to="/favorites" className={linkClass}>
              რჩეულები ({favoritesCount})
            </NavLink>
            <NavLink to="/about" className={linkClass}>
              პროექტის შესახებ
            </NavLink>
          </nav>
        )}
      </div>
    </header>
  );
}
