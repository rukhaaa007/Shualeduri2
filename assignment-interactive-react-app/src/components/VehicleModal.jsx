import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { X, ExternalLink } from 'lucide-react';
import VehicleSpecs from './VehicleSpecs';

export default function VehicleModal({ vehicle, onClose, isDark }) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!vehicle) return;

    const previousFocused = document.activeElement;
    closeButtonRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (previousFocused && typeof previousFocused.focus === 'function') {
        previousFocused.focus();
      }
    };
  }, [vehicle, onClose]);

  if (!vehicle) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${vehicle.year} ${vehicle.make} ${vehicle.model} დეტალები`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E2E8F0] dark:border-[#2A303A] bg-[#F5F7FA] dark:bg-[#0B0D10] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 border-b border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C]">
          <div>
            <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
              {vehicle.year} • {vehicle.make}
            </p>
            <h2 className="text-base sm:text-lg font-bold text-[#111827] dark:text-[#F8FAFC]">
              {vehicle.model}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/vehicles/${vehicle.id}`}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] text-xs font-semibold text-[#111827] dark:text-[#F8FAFC] hover:border-[#2563EB] dark:hover:border-[#3B82F6]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              სრული გვერდი
            </Link>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="მოდალის დახურვა"
              className="p-2 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-slate-50 dark:bg-[#1B1F26] text-[#111827] dark:text-[#F8FAFC] hover:border-[#2563EB] dark:hover:border-[#3B82F6]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5">
          <VehicleSpecs vehicle={vehicle} isDark={isDark} />
        </div>
      </div>
    </div>
  );
}
