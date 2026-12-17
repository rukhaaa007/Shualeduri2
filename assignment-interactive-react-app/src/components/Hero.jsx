import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, GitCompareArrows, Search } from 'lucide-react';
import { fetchMakes, fetchModels, fetchYears } from '../services/fuelEconomyApi';
import { fetchVehicleImage } from '../services/imageApi';

export default function Hero() {
  const navigate = useNavigate();

  const [years, setYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState('2024');
  const [makes, setMakes] = useState([]);
  const [selectedMake, setSelectedMake] = useState('');
  const [models, setModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState('');
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [heroPhoto, setHeroPhoto] = useState(null);

  // საწყისი წლებისა და Hero ფოტოს ჩატვირთვა Mount-ზე
  useEffect(() => {
    const controller = new AbortController();

    fetchYears({ signal: controller.signal })
      .then((list) => {
        setYears(list.slice(0, 35));
      })
      .catch(() => {});

    fetchVehicleImage({
      make: 'Porsche',
      model: 'Taycan',
      year: 2024,
      signal: controller.signal,
    })
      .then((img) => setHeroPhoto(img))
      .catch(() => {});

    return () => controller.abort();
  }, []);

  // წლის შეცვლისას მარკების წამოღება
  useEffect(() => {
    if (!selectedYear) {
      setMakes([]);
      return;
    }
    const controller = new AbortController();
    setIsLoadingOptions(true);

    fetchMakes({ year: selectedYear, signal: controller.signal })
      .then((list) => {
        setMakes(list);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setMakes([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingOptions(false);
      });

    return () => controller.abort();
  }, [selectedYear]);

  // მარკის შეცვლისას მოდელების წამოღება
  useEffect(() => {
    if (!selectedYear || !selectedMake) {
      setModels([]);
      return;
    }
    const controller = new AbortController();
    setIsLoadingOptions(true);

    fetchModels({ year: selectedYear, make: selectedMake, signal: controller.signal })
      .then((list) => {
        setModels(list);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setModels([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingOptions(false);
      });

    return () => controller.abort();
  }, [selectedYear, selectedMake]);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (selectedYear) params.set('year', selectedYear);
    if (selectedMake) params.set('make', selectedMake);
    if (selectedModel) params.set('model', selectedModel);
    navigate(`/catalog?${params.toString()}`);
  };

  return (
    <section className="relative overflow-hidden rounded-2xl border border-[#E2E8F0] dark:border-[#2A303A] bg-[#14171C] text-white">
      {/* ფონური ფოტო Wikimedia Commons-იდან */}
      {heroPhoto?.url && (
        <img
          src={heroPhoto.url}
          alt="ავტომობილის ფართო ხედი"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D10]/95 via-[#0B0D10]/80 to-[#0B0D10]/60" />

      <div className="relative z-10 px-6 py-10 sm:px-10 sm:py-14 lg:py-16 max-w-4xl space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#3B82F6]/20 border border-[#3B82F6]/40 text-[#93C5FD] text-xs font-semibold">
          AUTOX • აღმოაჩინე. შეადარე. გაიგე მეტი.
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-white">
          ავტომობილების სამყარო ერთ სივრცეში
        </h1>

        <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
          მოიძიე ავტომობილები, შეადარე ტექნიკური მახასიათებლები და აღმოაჩინე შენთვის საინტერესო მოდელები.
        </p>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/catalog"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#3B82F6] hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
          >
            ავტომობილების აღმოჩენა
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            to="/compare"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#2A303A] bg-[#1B1F26]/90 hover:border-[#3B82F6] text-white text-sm font-semibold transition-colors"
          >
            <GitCompareArrows className="w-4 h-4" />
            ავტომობილების შედარება
          </Link>
        </div>

        {/* სწრაფი საძიებო ფორმა */}
        <form
          onSubmit={handleQuickSearch}
          className="mt-6 p-4 rounded-xl border border-[#2A303A] bg-[#14171C]/90 backdrop-blur-sm grid grid-cols-1 sm:grid-cols-4 gap-3"
        >
          <div>
            <label htmlFor="hero-year" className="block text-[11px] font-medium text-slate-400 mb-1">
              გამოშვების წელი
            </label>
            <select
              id="hero-year"
              value={selectedYear}
              onChange={(e) => {
                setSelectedYear(e.target.value);
                setSelectedMake('');
                setSelectedModel('');
              }}
              className="w-full px-3 py-2 rounded-lg border border-[#2A303A] bg-[#0B0D10] text-sm text-white"
            >
              {years.length === 0 ? (
                <option value="2024">2024</option>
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
            <label htmlFor="hero-make" className="block text-[11px] font-medium text-slate-400 mb-1">
              ავტომობილის მარკა
            </label>
            <select
              id="hero-make"
              value={selectedMake}
              onChange={(e) => {
                setSelectedMake(e.target.value);
                setSelectedModel('');
              }}
              className="w-full px-3 py-2 rounded-lg border border-[#2A303A] bg-[#0B0D10] text-sm text-white"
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
            <label htmlFor="hero-model" className="block text-[11px] font-medium text-slate-400 mb-1">
              მოდელი
            </label>
            <select
              id="hero-model"
              value={selectedModel}
              disabled={!selectedMake || models.length === 0}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#2A303A] bg-[#0B0D10] text-sm text-white disabled:opacity-50"
            >
              <option value="">ყველა მოდელი</option>
              {models.map((mod) => (
                <option key={mod} value={mod}>
                  {mod}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={isLoadingOptions}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#3B82F6] hover:bg-blue-500 text-white text-sm font-semibold transition-colors disabled:opacity-60"
            >
              <Search className="w-4 h-4" />
              ძებნა
            </button>
          </div>
        </form>

        {heroPhoto && (
          <p className="text-[11px] text-slate-400">
            ფოტოს წყარო: Wikimedia Commons • {heroPhoto.artist} ({heroPhoto.license})
          </p>
        )}
      </div>
    </section>
  );
}
