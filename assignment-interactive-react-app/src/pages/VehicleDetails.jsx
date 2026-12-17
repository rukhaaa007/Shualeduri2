import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, GitCompareArrows } from 'lucide-react';
import { fetchVehicleById } from '../services/fuelEconomyApi';
import VehicleSpecs from '../components/VehicleSpecs';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

export default function VehicleDetails({
  favoriteIds,
  comparedIds,
  onToggleFavorite,
  onCompare,
  isDark,
}) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [vehicle, setVehicle] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const loadVehicle = async () => {
      try {
        setIsLoading(true);
        setError('');
        const data = await fetchVehicleById(id, { signal: controller.signal });
        if (controller.signal.aborted) return;
        if (!data) {
          setError('ავტომობილი ამ იდენტიფიკატორით ვერ მოიძებნა.');
        } else {
          setVehicle(data);
        }
      } catch (err) {
        if (!controller.signal.aborted && err.name !== 'AbortError') {
          setError(
            err.message === 'NOT_FOUND'
              ? 'მოთხოვნილი ავტომობილი ვერ მოიძებნა (HTTP 404).'
              : 'მონაცემების მიღება ვერ მოხერხდა.'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadVehicle();
    return () => controller.abort();
  }, [id, retryToken]);

  if (isLoading) {
    return <Loader message="ავტომობილის დეტალური მონაცემები იტვირთება..." />;
  }

  if (error) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#64748B] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F8FAFC]"
        >
          <ArrowLeft className="w-4 h-4" />
          უკან დაბრუნება
        </button>
        <ErrorMessage title={error} onRetry={() => setRetryToken((c) => c + 1)} />
      </div>
    );
  }

  const isFavorite = vehicle ? favoriteIds.has(vehicle.id) : false;
  const isCompared = vehicle ? comparedIds.has(vehicle.id) : false;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] text-xs sm:text-sm font-medium text-[#111827] dark:text-[#F8FAFC] hover:border-[#2563EB] dark:hover:border-[#3B82F6]"
        >
          <ArrowLeft className="w-4 h-4" />
          უკან დაბრუნება
        </button>

        {vehicle && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleFavorite(vehicle)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors ${
                isFavorite
                  ? 'border-rose-500/40 bg-rose-500/10 text-rose-500'
                  : 'border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] text-[#111827] dark:text-[#F8FAFC]'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
              {isFavorite ? 'რჩეულებშია' : 'რჩეულებში დამატება'}
            </button>

            <button
              type="button"
              onClick={() => onCompare(vehicle)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors ${
                isCompared
                  ? 'border-[#2563EB] dark:border-[#3B82F6] bg-[#2563EB]/10 dark:bg-[#3B82F6]/15 text-[#2563EB] dark:text-[#3B82F6]'
                  : 'border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] text-[#111827] dark:text-[#F8FAFC]'
              }`}
            >
              <GitCompareArrows className="w-4 h-4" />
              {isCompared ? 'შედარებაშია' : 'შედარებაში დამატება'}
            </button>
          </div>
        )}
      </div>

      <VehicleSpecs vehicle={vehicle} isDark={isDark} />
    </div>
  );
}
