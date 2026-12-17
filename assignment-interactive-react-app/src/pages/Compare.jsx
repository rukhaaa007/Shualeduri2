import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, GitCompareArrows } from 'lucide-react';
import CompareTable from '../components/CompareTable';
import EmptyState from '../components/EmptyState';
import {
  fetchMakes,
  fetchModels,
  fetchOptions,
  fetchVehicleById,
} from '../services/fuelEconomyApi';
import { fetchSafetyRatings } from '../services/safetyApi';

export default function Compare({
  comparedVehicles,
  onAddVehicle,
  onRemoveVehicle,
  onClearComparison,
  isDark,
}) {
  const [safetyMap, setSafetyMap] = useState({});

  // ახალი ავტომობილის სწრაფი დამატების State
  const [year, setYear] = useState('2024');
  const [makes, setMakes] = useState([]);
  const [make, setMake] = useState('');
  const [models, setModels] = useState([]);
  const [model, setModel] = useState('');
  const [options, setOptions] = useState([]);
  const [optionId, setOptionId] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchMakes({ year, signal: controller.signal })
      .then((list) => setMakes(list))
      .catch(() => {});
    return () => controller.abort();
  }, [year]);

  useEffect(() => {
    if (!make) {
      setModels([]);
      return;
    }
    const controller = new AbortController();
    fetchModels({ year, make, signal: controller.signal })
      .then((list) => setModels(list))
      .catch(() => {});
    return () => controller.abort();
  }, [year, make]);

  useEffect(() => {
    if (!make || !model) {
      setOptions([]);
      return;
    }
    const controller = new AbortController();
    fetchOptions({ year, make, model, signal: controller.signal })
      .then((list) => {
        setOptions(list);
        setOptionId(list[0]?.value || '');
      })
      .catch(() => {});
    return () => controller.abort();
  }, [year, make, model]);

  // შედარებული ავტომობილებისთვის NHTSA უსაფრთხოების რეიტინგის წამოღება
  useEffect(() => {
    if (comparedVehicles.length === 0) return;
    const controller = new AbortController();

    const loadSafety = async () => {
      const entries = await Promise.all(
        comparedVehicles.map(async (v) => {
          try {
            const ratings = await fetchSafetyRatings({
              make: v.make,
              model: v.model,
              modelYear: v.year,
              signal: controller.signal,
            });
            return [v.id, ratings[0]?.overallRating || null];
          } catch {
            return [v.id, null];
          }
        })
      );
      setSafetyMap(Object.fromEntries(entries));
    };

    loadSafety();
    return () => controller.abort();
  }, [comparedVehicles]);

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!optionId || comparedVehicles.length >= 3) return;
    try {
      setIsAdding(true);
      const vehicle = await fetchVehicleById(optionId);
      if (vehicle) {
        onAddVehicle(vehicle);
        setMake('');
        setModel('');
        setOptionId('');
      }
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
            ავტომობილების შედარება
          </h1>
          <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
            შეადარეთ 2 ან 3 ავტომობილის ტექნიკური მახასიათებლები და მოხმარება ({comparedVehicles.length}/3)
          </p>
        </div>

        {comparedVehicles.length > 0 && (
          <button
            type="button"
            onClick={onClearComparison}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-rose-300 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/20"
          >
            <Trash2 className="w-4 h-4" />
            შედარების გასუფთავება
          </button>
        )}
      </div>

      {/* ახალი ავტომობილის დამატება პირდაპირ შედარების გვერდზე */}
      {comparedVehicles.length < 3 && (
        <form
          onSubmit={handleQuickAdd}
          className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
        >
          <div>
            <label htmlFor="cmp-year" className="block text-[11px] font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
              წელი
            </label>
            <select
              id="cmp-year"
              value={year}
              onChange={(e) => {
                setYear(e.target.value);
                setMake('');
                setModel('');
              }}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] text-xs text-[#111827] dark:text-[#F8FAFC]"
            >
              {['2026', '2025', '2024', '2023', '2022', '2021', '2020', '2018', '2015', '2013'].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="cmp-make" className="block text-[11px] font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
              მარკა
            </label>
            <select
              id="cmp-make"
              value={make}
              onChange={(e) => {
                setMake(e.target.value);
                setModel('');
              }}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] text-xs text-[#111827] dark:text-[#F8FAFC]"
            >
              <option value="">აირჩიეთ მარკა</option>
              {makes.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="cmp-model" className="block text-[11px] font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
              მოდელი
            </label>
            <select
              id="cmp-model"
              value={model}
              disabled={!make}
              onChange={(e) => setModel(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] text-xs text-[#111827] dark:text-[#F8FAFC] disabled:opacity-50"
            >
              <option value="">აირჩიეთ მოდელი</option>
              {models.map((mod) => (
                <option key={mod} value={mod}>
                  {mod}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="cmp-opt" className="block text-[11px] font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
              ვერსია
            </label>
            <select
              id="cmp-opt"
              value={optionId}
              disabled={options.length === 0}
              onChange={(e) => setOptionId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] text-xs text-[#111827] dark:text-[#F8FAFC] disabled:opacity-50"
            >
              <option value="">აირჩიეთ ვერსია</option>
              {options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.text}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={!optionId || isAdding}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] dark:bg-[#3B82F6] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            {isAdding ? 'ემატება...' : 'დამატება'}
          </button>
        </form>
      )}

      {comparedVehicles.length === 0 ? (
        <EmptyState
          title="შედარების სია ცარიელია"
          description="დაამატეთ მინიმუმ 2 ავტომობილი ზემოთ მოცემული ფორმით ან კატალოგიდან."
        />
      ) : comparedVehicles.length === 1 ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-amber-300 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-950/20 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900 dark:text-amber-200">
            <span className="inline-flex items-center gap-2 font-medium">
              <GitCompareArrows className="w-4 h-4" />
              სრულყოფილი შედარებისთვის დაამატეთ კიდევ მინიმუმ 1 ავტომობილი.
            </span>
            <Link to="/catalog" className="font-semibold underline">
              კატალოგში გადასვლა →
            </Link>
          </div>
          <CompareTable
            vehicles={comparedVehicles}
            safetyMap={safetyMap}
            onRemove={onRemoveVehicle}
            isDark={isDark}
          />
        </div>
      ) : (
        <CompareTable
          vehicles={comparedVehicles}
          safetyMap={safetyMap}
          onRemove={onRemoveVehicle}
          isDark={isDark}
        />
      )}
    </div>
  );
}
