import { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { calculateEnergyCosts, sanitizeNonNegative } from '../utils/calculations';
import { formatDecimal, formatLari } from '../utils/formatters';

const FUEL_TYPES = [
  { key: 'gasoline', label: 'ბენზინი', isEv: false, unit: 'ლ' },
  { key: 'diesel', label: 'დიზელი', isEv: false, unit: 'ლ' },
  { key: 'hybrid', label: 'ჰიბრიდი', isEv: false, unit: 'ლ' },
  { key: 'electric', label: 'ელექტრომობილი', isEv: true, unit: 'კვტ·სთ' },
];

export default function CostCalculator({
  presetVehicle,
  savedVehicles = [],
  isDark,
}) {
  const [fuelMode, setFuelMode] = useState(presetVehicle?.isEv ? 'electric' : 'gasoline');
  const [dailyDistance, setDailyDistance] = useState(35);
  const [monthlyDistance, setMonthlyDistance] = useState(1050);

  // მომხმარებელი თავად მიუთითებს საწვავის/ელექტროენერგიის ფასს ლარში
  const [fuelConsumption, setFuelConsumption] = useState(
    presetVehicle && !presetVehicle.isEv && presetVehicle.consumption
      ? presetVehicle.consumption
      : 8.5
  );
  const [fuelPrice, setFuelPrice] = useState(3.2);
  const [evConsumption, setEvConsumption] = useState(
    presetVehicle?.isEv && presetVehicle.consumption ? presetVehicle.consumption : 16.5
  );
  const [kwhPrice, setKwhPrice] = useState(0.35);

  // მეორე ავტომობილი შესადარებლად
  const [compareEnabled, setCompareEnabled] = useState(true);
  const [secondFuelMode, setSecondFuelMode] = useState('electric');
  const [secondConsumption, setSecondConsumption] = useState(16.0);
  const [secondPrice, setSecondPrice] = useState(0.35);

  useEffect(() => {
    if (!presetVehicle) return;
    if (presetVehicle.isEv) {
      setFuelMode('electric');
      if (presetVehicle.consumption) setEvConsumption(presetVehicle.consumption);
    } else {
      setFuelMode('gasoline');
      if (presetVehicle.consumption) setFuelConsumption(presetVehicle.consumption);
    }
  }, [presetVehicle]);

  const activeConfig = FUEL_TYPES.find((f) => f.key === fuelMode) || FUEL_TYPES[0];
  const secondConfig = FUEL_TYPES.find((f) => f.key === secondFuelMode) || FUEL_TYPES[3];

  const primaryConsumption = activeConfig.isEv ? evConsumption : fuelConsumption;
  const primaryPrice = activeConfig.isEv ? kwhPrice : fuelPrice;

  const primaryStats = calculateEnergyCosts({
    dailyDistanceKm: dailyDistance,
    monthlyDistanceKm: monthlyDistance,
    consumptionPer100Km: primaryConsumption,
    unitPrice: primaryPrice,
  });

  const secondaryStats = calculateEnergyCosts({
    dailyDistanceKm: dailyDistance,
    monthlyDistanceKm: monthlyDistance,
    consumptionPer100Km: secondConsumption,
    unitPrice: secondPrice,
  });

  const handleDailyChange = (val) => {
    const clean = sanitizeNonNegative(val, 2000);
    setDailyDistance(clean);
    setMonthlyDistance(Math.round(clean * 30));
  };

  const handleMonthlyChange = (val) => {
    const clean = sanitizeNonNegative(val, 60000);
    setMonthlyDistance(clean);
    setDailyDistance(Number((clean / 30).toFixed(1)));
  };

  const applySavedVehicle = (vehicleId, target) => {
    const found = savedVehicles.find((v) => v.id === vehicleId);
    if (!found) return;
    if (target === 'primary') {
      if (found.isEv) {
        setFuelMode('electric');
        if (found.combKwh100 !== null) setEvConsumption(found.combKwh100);
      } else {
        setFuelMode(found.fuelType.toLowerCase().includes('diesel') ? 'diesel' : 'gasoline');
        if (found.combL100 !== null) setFuelConsumption(found.combL100);
      }
    } else {
      if (found.isEv) {
        setSecondFuelMode('electric');
        if (found.combKwh100 !== null) setSecondConsumption(found.combKwh100);
      } else {
        setSecondFuelMode(found.fuelType.toLowerCase().includes('diesel') ? 'diesel' : 'gasoline');
        if (found.combL100 !== null) setSecondConsumption(found.combL100);
      }
    }
  };

  const chartData = [
    {
      period: 'დღიური',
      'ავტომობილი 1': Number(primaryStats.dailyCost.toFixed(2)),
      ...(compareEnabled ? { 'ავტომობილი 2': Number(secondaryStats.dailyCost.toFixed(2)) } : {}),
    },
    {
      period: 'კვირის',
      'ავტომობილი 1': Number(primaryStats.weeklyCost.toFixed(2)),
      ...(compareEnabled ? { 'ავტომობილი 2': Number(secondaryStats.weeklyCost.toFixed(2)) } : {}),
    },
    {
      period: 'თვის',
      'ავტომობილი 1': Number(primaryStats.monthlyCost.toFixed(2)),
      ...(compareEnabled ? { 'ავტომობილი 2': Number(secondaryStats.monthlyCost.toFixed(2)) } : {}),
    },
  ];

  const inputClass =
    'w-full px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] text-sm text-[#111827] dark:text-[#F8FAFC]';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* შეყვანის პანელი */}
        <div className="lg:col-span-2 rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
              პირველი ავტომობილის პარამეტრები
            </h2>
            {savedVehicles.length > 0 && (
              <select
                aria-label="რჩეული ან შედარებული ავტომობილის გადმოტანა"
                defaultValue=""
                onChange={(e) => applySavedVehicle(e.target.value, 'primary')}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-slate-50 dark:bg-[#14171C] text-xs text-[#111827] dark:text-[#F8FAFC]"
              >
                <option value="" disabled>
                  გადმოიტანე შენახული ავტომობილიდან...
                </option>
                {savedVehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.year} {v.make} {v.model}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="calc-fuel-type" className="block text-xs font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
                ენერგიის / საწვავის ტიპი
              </label>
              <select
                id="calc-fuel-type"
                value={fuelMode}
                onChange={(e) => setFuelMode(e.target.value)}
                className={inputClass}
              >
                {FUEL_TYPES.map((f) => (
                  <option key={f.key} value={f.key}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="calc-daily" className="block text-xs font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
                ყოველდღიური მანძილი (კმ): <strong className="text-[#111827] dark:text-[#F8FAFC]">{dailyDistance} კმ</strong>
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="calc-daily"
                  type="range"
                  min="0"
                  max="300"
                  step="1"
                  value={dailyDistance}
                  onChange={(e) => handleDailyChange(e.target.value)}
                  className="flex-1 accent-[#2563EB]"
                />
                <input
                  type="number"
                  min="0"
                  max="2000"
                  value={dailyDistance}
                  onChange={(e) => handleDailyChange(e.target.value)}
                  aria-label="ყოველდღიური მანძილი რიცხვით"
                  className="w-20 px-2 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] text-xs text-[#111827] dark:text-[#F8FAFC]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="calc-monthly" className="block text-xs font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
                ყოველთვიური მანძილი (კმ)
              </label>
              <input
                id="calc-monthly"
                type="number"
                min="0"
                max="60000"
                value={monthlyDistance}
                onChange={(e) => handleMonthlyChange(e.target.value)}
                className={inputClass}
              />
            </div>

            {!activeConfig.isEv ? (
              <>
                <div>
                  <label htmlFor="calc-fuel-cons" className="block text-xs font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
                    საწვავის მოხმარება (ლ / 100 კმ)
                  </label>
                  <input
                    id="calc-fuel-cons"
                    type="number"
                    min="0"
                    max="60"
                    step="0.1"
                    value={fuelConsumption}
                    onChange={(e) => setFuelConsumption(sanitizeNonNegative(e.target.value, 60))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="calc-fuel-price" className="block text-xs font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
                    1 ლიტრი საწვავის ფასი (₾) — მიუთითეთ თქვენი ფასი
                  </label>
                  <input
                    id="calc-fuel-price"
                    type="number"
                    min="0"
                    max="100"
                    step="0.05"
                    value={fuelPrice}
                    onChange={(e) => setFuelPrice(sanitizeNonNegative(e.target.value, 100))}
                    className={inputClass}
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label htmlFor="calc-ev-cons" className="block text-xs font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
                    ელექტროენერგიის მოხმარება (კვტ·სთ / 100 კმ)
                  </label>
                  <input
                    id="calc-ev-cons"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={evConsumption}
                    onChange={(e) => setEvConsumption(sanitizeNonNegative(e.target.value, 100))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="calc-kwh-price" className="block text-xs font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
                    1 კვტ·სთ-ის ღირებულება (₾) — მიუთითეთ ტარიფი
                  </label>
                  <input
                    id="calc-kwh-price"
                    type="number"
                    min="0"
                    max="50"
                    step="0.01"
                    value={kwhPrice}
                    onChange={(e) => setKwhPrice(sanitizeNonNegative(e.target.value, 50))}
                    className={inputClass}
                  />
                </div>
              </>
            )}
          </div>

          {/* მეორე ავტომობილის შედარება */}
          <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#2A303A] space-y-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#111827] dark:text-[#F8FAFC] cursor-pointer">
              <input
                type="checkbox"
                checked={compareEnabled}
                onChange={(e) => setCompareEnabled(e.target.checked)}
                className="rounded accent-[#2563EB]"
              />
              მეორე ავტომობილთან ხარჯის შედარება
            </label>

            {compareEnabled && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="calc2-type" className="block text-[11px] text-[#64748B] dark:text-[#9CA3AF] mb-1">
                    მეორე ავტომობილის ტიპი
                  </label>
                  <select
                    id="calc2-type"
                    value={secondFuelMode}
                    onChange={(e) => setSecondFuelMode(e.target.value)}
                    className={inputClass}
                  >
                    {FUEL_TYPES.map((f) => (
                      <option key={f.key} value={f.key}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="calc2-cons" className="block text-[11px] text-[#64748B] dark:text-[#9CA3AF] mb-1">
                    მოხმარება ({secondConfig.unit}/100კმ)
                  </label>
                  <input
                    id="calc2-cons"
                    type="number"
                    min="0"
                    max="150"
                    step="0.1"
                    value={secondConsumption}
                    onChange={(e) => setSecondConsumption(sanitizeNonNegative(e.target.value, 150))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="calc2-price" className="block text-[11px] text-[#64748B] dark:text-[#9CA3AF] mb-1">
                    1 {secondConfig.unit}-ის ფასი (₾)
                  </label>
                  <input
                    id="calc2-price"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={secondPrice}
                    onChange={(e) => setSecondPrice(sanitizeNonNegative(e.target.value, 100))}
                    className={inputClass}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* გამოთვლის შედეგები */}
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-5 space-y-3">
          <h2 className="text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
            გამოთვლის შედეგები
          </h2>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between py-2 border-b border-[#E2E8F0] dark:border-[#2A303A]">
              <span className="text-[#64748B] dark:text-[#9CA3AF]">100 კმ-ის ღირებულება</span>
              <span className="font-bold text-[#111827] dark:text-[#F8FAFC]">
                {formatLari(primaryStats.costPer100Km)}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#E2E8F0] dark:border-[#2A303A]">
              <span className="text-[#64748B] dark:text-[#9CA3AF]">ყოველდღიური ხარჯი</span>
              <span className="font-bold text-[#111827] dark:text-[#F8FAFC]">
                {formatLari(primaryStats.dailyCost)}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#E2E8F0] dark:border-[#2A303A]">
              <span className="text-[#64748B] dark:text-[#9CA3AF]">ყოველკვირეული ხარჯი</span>
              <span className="font-bold text-[#111827] dark:text-[#F8FAFC]">
                {formatLari(primaryStats.weeklyCost)}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#E2E8F0] dark:border-[#2A303A]">
              <span className="text-[#64748B] dark:text-[#9CA3AF]">ყოველთვიური ხარჯი</span>
              <span className="font-bold text-[#2563EB] dark:text-[#3B82F6]">
                {formatLari(primaryStats.monthlyCost)}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#E2E8F0] dark:border-[#2A303A]">
              <span className="text-[#64748B] dark:text-[#9CA3AF]">ყოველწლიური ხარჯი</span>
              <span className="font-extrabold text-[#2563EB] dark:text-[#3B82F6]">
                {formatLari(primaryStats.yearlyCost)}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-[#64748B] dark:text-[#9CA3AF]">საჭირო რაოდენობა (თვე)</span>
              <span className="font-semibold text-[#111827] dark:text-[#F8FAFC]">
                {formatDecimal(primaryStats.monthlyUnits)} {activeConfig.unit}
              </span>
            </div>
          </div>

          <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] pt-2 border-t border-[#E2E8F0] dark:border-[#2A303A]">
            საწყისი ფასები საორიენტაციო მაგალითია და არ წარმოადგენს საქართველოში მოქმედ ოფიციალურ საცალო ტარიფს.
          </p>
        </div>
      </div>

      {/* ვიზუალური დიაგრამა */}
      <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-5">
        <h3 className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC] mb-4">
          ხარჯების შედარება პერიოდების მიხედვით (₾)
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 16, left: -8, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#2A303A' : '#E2E8F0'} />
              <XAxis dataKey="period" tick={{ fill: isDark ? '#9CA3AF' : '#64748B', fontSize: 12 }} />
              <YAxis tick={{ fill: isDark ? '#9CA3AF' : '#64748B', fontSize: 12 }} />
              <Tooltip
                formatter={(val) => [formatLari(val)]}
                contentStyle={{
                  backgroundColor: isDark ? '#1B1F26' : '#FFFFFF',
                  borderColor: isDark ? '#2A303A' : '#E2E8F0',
                  color: isDark ? '#F8FAFC' : '#111827',
                  fontSize: '12px',
                  borderRadius: '8px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="ავტომობილი 1" fill={isDark ? '#3B82F6' : '#2563EB'} radius={[4, 4, 0, 0]} />
              {compareEnabled && (
                <Bar dataKey="ავტომობილი 2" fill="#10B981" radius={[4, 4, 0, 0]} />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
