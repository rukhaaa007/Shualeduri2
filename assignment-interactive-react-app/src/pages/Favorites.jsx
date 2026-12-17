import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import VehicleGrid from '../components/VehicleGrid';
import EmptyState from '../components/EmptyState';

export default function Favorites({
  favorites,
  favoriteIds,
  comparedIds,
  onToggleFavorite,
  onCompare,
  onOpenDetails,
  onClearAllFavorites,
}) {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
            რჩეული ავტომობილები
          </h1>
          <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
            შენახული ავტომობილები ინახება ბრაუზერის LocalStorage-ში ({favorites.length})
          </p>
        </div>

        {favorites.length > 0 && !confirmClear && (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-rose-300 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/20"
          >
            <Trash2 className="w-4 h-4" />
            ყველას გასუფთავება
          </button>
        )}

        {confirmClear && (
          <div className="flex items-center gap-2 bg-rose-50 dark:bg-rose-950/20 border border-rose-300 dark:border-rose-500/30 px-3 py-2 rounded-lg">
            <span className="text-xs font-medium text-rose-700 dark:text-rose-300">
              წაიშალოს ყველა რჩეული?
            </span>
            <button
              type="button"
              onClick={() => {
                onClearAllFavorites();
                setConfirmClear(false);
              }}
              className="px-2.5 py-1 rounded bg-rose-600 text-white text-xs font-semibold"
            >
              დიახ, წაშლა
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="px-2.5 py-1 rounded border border-[#E2E8F0] dark:border-[#2A303A] text-xs font-medium"
            >
              გაუქმება
            </button>
          </div>
        )}
      </div>

      {favorites.length === 0 ? (
        <div className="space-y-4">
          <EmptyState
            title="რჩეული ავტომობილების სია ცარიელია"
            description="დააჭირეთ გულის ღილაკს ნებისმიერ ავტომობილზე კატალოგში ან მთავარ გვერდზე, რათა შეინახოთ ის აქ."
          />
          <div className="text-center">
            <Link
              to="/catalog"
              className="inline-flex items-center px-5 py-2.5 rounded-xl bg-[#2563EB] dark:bg-[#3B82F6] text-white text-sm font-semibold hover:opacity-90"
            >
              კატალოგში გადასვლა
            </Link>
          </div>
        </div>
      ) : (
        <VehicleGrid
          vehicles={favorites}
          favoriteIds={favoriteIds}
          comparedIds={comparedIds}
          onToggleFavorite={onToggleFavorite}
          onCompare={onCompare}
          onOpenDetails={onOpenDetails}
        />
      )}
    </div>
  );
}
