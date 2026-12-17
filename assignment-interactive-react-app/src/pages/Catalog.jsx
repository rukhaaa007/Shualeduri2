import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Info } from 'lucide-react';
import FilterPanel from '../components/FilterPanel';
import VehicleGrid from '../components/VehicleGrid';
import Pagination from '../components/Pagination';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import {
  fetchMakes,
  fetchModels,
  fetchVehiclesForSelection,
  fetchYears,
} from '../services/fuelEconomyApi';

const ITEMS_PER_PAGE = 12;

const DEFAULT_FILTERS = {
  fuelType: '',
  displacement: '',
  transmission: '',
  drive: '',
  vClass: '',
  consumptionRange: '',
};

export default function Catalog({
  favoriteIds,
  comparedIds,
  onToggleFavorite,
  onCompare,
  onOpenDetails,
  onVehiclesLoaded,
}) {
  const [searchParams, setSearchParams] = useSearchParams();

  // API დამოკიდებული Select-ების State
  const [years, setYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState(searchParams.get('year') || '2024');
  const [makes, setMakes] = useState([]);
  const [selectedMake, setSelectedMake] = useState(searchParams.get('make') || 'Toyota');
  const [models, setModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState(searchParams.get('model') || '');

  const [vehicles, setVehicles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [makeUnavailableNotice, setMakeUnavailableNotice] = useState('');
  const [retryCounter, setRetryCounter] = useState(0);

  // ფილტრები, ძებნა, დახარისხება, Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState('name_asc');
  const [currentPage, setCurrentPage] = useState(1);

  // 1. გვერდის ჩატვირთვისას წლების წამოღება API-დან
  useEffect(() => {
    const controller = new AbortController();
    fetchYears({ signal: controller.signal })
      .then((list) => setYears(list.slice(0, 40)))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  // 2. წლის ცვლილებისას მარკების წამოღება
  useEffect(() => {
    if (!selectedYear) {
      setMakes([]);
      return;
    }

    const controller = new AbortController();
    setMakeUnavailableNotice('');

    fetchMakes({ year: selectedYear, signal: controller.signal })
      .then((list) => {
        setMakes(list);
        if (selectedMake && !list.includes(selectedMake)) {
          setMakeUnavailableNotice(
            `მარკა "${selectedMake}" ${selectedYear} წლისთვის API-ში არ მოიძებნა.`
          );
          setSelectedMake('');
          setSelectedModel('');
          setModels([]);
          setVehicles([]);
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError('მარკების სიის ჩატვირთვა ვერ მოხერხდა.');
        }
      });

    return () => controller.abort();
  }, [selectedYear, selectedMake]);

  // 3. მარკის ცვლილებისას მოდელების წამოღება
  useEffect(() => {
    if (!selectedYear || !selectedMake) {
      setModels([]);
      return;
    }

    const controller = new AbortController();
    fetchModels({ year: selectedYear, make: selectedMake, signal: controller.signal })
      .then((list) => setModels(list))
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setModels([]);
        }
      });

    return () => controller.abort();
  }, [selectedYear, selectedMake]);

  // 4. არჩეული წლის, მარკის ან მოდელის მიხედვით ავტომობილების დეტალების წამოღება
  useEffect(() => {
    if (!selectedYear || !selectedMake) {
      setVehicles([]);
      return;
    }

    const controller = new AbortController();

    const loadVehicles = async () => {
      try {
        setIsLoading(true);
        setError('');
        const list = await fetchVehiclesForSelection({
          year: selectedYear,
          make: selectedMake,
          model: selectedModel,
          maxModels: 6,
          maxPerModel: 4,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setVehicles(list);
        setCurrentPage(1);
        if (onVehiclesLoaded && list.length > 0) {
          onVehiclesLoaded(list);
        }
      } catch (err) {
        if (!controller.signal.aborted && err.name !== 'AbortError') {
          setError('მონაცემების მიღება ვერ მოხერხდა.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadVehicles();
    return () => controller.abort();
  }, [selectedYear, selectedMake, selectedModel, retryCounter, onVehiclesLoaded]);

  // URL პარამეტრების სინქრონიზაცია
  const syncUrlParams = (year, make, model) => {
    const next = new URLSearchParams();
    if (year) next.set('year', year);
    if (make) next.set('make', make);
    if (model) next.set('model', model);
    setSearchParams(next, { replace: true });
  };

  const handleYearChange = (newYear) => {
    setSelectedYear(newYear);
    setSelectedMake('');
    setSelectedModel('');
    setMakes([]);
    setModels([]);
    setVehicles([]);
    setMakeUnavailableNotice('');
    setCurrentPage(1);
    syncUrlParams(newYear, '', '');
  };

  const handleMakeChange = (newMake) => {
    setSelectedMake(newMake);
    setSelectedModel('');
    setModels([]);
    setVehicles([]);
    setMakeUnavailableNotice('');
    setCurrentPage(1);
    syncUrlParams(selectedYear, newMake, '');
  };

  const handleModelChange = (newModel) => {
    setSelectedModel(newModel);
    setCurrentPage(1);
    syncUrlParams(selectedYear, selectedMake, newModel);
  };

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setCurrentPage(1);
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleSortChange = (value) => {
    setSortBy(value);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setFilters(DEFAULT_FILTERS);
    setSortBy('name_asc');
    setCurrentPage(1);
  };

  // ფილტრების უნიკალური მნიშვნელობები მიღებული შედეგებიდან
  const filterOptions = {
    fuelTypes: Array.from(new Set(vehicles.map((v) => v.fuelType).filter(Boolean))),
    displacements: Array.from(
      new Set(vehicles.map((v) => v.displacementL).filter(Boolean))
    ).sort((a, b) => a - b),
    transmissions: Array.from(new Set(vehicles.map((v) => v.trany).filter(Boolean))),
    drives: Array.from(new Set(vehicles.map((v) => v.drive).filter(Boolean))),
    vClasses: Array.from(new Set(vehicles.map((v) => v.vClass).filter(Boolean))),
  };

  // ფილტრაცია
  const filteredVehicles = vehicles.filter((v) => {
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const text = `${v.make} ${v.model} ${v.vClass} ${v.trany} ${v.fuelType}`.toLowerCase();
      if (!text.includes(q)) return false;
    }
    if (filters.fuelType && v.fuelType !== filters.fuelType) return false;
    if (filters.displacement && String(v.displacementL) !== filters.displacement) return false;
    if (filters.transmission && v.trany !== filters.transmission) return false;
    if (filters.drive && v.drive !== filters.drive) return false;
    if (filters.vClass && v.vClass !== filters.vClass) return false;

    if (filters.consumptionRange === 'ev' && !v.isEv) return false;
    if (filters.consumptionRange === 'eco' && (v.isEv || v.combL100 === null || v.combL100 > 7)) {
      return false;
    }
    if (
      filters.consumptionRange === 'mid' &&
      (v.isEv || v.combL100 === null || v.combL100 <= 7 || v.combL100 > 10)
    ) {
      return false;
    }
    if (filters.consumptionRange === 'high' && (v.isEv || v.combL100 === null || v.combL100 <= 10)) {
      return false;
    }
    return true;
  });

  // დახარისხება მიღებულ შედეგებზე
  const sortedVehicles = [...filteredVehicles].sort((a, b) => {
    switch (sortBy) {
      case 'year_desc':
        return Number(b.year) - Number(a.year);
      case 'consumption_asc':
        return (a.combL100 ?? 999) - (b.combL100 ?? 999);
      case 'consumption_desc':
        return (b.combL100 ?? -1) - (a.combL100 ?? -1);
      case 'displacement_desc':
        return (b.displacementL ?? -1) - (a.displacementL ?? -1);
      case 'name_asc':
      default:
        return `${a.make} ${a.model}`.localeCompare(`${b.make} ${b.model}`);
    }
  });

  const totalPages = Math.max(1, Math.ceil(sortedVehicles.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedVehicles = sortedVehicles.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const selectClass =
    'w-full px-3 py-2.5 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] text-sm text-[#111827] dark:text-[#F8FAFC]';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
            ავტომობილების კატალოგი
          </h1>
          <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
            აირჩიეთ გამოშვების წელი, მარკა და მოდელი FuelEconomy.gov API-დან მონაცემების მისაღებად
          </p>
        </div>
        <span className="text-xs font-medium text-[#64748B] dark:text-[#9CA3AF]">
          ნაპოვნია {sortedVehicles.length} ვერსია
        </span>
      </div>

      {/* დამოკიდებული Select ველები: წელი -> მარკა -> მოდელი */}
      <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="catalog-year" className="block text-xs font-semibold text-[#64748B] dark:text-[#9CA3AF] mb-1.5">
            1. გამოშვების წელი
          </label>
          <select
            id="catalog-year"
            value={selectedYear}
            onChange={(e) => handleYearChange(e.target.value)}
            className={selectClass}
          >
            {years.length === 0 ? (
              <option value={selectedYear}>{selectedYear}</option>
            ) : (
              years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))
            )}
          </select>
        </div>

        <div>
          <label htmlFor="catalog-make" className="block text-xs font-semibold text-[#64748B] dark:text-[#9CA3AF] mb-1.5">
            2. ავტომობილის მარკა
          </label>
          <select
            id="catalog-make"
            value={selectedMake}
            onChange={(e) => handleMakeChange(e.target.value)}
            disabled={makes.length === 0}
            className={`${selectClass} disabled:opacity-50`}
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
          <label htmlFor="catalog-model" className="block text-xs font-semibold text-[#64748B] dark:text-[#9CA3AF] mb-1.5">
            3. მოდელი (სურვილისამებრ)
          </label>
          <select
            id="catalog-model"
            value={selectedModel}
            onChange={(e) => handleModelChange(e.target.value)}
            disabled={!selectedMake || models.length === 0}
            className={`${selectClass} disabled:opacity-50`}
          >
            <option value="">ყველა მოდელი (პირველი 6 მოდელი)</option>
            {models.map((mod) => (
              <option key={mod} value={mod}>
                {mod}
              </option>
            ))}
          </select>
        </div>
      </div>

      {makeUnavailableNotice && (
        <div className="rounded-xl border border-amber-300 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-950/20 p-4 text-xs text-amber-900 dark:text-amber-200">
          {makeUnavailableNotice}
        </div>
      )}

      {/* დამატებითი ფილტრები და დახარისხება */}
      <FilterPanel
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        filters={filters}
        onFilterChange={handleFilterChange}
        sortBy={sortBy}
        onSortChange={handleSortChange}
        filterOptions={filterOptions}
        onResetFilters={handleResetFilters}
      />

      {/* შედეგების არე */}
      {!selectedMake ? (
        <EmptyState
          title="აირჩიეთ ავტომობილის მარკა"
          description="ზემოთ მოცემული ჩამონათვალიდან აირჩიეთ მარკა, რათა ჩამოიტვირთოს რეალური მონაცემები."
        />
      ) : isLoading ? (
        <Loader message="ავტომობილების მონაცემები იტვირთება..." showSkeletons count={6} />
      ) : error ? (
        <ErrorMessage
          title={error}
          onRetry={() => setRetryCounter((c) => c + 1)}
        />
      ) : paginatedVehicles.length === 0 ? (
        <EmptyState onAction={handleResetFilters} />
      ) : (
        <>
          <VehicleGrid
            vehicles={paginatedVehicles}
            favoriteIds={favoriteIds}
            comparedIds={comparedIds}
            onToggleFavorite={onToggleFavorite}
            onCompare={onCompare}
            onOpenDetails={onOpenDetails}
          />
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </>
      )}

      <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-4 flex items-start gap-2.5 text-xs text-[#64748B] dark:text-[#9CA3AF]">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#2563EB] dark:text-[#3B82F6]" />
        <p>
          კატალოგში წარმოდგენილი მონაცემები მოდის აშშ-ის გარემოს დაცვის სააგენტოს (FuelEconomy.gov / EPA) საჯარო API-დან და ასახავს ამერიკული ბაზრის მოდიფიკაციებს. საზომი ერთეულები ავტომატურად გარდაქმნილია ლ/100კმ, კმ და გ/კმ ფორმატში.
        </p>
      </div>
    </div>
  );
}
