import { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Car, Fuel, Zap, Info } from 'lucide-react';
import StatCard from '../components/StatCard';
import Loader from '../components/Loader';
import { fetchVehiclesForSelection } from '../services/fuelEconomyApi';
import { formatDecimal, formatInteger } from '../utils/formatters';
import { translateFuelType } from '../utils/translations';

const PIE_COLORS = ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4'];

export default function Statistics({ sessionVehicles = [], isDark }) {
  const [sampleVehicles, setSampleVehicles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // თუ სესიაში ჯერ ცოტა ავტომობილია, ჩავტვირთოთ რეალური მცირე ნაკრები სხვადასხვა წლიდან და მარკიდან
  useEffect(() => {
    if (sessionVehicles.length >= 6) return;
    const controller = new AbortController();

    const loadStarterSample = async () => {
      try {
        setIsLoading(true);
        const batches = await Promise.allSettled([
          fetchVehiclesForSelection({ year: '2024', make: 'Toyota', maxModels: 3, maxPerModel: 2, signal: controller.signal }),
          fetchVehiclesForSelection({ year: '2023', make: 'Hyundai', maxModels: 2, maxPerModel: 2, signal: controller.signal }),
          fetchVehiclesForSelection({ year: '2022', make: 'Tesla', maxModels: 2, maxPerModel: 1, signal: controller.signal }),
        ]);
        const merged = batches
          .filter((b) => b.status === 'fulfilled')
          .flatMap((b) => b.value);
        setSampleVehicles(merged);
      } finally {
        setIsLoading(false);
      }
    };

    loadStarterSample();
    return () => controller.abort();
  }, [sessionVehicles.length]);

  // ვაერთიანებთ სესიის და საბაზისო ნაკრებს დუბლიკატების გარეშე
  const datasetMap = new Map();
  for (const v of [...sampleVehicles, ...sessionVehicles]) {
    if (v?.id) datasetMap.set(v.id, v);
  }
  const dataset = Array.from(datasetMap.values());

  const datasetLabel =
    sessionVehicles.length >= 6
      ? `მონაცემთა ნაკრები: სესიაში მოძიებული ${dataset.length} ავტომობილი`
      : `მონაცემთა ნაკრები: FuelEconomy.gov-დან მოძიებული ${dataset.length} ავტომობილის შერჩევა`;

  // საწვავის ტიპების განაწილება
  const fuelCounts = {};
  for (const v of dataset) {
    const label = translateFuelType(v.fuelType, v.atvType);
    fuelCounts[label] = (fuelCounts[label] || 0) + 1;
  }
  const fuelPieData = Object.entries(fuelCounts).map(([name, value]) => ({ name, value }));

  // საშუალო მოხმარებები
  const fuelCars = dataset.filter((v) => !v.isEv && v.combL100 !== null);
  const avgFuelL100 =
    fuelCars.length > 0
      ? fuelCars.reduce((acc, v) => acc + v.combL100, 0) / fuelCars.length
      : null;

  const evCars = dataset.filter((v) => v.combKwh100 !== null);
  const avgEvKwh100 =
    evCars.length > 0
      ? evCars.reduce((acc, v) => acc + v.combKwh100, 0) / evCars.length
      : null;

  // ეკონომიურობის Bar Chart (ტოპ 8 შიდა წვის/ჰიბრიდი მოდელი ნაკრებიდან)
  const efficiencyBarData = [...fuelCars]
    .sort((a, b) => a.combL100 - b.combL100)
    .slice(0, 8)
    .map((v) => ({
      name: `${v.make} ${v.model}`.slice(0, 18),
      'ლ/100კმ': v.combL100,
    }));

  // წლების მიხედვით განაწილება (ქრონოლოგიური LineChart)
  const yearCounts = {};
  for (const v of dataset) {
    const y = Number(v.year);
    if (Number.isFinite(y)) {
      yearCounts[y] = (yearCounts[y] || 0) + 1;
    }
  }
  const yearLineData = Object.entries(yearCounts)
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .map(([year, count]) => ({ year, რაოდენობა: count }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
          საავტომობილო სტატისტიკა
        </h1>
        <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
          ვიზუალური ანალიტიკა აგებულია მხოლოდ API-დან რეალურად მოძიებული ავტომობილების მონაცემებზე
        </p>
      </div>

      {isLoading && dataset.length === 0 ? (
        <Loader message="სტატისტიკური მონაცემები მზადდება..." />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label="გაანალიზებული ავტომობილები"
              value={formatInteger(dataset.length)}
              hint={datasetLabel}
              icon={Car}
            />
            <StatCard
              label="საშუალო საწვავის მოხმარება"
              value={avgFuelL100 !== null ? `${formatDecimal(avgFuelL100)} ლ/100კმ` : '—'}
              hint={`${fuelCars.length} ბენზინის/ჰიბრიდის მოდელზე`}
              icon={Fuel}
            />
            <StatCard
              label="საშუალო ელექტრო მოხმარება"
              value={avgEvKwh100 !== null ? `${formatDecimal(avgEvKwh100)} კვტ·სთ/100კმ` : '—'}
              hint={`${evCars.length} ელექტრო/PHEV მოდელზე`}
              icon={Zap}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pie Chart */}
            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-5">
              <h2 className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC]">
                განაწილება საწვავის ტიპის მიხედვით
              </h2>
              <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] mb-4">{datasetLabel}</p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={fuelPieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label
                    >
                      {fuelPieData.map((entry, idx) => (
                        <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDark ? '#1B1F26' : '#FFFFFF',
                        borderColor: isDark ? '#2A303A' : '#E2E8F0',
                        color: isDark ? '#F8FAFC' : '#111827',
                        fontSize: '12px',
                        borderRadius: '8px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Bar Chart */}
            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-5">
              <h2 className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC]">
                ეკონომიურობის შედარება (ლ/100კმ)
              </h2>
              <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] mb-4">{datasetLabel}</p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={efficiencyBarData} margin={{ top: 10, right: 10, left: -12, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#2A303A' : '#E2E8F0'} />
                    <XAxis
                      dataKey="name"
                      angle={-15}
                      textAnchor="end"
                      interval={0}
                      tick={{ fill: isDark ? '#9CA3AF' : '#64748B', fontSize: 10 }}
                    />
                    <YAxis tick={{ fill: isDark ? '#9CA3AF' : '#64748B', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDark ? '#1B1F26' : '#FFFFFF',
                        borderColor: isDark ? '#2A303A' : '#E2E8F0',
                        color: isDark ? '#F8FAFC' : '#111827',
                        fontSize: '12px',
                        borderRadius: '8px',
                      }}
                    />
                    <Bar dataKey="ლ/100კმ" fill={isDark ? '#3B82F6' : '#2563EB'} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Line Chart მხოლოდ ქრონოლოგიური მრავალწლიანი მონაცემების არსებობისას */}
          {yearLineData.length >= 2 && (
            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-5">
              <h2 className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC]">
                ავტომობილების განაწილება გამოშვების წლების მიხედვით
              </h2>
              <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] mb-4">{datasetLabel}</p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={yearLineData} margin={{ top: 10, right: 20, left: -12, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#2A303A' : '#E2E8F0'} />
                    <XAxis dataKey="year" tick={{ fill: isDark ? '#9CA3AF' : '#64748B', fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fill: isDark ? '#9CA3AF' : '#64748B', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDark ? '#1B1F26' : '#FFFFFF',
                        borderColor: isDark ? '#2A303A' : '#E2E8F0',
                        color: isDark ? '#F8FAFC' : '#111827',
                        fontSize: '12px',
                        borderRadius: '8px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="რაოდენობა"
                      stroke={isDark ? '#3B82F6' : '#2563EB'}
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-4 flex items-start gap-2.5 text-xs text-[#64748B] dark:text-[#9CA3AF]">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#2563EB] dark:text-[#3B82F6]" />
            <p>
              შენიშვნა: ეს გრაფიკები ასახავს მხოლოდ მიმდინარე სესიაში მოძიებული ავტომობილების მონაცემებს და არ წარმოადგენს გლობალური საავტომობილო ბაზრის სტატისტიკას. კატალოგში სხვა მარკების დათვალიერებისას ნაკრები ავტომატურად გამდიდრდება.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
