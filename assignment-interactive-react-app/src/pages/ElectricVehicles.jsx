import { useState, useEffect } from 'react';
import { Zap, BatteryCharging, Gauge, Leaf } from 'lucide-react';
import VehicleImage from '../components/VehicleImage';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import { fetchModels, fetchOptions, fetchVehicleById } from '../services/fuelEconomyApi';
import { formatDecimal, formatInteger, formatLari } from '../utils/formatters';
import { MISSING_VALUE_TEXT, translateFuelType } from '../utils/translations';

const EV_QUERIES = [
  { year: '2024', make: 'Tesla', modelKeyword: 'Model 3 Long Range AWD' },
  { year: '2024', make: 'Tesla', modelKeyword: 'Model Y Long Range AWD' },
  { year: '2024', make: 'Hyundai', modelKeyword: 'Ioniq 5' },
  { year: '2024', make: 'Hyundai', modelKeyword: 'Ioniq 6' },
  { year: '2024', make: 'Kia', modelKeyword: 'EV6' },
  { year: '2024', make: 'Porsche', modelKeyword: 'Taycan' },
  { year: '2024', make: 'BMW', modelKeyword: 'i4' },
  { year: '2024', make: 'Toyota', modelKeyword: 'RAV4 Prime' },
  { year: '2024', make: 'Ford', modelKeyword: 'Mustang Mach-E' },
  { year: '2024', make: 'Volkswagen', modelKeyword: 'ID.4' },
];

export default function ElectricVehicles({
  onOpenDetails,
  onCompare,
  comparedIds,
  onVehiclesLoaded,
}) {
  const [evList, setEvList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryToken, setRetryToken] = useState(0);

  const [typeFilter, setTypeFilter] = useState('all'); // all | ev | phev
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('range_desc');
  const [kwhTariff, setKwhTariff] = useState(0.35);

  useEffect(() => {
    const controller = new AbortController();

    const loadEvModels = async () => {
      try {
        setIsLoading(true);
        setError('');

        const results = await Promise.allSettled(
          EV_QUERIES.map(async (q) => {
            const models = await fetchModels({
              year: q.year,
              make: q.make,
              signal: controller.signal,
            });
            const foundModel =
              models.find((m) => m.toLowerCase().includes(q.modelKeyword.toLowerCase())) ||
              models.find((m) => m.toLowerCase().includes('ev'));
            if (!foundModel) return null;

            const opts = await fetchOptions({
              year: q.year,
              make: q.make,
              model: foundModel,
              signal: controller.signal,
            });
            if (!opts[0]?.value) return null;

            return fetchVehicleById(opts[0].value, { signal: controller.signal });
          })
        );

        if (controller.signal.aborted) return;

        const loaded = results
          .filter((r) => r.status === 'fulfilled' && r.value !== null && (r.value.isEv || r.value.isPhev))
          .map((r) => r.value);

        if (loaded.length === 0) {
          throw new Error('ელექტრომობილების ჩატვირთვა ვერ მოხერხდა.');
        }

        setEvList(loaded);
        if (onVehiclesLoaded) onVehiclesLoaded(loaded);
      } catch (err) {
        if (!controller.signal.aborted && err.name !== 'AbortError') {
          setError('ელექტრომობილების მონაცემების მიღება ვერ მოხერხდა.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadEvModels();
    return () => controller.abort();
  }, [retryToken, onVehiclesLoaded]);

  const filtered = evList
    .filter((v) => {
      if (typeFilter === 'ev' && !v.isEv) return false;
      if (typeFilter === 'phev' && !v.isPhev) return false;
      if (searchQuery.trim()) {
        const text = `${v.make} ${v.model} ${v.year}`.toLowerCase();
        if (!text.includes(searchQuery.trim().toLowerCase())) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'range_desc') return (b.rangeKm ?? -1) - (a.rangeKm ?? -1);
      if (sortBy === 'eff_asc') return (a.combKwh100 ?? 999) - (b.combKwh100 ?? 999);
      return `${a.make} ${a.model}`.localeCompare(`${b.make} ${b.model}`);
    });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
          ელექტრომობილები და დამუხტვადი ჰიბრიდები
        </h1>
        <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
          FuelEconomy.gov (EPA)-ს რეალური სვლის მარაგის, ენერგომოხმარებისა და დატენვის დროის მონაცემები
        </p>
      </div>

      {/* ფილტრები და ტარიფის მითითება */}
      <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div>
          <label htmlFor="ev-search" className="block text-[11px] font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
            მარკა ან მოდელი
          </label>
          <input
            id="ev-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="მაგ: Tesla, Ioniq..."
            className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] text-xs sm:text-sm text-[#111827] dark:text-[#F8FAFC]"
          />
        </div>

        <div>
          <label htmlFor="ev-type" className="block text-[11px] font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
            ტიპი
          </label>
          <select
            id="ev-type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] text-xs sm:text-sm text-[#111827] dark:text-[#F8FAFC]"
          >
            <option value="all">ყველა (EV + PHEV)</option>
            <option value="ev">მხოლოდ ელექტრო (EV)</option>
            <option value="phev">დამუხტვადი ჰიბრიდი (PHEV)</option>
          </select>
        </div>

        <div>
          <label htmlFor="ev-sort" className="block text-[11px] font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
            დახარისხება
          </label>
          <select
            id="ev-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] text-xs sm:text-sm text-[#111827] dark:text-[#F8FAFC]"
          >
            <option value="range_desc">სვლის მარაგით (დიდი → მცირე)</option>
            <option value="eff_asc">ეკონომიურობით (კვტ·სთ/100კმ)</option>
            <option value="name_asc">ანბანით</option>
          </select>
        </div>

        <div>
          <label htmlFor="ev-tariff" className="block text-[11px] font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
            1 კვტ·სთ ტარიფი (₾)
          </label>
          <input
            id="ev-tariff"
            type="number"
            min="0"
            max="20"
            step="0.01"
            value={kwhTariff}
            onChange={(e) => setKwhTariff(Math.max(0, Number(e.target.value) || 0))}
            className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] text-xs sm:text-sm text-[#111827] dark:text-[#F8FAFC]"
          />
        </div>
      </div>

      {isLoading ? (
        <Loader message="ელექტრომობილების მონაცემები იტვირთება..." showSkeletons count={6} />
      ) : error ? (
        <ErrorMessage title={error} onRetry={() => setRetryToken((c) => c + 1)} />
      ) : filtered.length === 0 ? (
        <EmptyState
          onAction={() => {
            setTypeFilter('all');
            setSearchQuery('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((ev) => {
            const costPer100 =
              ev.combKwh100 !== null ? ev.combKwh100 * kwhTariff : null;
            const isCompared = comparedIds.has(ev.id);

            return (
              <article
                key={ev.id}
                className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] overflow-hidden flex flex-col"
              >
                <div className="relative">
                  <VehicleImage make={ev.make} model={ev.model} year={ev.year} />
                  <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-md bg-[#2563EB] text-white text-[11px] font-semibold">
                    {translateFuelType(ev.fuelType, ev.atvType)}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
                      {ev.make} • {ev.year}
                    </p>
                    <h3 className="text-base font-bold text-[#111827] dark:text-[#F8FAFC] mb-3">
                      {ev.model}
                    </h3>

                    <div className="space-y-2 text-xs text-[#64748B] dark:text-[#9CA3AF]">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5">
                          <Gauge className="w-3.5 h-3.5 text-[#3B82F6]" />
                          EPA სვლის მარაგი:
                        </span>
                        <span className="font-bold text-[#111827] dark:text-[#F8FAFC]">
                          {ev.rangeKm ? `${formatInteger(ev.rangeKm)} კმ` : MISSING_VALUE_TEXT}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5 text-amber-500" />
                          ენერგომოხმარება:
                        </span>
                        <span className="font-semibold text-[#111827] dark:text-[#F8FAFC]">
                          {ev.combKwh100 !== null
                            ? `${formatDecimal(ev.combKwh100)} კვტ·სთ/100კმ`
                            : MISSING_VALUE_TEXT}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5">
                          <BatteryCharging className="w-3.5 h-3.5 text-emerald-500" />
                          დატენვა (240V):
                        </span>
                        <span className="font-semibold text-[#111827] dark:text-[#F8FAFC]">
                          {ev.charge240Hours
                            ? `${formatDecimal(ev.charge240Hours)} სთ`
                            : MISSING_VALUE_TEXT}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5">
                          <Leaf className="w-3.5 h-3.5 text-emerald-500" />
                          CO₂ გამონაბოლქვი:
                        </span>
                        <span className="font-semibold text-[#111827] dark:text-[#F8FAFC]">
                          {ev.co2GPerKm !== null
                            ? `${formatInteger(ev.co2GPerKm)} გ/კმ`
                            : MISSING_VALUE_TEXT}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] dark:border-[#2A303A]">
                        <span>100 კმ-ის სავარაუდო ფასი:</span>
                        <span className="font-bold text-[#2563EB] dark:text-[#3B82F6]">
                          {costPer100 !== null ? formatLari(costPer100) : MISSING_VALUE_TEXT}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onCompare(ev)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold border ${
                        isCompared
                          ? 'border-[#2563EB] text-[#2563EB] bg-[#2563EB]/10'
                          : 'border-[#E2E8F0] dark:border-[#2A303A] text-[#111827] dark:text-[#F8FAFC]'
                      }`}
                    >
                      {isCompared ? 'შედარებაშია' : 'შედარება'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDetails(ev)}
                      className="px-3 py-2 rounded-lg bg-[#2563EB] dark:bg-[#3B82F6] text-white text-xs font-semibold hover:opacity-90"
                    >
                      დეტალები
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
