import { Heart, GitCompareArrows, Eye, Fuel, Zap, Settings2 } from 'lucide-react';
import VehicleImage from './VehicleImage';
import { formatDecimal } from '../utils/formatters';
import { translateFuelType, translateTransmission } from '../utils/translations';

export default function VehicleCard({
  vehicle,
  isFavorite,
  isCompared,
  onToggleFavorite,
  onCompare,
  onOpenDetails,
}) {
  const consumptionLabel = vehicle.isEv
    ? vehicle.combKwh100 !== null
      ? `${formatDecimal(vehicle.combKwh100)} კვტ·სთ/100კმ`
      : 'მონაცემი არ არის'
    : vehicle.combL100 !== null
      ? `${formatDecimal(vehicle.combL100)} ლ/100კმ`
      : 'მონაცემი არ არის';

  return (
    <article className="group rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] overflow-hidden shadow-sm hover:shadow-md hover:border-[#2563EB]/50 dark:hover:border-[#3B82F6]/50 transition-all duration-200 flex flex-col">
      <div className="relative">
        <VehicleImage make={vehicle.make} model={vehicle.model} year={vehicle.year} />
        <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-md bg-black/70 text-white text-xs font-semibold">
          {vehicle.year}
        </span>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#3B82F6]">
                {vehicle.make}
              </p>
              <h3 className="text-base font-bold text-[#111827] dark:text-[#F8FAFC] leading-snug">
                {vehicle.model}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => onToggleFavorite(vehicle)}
              aria-label={isFavorite ? 'რჩეულებიდან ამოშლა' : 'რჩეულებში დამატება'}
              aria-pressed={isFavorite}
              className={`p-2 rounded-lg border transition-colors ${
                isFavorite
                  ? 'border-rose-500/40 bg-rose-500/10 text-rose-500'
                  : 'border-[#E2E8F0] dark:border-[#2A303A] text-[#64748B] dark:text-[#9CA3AF] hover:text-rose-500'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="space-y-1.5 text-xs text-[#64748B] dark:text-[#9CA3AF] mt-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5">
                {vehicle.isEv ? <Zap className="w-3.5 h-3.5 text-[#3B82F6]" /> : <Fuel className="w-3.5 h-3.5" />}
                საწვავი:
              </span>
              <span className="font-medium text-[#111827] dark:text-[#F8FAFC] text-right">
                {translateFuelType(vehicle.fuelType, vehicle.atvType)}
              </span>
            </div>

            {vehicle.displacementL && (
              <div className="flex items-center justify-between gap-2">
                <span>ძრავა:</span>
                <span className="font-medium text-[#111827] dark:text-[#F8FAFC]">
                  {formatDecimal(vehicle.displacementL)} ლ {vehicle.cylindersCount ? `(${vehicle.cylindersCount} ცილ.)` : ''}
                </span>
              </div>
            )}

            {vehicle.trany && (
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <Settings2 className="w-3.5 h-3.5" />
                  ტრანსმისია:
                </span>
                <span className="font-medium text-[#111827] dark:text-[#F8FAFC] text-right truncate max-w-[165px]">
                  {translateTransmission(vehicle.trany)}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#E2E8F0] dark:border-[#2A303A]">
              <span>კომბ. მოხმარება:</span>
              <span className="font-bold text-[#2563EB] dark:text-[#3B82F6]">
                {consumptionLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => onCompare(vehicle)}
            aria-pressed={isCompared}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              isCompared
                ? 'border-[#2563EB] dark:border-[#3B82F6] bg-[#2563EB]/10 dark:bg-[#3B82F6]/15 text-[#2563EB] dark:text-[#3B82F6]'
                : 'border-[#E2E8F0] dark:border-[#2A303A] bg-slate-50 dark:bg-[#14171C] text-[#111827] dark:text-[#F8FAFC] hover:border-[#2563EB] dark:hover:border-[#3B82F6]'
            }`}
          >
            <GitCompareArrows className="w-3.5 h-3.5" />
            {isCompared ? 'შედარებაშია' : 'შედარება'}
          </button>

          <button
            type="button"
            onClick={() => onOpenDetails(vehicle)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#2563EB] dark:bg-[#3B82F6] hover:opacity-90 text-white text-xs font-semibold transition-opacity"
          >
            <Eye className="w-3.5 h-3.5" />
            დეტალები
          </button>
        </div>
      </div>
    </article>
  );
}
