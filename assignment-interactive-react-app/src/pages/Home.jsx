import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  GitCompareArrows,
  ScanLine,
  Calculator,
  ShieldCheck,
  ArrowRight,
  Zap,
  BarChart3,
} from 'lucide-react';
import Hero from '../components/Hero';
import VehicleGrid from '../components/VehicleGrid';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import { fetchModels, fetchOptions, fetchVehicleById } from '../services/fuelEconomyApi';

const POPULAR_MAKES = [
  { name: 'BMW', origin: 'გერმანია' },
  { name: 'Mercedes-Benz', origin: 'გერმანია' },
  { name: 'Toyota', origin: 'იაპონია' },
  { name: 'Hyundai', origin: 'სამხრეთ კორეა' },
  { name: 'Audi', origin: 'გერმანია' },
  { name: 'Porsche', origin: 'გერმანია' },
  { name: 'Tesla', origin: 'აშშ' },
  { name: 'Ford', origin: 'აშშ' },
  { name: 'Volkswagen', origin: 'გერმანია' },
  { name: 'Honda', origin: 'იაპონია' },
  { name: 'Kia', origin: 'სამხრეთ კორეა' },
  { name: 'Nissan', origin: 'იაპონია' },
];

const FEATURED_QUERIES = [
  { year: '2024', make: 'Toyota', keyword: 'Camry' },
  { year: '2024', make: 'Hyundai', keyword: 'Tucson' },
  { year: '2024', make: 'BMW', keyword: '330i' },
  { year: '2024', make: 'Tesla', keyword: 'Model 3' },
  { year: '2024', make: 'Honda', keyword: 'CR-V' },
  { year: '2024', make: 'Porsche', keyword: '911' },
];

const QUICK_FEATURES = [
  {
    to: '/compare',
    title: 'ავტომობილების შედარება',
    desc: 'შეადარე 2 ან 3 ავტომობილი გვერდიგვერდ: ძრავა, მოხმარება, CO₂ და უსაფრთხოება.',
    icon: GitCompareArrows,
  },
  {
    to: '/vin-decoder',
    title: 'VIN კოდის შემოწმება',
    desc: 'გაშიფრე 17-ნიშნა VIN კოდი NHTSA vPIC-ის ოფიციალური მონაცემებით.',
    icon: ScanLine,
  },
  {
    to: '/calculator',
    title: 'საწვავის ხარჯების გამოთვლა',
    desc: 'გამოთვალე დღიური, თვიური და წლიური ხარჯები ლარში შენი ფასებით.',
    icon: Calculator,
  },
  {
    to: '/safety',
    title: 'უსაფრთხოების ინფორმაცია',
    desc: 'შეამოწმე NHTSA-ს შეჯახების რეიტინგები და მწარმოებლის ოფიციალური გაწვევები.',
    icon: ShieldCheck,
  },
];

export default function Home({
  favoriteIds,
  comparedIds,
  onToggleFavorite,
  onCompare,
  onOpenDetails,
  onVehiclesLoaded,
}) {
  const [featuredVehicles, setFeaturedVehicles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const loadFeatured = async () => {
      try {
        setIsLoading(true);
        setError('');

        const results = await Promise.allSettled(
          FEATURED_QUERIES.map(async (q) => {
            const models = await fetchModels({
              year: q.year,
              make: q.make,
              signal: controller.signal,
            });
            const matchedModel =
              models.find((m) => m.toLowerCase().includes(q.keyword.toLowerCase())) || models[0];
            if (!matchedModel) return null;

            const opts = await fetchOptions({
              year: q.year,
              make: q.make,
              model: matchedModel,
              signal: controller.signal,
            });
            const firstOpt = opts[0];
            if (!firstOpt?.value) return null;

            return fetchVehicleById(firstOpt.value, { signal: controller.signal });
          })
        );

        if (controller.signal.aborted) return;

        const loaded = results
          .filter((r) => r.status === 'fulfilled' && r.value !== null)
          .map((r) => r.value);

        if (loaded.length === 0) {
          throw new Error('მონაცემების მიღება ვერ მოხერხდა.');
        }

        setFeaturedVehicles(loaded);
        if (onVehiclesLoaded) onVehiclesLoaded(loaded);
      } catch (err) {
        if (!controller.signal.aborted && err.name !== 'AbortError') {
          setError('გამორჩეული მოდელების ჩატვირთვა ვერ მოხერხდა.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadFeatured();
    return () => controller.abort();
  }, [retryToken, onVehiclesLoaded]);

  return (
    <div className="space-y-14">
      <Hero />

      {/* სწრაფი ფუნქციები */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
              სწრაფი ფუნქციები
            </h2>
            <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
              ინტერაქტიული ინსტრუმენტები ავტომობილების ანალიზისა და შედარებისთვის
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <Link
              to="/ev"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] text-xs font-semibold text-[#111827] dark:text-[#F8FAFC] hover:border-[#2563EB] dark:hover:border-[#3B82F6]"
            >
              <Zap className="w-3.5 h-3.5 text-[#3B82F6]" />
              ელექტრომობილები
            </Link>
            <Link
              to="/statistics"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] text-xs font-semibold text-[#111827] dark:text-[#F8FAFC] hover:border-[#2563EB] dark:hover:border-[#3B82F6]"
            >
              <BarChart3 className="w-3.5 h-3.5 text-[#3B82F6]" />
              სტატისტიკა
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {QUICK_FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="group rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-5 hover:border-[#2563EB] dark:hover:border-[#3B82F6] transition-colors flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#2563EB]/10 dark:bg-[#3B82F6]/15 text-[#2563EB] dark:text-[#3B82F6] mb-3">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC] mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6] group-hover:translate-x-0.5 transition-transform">
                  გახსნა <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* პოპულარული მარკები */}
      <section className="space-y-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
            მარკების მიხედვით ძიება
          </h2>
          <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
            აირჩიეთ მწარმოებელი კატალოგში ავტომატური ფილტრაციისთვის
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {POPULAR_MAKES.map((brand) => (
            <Link
              key={brand.name}
              to={`/catalog?year=2024&make=${encodeURIComponent(brand.name)}`}
              className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-4 hover:border-[#2563EB] dark:hover:border-[#3B82F6] transition-colors flex flex-col justify-between gap-2"
            >
              <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-[#14171C] text-[#111827] dark:text-[#F8FAFC] font-extrabold text-xs flex items-center justify-center">
                {brand.name.slice(0, 2).toUpperCase()}
              </span>
              <div>
                <p className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC]">
                  {brand.name}
                </p>
                <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">
                  {brand.origin}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* გამორჩეული მოდელები */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
              გამორჩეული მოდელები
            </h2>
            <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
              რეალურ დროში FuelEconomy.gov API-დან მოძიებული 2024 წლის მოდელები
            </p>
          </div>
          <Link
            to="/catalog"
            className="text-xs sm:text-sm font-semibold text-[#2563EB] dark:text-[#3B82F6] hover:underline shrink-0"
          >
            სრული კატალოგი →
          </Link>
        </div>

        {isLoading ? (
          <Loader message="გამორჩეული მოდელები იტვირთება..." showSkeletons count={6} />
        ) : error ? (
          <ErrorMessage
            title={error}
            onRetry={() => setRetryToken((prev) => prev + 1)}
          />
        ) : (
          <VehicleGrid
            vehicles={featuredVehicles}
            favoriteIds={favoriteIds}
            comparedIds={comparedIds}
            onToggleFavorite={onToggleFavorite}
            onCompare={onCompare}
            onOpenDetails={onOpenDetails}
          />
        )}
      </section>
    </div>
  );
}
