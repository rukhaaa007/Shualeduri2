import { useState, useEffect, useRef } from 'react';
import { Search, Info } from 'lucide-react';
import SafetyRating from '../components/SafetyRating';
import RecallList from '../components/RecallList';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import { fetchMakes, fetchModels, fetchYears } from '../services/fuelEconomyApi';
import { fetchRecalls, fetchSafetyRatings } from '../services/safetyApi';

export default function Safety({ isDark }) {
  const [years, setYears] = useState([]);
  const [year, setYear] = useState('2023');
  const [makes, setMakes] = useState([]);
  const [make, setMake] = useState('Hyundai');
  const [models, setModels] = useState([]);
  const [model, setModel] = useState('Tucson');

  const [ratings, setRatings] = useState([]);
  const [recalls, setRecalls] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  const abortRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchYears({ signal: controller.signal })
      .then((list) => setYears(list.slice(0, 35)))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!year) return;
    const controller = new AbortController();
    fetchMakes({ year, signal: controller.signal })
      .then((list) => setMakes(list))
      .catch(() => {});
    return () => controller.abort();
  }, [year]);

  useEffect(() => {
    if (!year || !make) {
      setModels([]);
      return;
    }
    const controller = new AbortController();
    fetchModels({ year, make, signal: controller.signal })
      .then((list) => setModels(list))
      .catch(() => {});
    return () => controller.abort();
  }, [year, make]);

  const performLookup = async (targetYear, targetMake, targetModel) => {
    if (!targetYear || !targetMake || !targetModel) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      setIsLoading(true);
      setError('');
      setHasSearched(true);

      const [ratingsRes, recallsRes] = await Promise.all([
        fetchSafetyRatings({
          make: targetMake,
          model: targetModel,
          modelYear: targetYear,
          signal: controller.signal,
        }),
        fetchRecalls({
          make: targetMake,
          model: targetModel,
          modelYear: targetYear,
          signal: controller.signal,
        }),
      ]);

      setRatings(ratingsRes);
      setRecalls(recallsRes);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError('NHTSA უსაფრთხოების მონაცემების მიღება ვერ მოხერხდა.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // საწყისი მაგალითის ჩატვირთვა გვერდის გახსნისას
  useEffect(() => {
    performLookup('2023', 'Hyundai', 'Tucson');
    return () => abortRef.current?.abort();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    performLookup(year, make, model);
  };

  const fieldClass =
    'w-full px-3 py-2.5 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] text-sm text-[#111827] dark:text-[#F8FAFC]';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
          უსაფრთხოების შეფასება და გაწვევები
        </h1>
        <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
          აშშ-ის საგზაო მოძრაობის უსაფრთხოების ეროვნული ადმინისტრაციის (NHTSA) ოფიციალური რეიტინგები და გაწვევები
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
      >
        <div>
          <label htmlFor="safety-year" className="block text-xs font-semibold text-[#64748B] dark:text-[#9CA3AF] mb-1">
            გამოშვების წელი
          </label>
          <select
            id="safety-year"
            value={year}
            onChange={(e) => {
              setYear(e.target.value);
              setMake('');
              setModel('');
            }}
            className={fieldClass}
          >
            {years.length === 0 ? (
              <option value={year}>{year}</option>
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
          <label htmlFor="safety-make" className="block text-xs font-semibold text-[#64748B] dark:text-[#9CA3AF] mb-1">
            მარკა
          </label>
          <select
            id="safety-make"
            value={make}
            onChange={(e) => {
              setMake(e.target.value);
              setModel('');
            }}
            className={fieldClass}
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
          <label htmlFor="safety-model" className="block text-xs font-semibold text-[#64748B] dark:text-[#9CA3AF] mb-1">
            მოდელი
          </label>
          <input
            id="safety-model"
            list="safety-models-list"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder="მაგ: Tucson, Camry..."
            className={fieldClass}
          />
          <datalist id="safety-models-list">
            {models.map((mod) => (
              <option key={mod} value={mod} />
            ))}
          </datalist>
        </div>

        <button
          type="submit"
          disabled={!year || !make || !model || isLoading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#2563EB] dark:bg-[#3B82F6] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50"
        >
          <Search className="w-4 h-4" />
          შემოწმება
        </button>
      </form>

      {isLoading ? (
        <Loader message="NHTSA-ს რეიტინგები და გაწვევები იტვირთება..." />
      ) : error ? (
        <ErrorMessage
          title={error}
          onRetry={() => performLookup(year, make, model)}
        />
      ) : (
        hasSearched && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-[#111827] dark:text-[#F8FAFC]">
                შეჯახების უსაფრთხოების რეიტინგი
              </h2>
              <SafetyRating ratings={ratings} isDark={isDark} />
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-[#111827] dark:text-[#F8FAFC]">
                ოფიციალური გაწვევები ({recalls.length})
              </h2>
              <RecallList recalls={recalls} />
            </section>
          </div>
        )
      )}

      <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-4 flex items-start gap-2.5 text-xs text-[#64748B] dark:text-[#9CA3AF]">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#2563EB] dark:text-[#3B82F6]" />
        <p>
          წყარო: NHTSA (National Highway Traffic Safety Administration). წარმოდგენილი უსაფრთხოების ტესტები და გაწვევები ეხება ძირითადად ამერიკული ბაზრის მოდელებს.
        </p>
      </div>
    </div>
  );
}
