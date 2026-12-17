import { useState, useEffect } from 'react';
import { Car } from 'lucide-react';
import { fetchVehicleImage } from '../services/imageApi';

export default function VehicleImage({ make, model, year, className = 'h-44', showCredit = false }) {
  const [imageData, setImageData] = useState(null);
  const [hasImgError, setHasImgError] = useState(false);

  useEffect(() => {
    if (!make || !model) {
      setImageData(null);
      return;
    }

    const controller = new AbortController();
    setHasImgError(false);

    fetchVehicleImage({ make, model, year, signal: controller.signal })
      .then((res) => {
        setImageData(res);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setImageData(null);
        }
      });

    return () => controller.abort();
  }, [make, model, year]);

  if (!imageData || hasImgError) {
    return (
      <div
        className={`relative w-full ${className} bg-gradient-to-br from-slate-100 to-slate-200 dark:from-[#14171C] dark:to-[#1B1F26] flex flex-col items-center justify-center p-4 text-center border-b border-[#E2E8F0] dark:border-[#2A303A]`}
      >
        <Car className="w-10 h-10 text-[#64748B] dark:text-[#9CA3AF] mb-2 opacity-70" />
        <span className="text-xs font-semibold text-[#111827] dark:text-[#F8FAFC]">
          {make} {model}
        </span>
        <span className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5">
          საილუსტრაციო გამოსახულება
        </span>
      </div>
    );
  }

  return (
    <div className={`relative w-full ${className} overflow-hidden bg-slate-100 dark:bg-[#14171C]`}>
      <img
        src={imageData.url}
        alt={`${year || ''} ${make} ${model}`.trim()}
        loading="lazy"
        onError={() => setHasImgError(true)}
        className="w-full h-full object-cover"
      />
      {imageData.isIllustrative && (
        <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/65 text-white text-[10px] font-medium">
          საილუსტრაციო ფოტო
        </span>
      )}
      {showCredit && (
        <div className="absolute bottom-0 inset-x-0 px-2.5 py-1 bg-black/65 text-[10px] text-slate-200 truncate">
          წყარო: Wikimedia Commons • {imageData.artist} ({imageData.license})
        </div>
      )}
    </div>
  );
}
