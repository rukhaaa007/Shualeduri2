import { useLocation } from 'react-router-dom';
import CostCalculator from '../components/CostCalculator';

export default function Calculator({ savedVehicles = [], isDark }) {
  const location = useLocation();
  const presetVehicle = location.state?.presetVehicle || null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
          საწვავისა და ელექტროენერგიის ხარჯების კალკულატორი
        </h1>
        <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
          გამოთვალეთ 100 კმ-ის, დღიური, კვირეული, თვიური და წლიური ხარჯები ლარში
        </p>
      </div>

      {presetVehicle && (
        <div className="rounded-xl border border-[#2563EB]/30 bg-[#2563EB]/10 dark:bg-[#3B82F6]/15 px-4 py-3 text-xs font-medium text-[#2563EB] dark:text-[#93C5FD]">
          ჩატვირთულია ავტომობილის მოხმარების მონაცემი: <strong>{presetVehicle.label}</strong>
        </div>
      )}

      <CostCalculator
        presetVehicle={presetVehicle}
        savedVehicles={savedVehicles}
        isDark={isDark}
      />
    </div>
  );
}
