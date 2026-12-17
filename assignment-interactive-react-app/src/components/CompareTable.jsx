import { Trash2, Info } from 'lucide-react';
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
import VehicleImage from './VehicleImage';
import { formatDecimal, formatInteger } from '../utils/formatters';
import {
  MISSING_VALUE_TEXT,
  translateDriveType,
  translateFuelType,
  translateTransmission,
} from '../utils/translations';

export default function CompareTable({ vehicles, safetyMap = {}, onRemove, isDark }) {
  const rows = [
    {
      key: 'year',
      label: 'გამოშვების წელი',
      render: (v) => String(v.year || MISSING_VALUE_TEXT),
    },
    {
      key: 'displacementL',
      label: 'ძრავის მოცულობა',
      render: (v) => (v.displacementL ? `${formatDecimal(v.displacementL)} ლ` : MISSING_VALUE_TEXT),
    },
    {
      key: 'cylindersCount',
      label: 'ცილინდრები',
      render: (v) => (v.cylindersCount ? `${v.cylindersCount}` : MISSING_VALUE_TEXT),
    },
    {
      key: 'fuelType',
      label: 'საწვავის ტიპი',
      render: (v) => translateFuelType(v.fuelType, v.atvType),
    },
    {
      key: 'trany',
      label: 'ტრანსმისია',
      render: (v) => translateTransmission(v.trany),
    },
    {
      key: 'drive',
      label: 'წამყვანი თვლები',
      render: (v) => translateDriveType(v.drive),
    },
    {
      key: 'city',
      label: 'ქალაქში მოხმარება',
      render: (v) =>
        v.isEv
          ? v.cityKwh100 !== null
            ? `${formatDecimal(v.cityKwh100)} კვტ·სთ/100კმ`
            : MISSING_VALUE_TEXT
          : v.cityL100 !== null
            ? `${formatDecimal(v.cityL100)} ლ/100კმ`
            : MISSING_VALUE_TEXT,
    },
    {
      key: 'highway',
      label: 'ტრასაზე მოხმარება',
      render: (v) =>
        v.isEv
          ? v.highwayKwh100 !== null
            ? `${formatDecimal(v.highwayKwh100)} კვტ·სთ/100კმ`
            : MISSING_VALUE_TEXT
          : v.highwayL100 !== null
            ? `${formatDecimal(v.highwayL100)} ლ/100კმ`
            : MISSING_VALUE_TEXT,
    },
    {
      key: 'comb',
      label: 'კომბინირებული მოხმარება',
      render: (v) =>
        v.isEv
          ? v.combKwh100 !== null
            ? `${formatDecimal(v.combKwh100)} კვტ·სთ/100კმ`
            : MISSING_VALUE_TEXT
          : v.combL100 !== null
            ? `${formatDecimal(v.combL100)} ლ/100კმ`
            : MISSING_VALUE_TEXT,
    },
    {
      key: 'rangeKm',
      label: 'ელექტრო სვლის მარაგი',
      render: (v) => (v.rangeKm ? `${formatInteger(v.rangeKm)} კმ` : MISSING_VALUE_TEXT),
    },
    {
      key: 'co2GPerKm',
      label: 'CO₂ გამონაბოლქვი',
      render: (v) => (v.co2GPerKm !== null ? `${formatInteger(v.co2GPerKm)} გ/კმ` : MISSING_VALUE_TEXT),
    },
    {
      key: 'safety',
      label: 'უსაფრთხოების რეიტინგი (NHTSA)',
      render: (v) => {
        const score = safetyMap[v.id];
        return score ? `${score} / 5 ვარსკვლავი` : MISSING_VALUE_TEXT;
      },
    },
  ];

  // თავსებადი ერთეულების გამიჯვნა დიაგრამებისთვის: ლ/100კმ vs კვტ·სთ/100კმ
  const fuelVehicles = vehicles.filter((v) => !v.isEv && v.combL100 !== null);
  const evVehicles = vehicles.filter((v) => v.isEv && v.combKwh100 !== null);

  const fuelChartData = fuelVehicles.map((v) => ({
    name: `${v.year} ${v.make} ${v.model}`,
    ქალაქი: v.cityL100,
    ტრასა: v.highwayL100,
    კომბინირებული: v.combL100,
  }));

  const evChartData = evVehicles.map((v) => ({
    name: `${v.year} ${v.make} ${v.model}`,
    ქალაქი: v.cityKwh100,
    ტრასა: v.highwayKwh100,
    კომბინირებული: v.combKwh100,
  }));

  const co2ChartData = vehicles
    .filter((v) => v.co2GPerKm !== null)
    .map((v) => ({
      name: `${v.year} ${v.make} ${v.model}`,
      co2: v.co2GPerKm,
    }));

  return (
    <div className="space-y-8">
      <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26]">
        <table className="w-full min-w-[680px] text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E2E8F0] dark:border-[#2A303A]">
              <th className="p-4 w-52 text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#9CA3AF] align-top">
                პარამეტრი
              </th>
              {vehicles.map((v) => (
                <th key={v.id} className="p-4 align-top min-w-[210px]">
                  <div className="space-y-3">
                    <div className="rounded-lg overflow-hidden border border-[#E2E8F0] dark:border-[#2A303A]">
                      <VehicleImage make={v.make} model={v.model} year={v.year} className="h-32" />
                    </div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-semibold text-[#2563EB] dark:text-[#3B82F6]">
                          {v.make} • {v.year}
                        </p>
                        <p className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC]">
                          {v.model}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(v.id)}
                        aria-label={`${v.make} ${v.model}-ის შედარებიდან ამოშლა`}
                        className="p-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] text-[#64748B] hover:text-rose-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => {
              const values = vehicles.map((v) => row.render(v));
              const hasDifference = new Set(values).size > 1;
              return (
                <tr
                  key={row.key}
                  className={`border-b border-[#E2E8F0] dark:border-[#2A303A] last:border-b-0 ${
                    hasDifference ? 'bg-[#2563EB]/[0.03] dark:bg-[#3B82F6]/[0.05]' : ''
                  }`}
                >
                  <td className="p-3.5 text-xs sm:text-sm font-medium text-[#64748B] dark:text-[#9CA3AF]">
                    <div className="flex items-center gap-2">
                      <span>{row.label}</span>
                      {hasDifference && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#2563EB]/10 dark:bg-[#3B82F6]/20 text-[#2563EB] dark:text-[#3B82F6] font-semibold">
                          სხვაობა
                        </span>
                      )}
                    </div>
                  </td>
                  {values.map((val, idx) => (
                    <td
                      key={`${row.key}-${vehicles[idx].id}`}
                      className="p-3.5 text-xs sm:text-sm font-semibold text-[#111827] dark:text-[#F8FAFC]"
                    >
                      {val}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* თავსებადი ერთეულების შენიშვნა */}
      {fuelVehicles.length > 0 && evVehicles.length > 0 && (
        <div className="rounded-xl border border-amber-300 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-950/20 p-4 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <p>
            შედარების სიაში ერთდროულად არის შიდა წვის და სუფთა ელექტრო ავტომობილები. ერთეულების შეუთავსებლობის გამო (ლ/100კმ vs კვტ·სთ/100კმ) მათი მოხმარება ნაჩვენებია ცალ-ცალკე დიაგრამებზე.
          </p>
        </div>
      )}

      {/* დიაგრამები */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {fuelChartData.length > 0 && (
          <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-5">
            <h3 className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC] mb-1">
              საწვავის მოხმარების შედარება (ლ/100კმ)
            </h3>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mb-4">
              ნაკლები მაჩვენებელი ნიშნავს მეტ ეკონომიურობას
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fuelChartData} margin={{ top: 10, right: 10, left: -12, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#2A303A' : '#E2E8F0'} />
                  <XAxis dataKey="name" tick={{ fill: isDark ? '#9CA3AF' : '#64748B', fontSize: 11 }} />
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
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="ქალაქი" fill="#60A5FA" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="ტრასა" fill="#34D399" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="კომბინირებული" fill="#2563EB" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {evChartData.length > 0 && (
          <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-5">
            <h3 className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC] mb-1">
              ელექტროენერგიის მოხმარება (კვტ·სთ/100კმ)
            </h3>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mb-4">
              EPA-ს მონაცემების მიხედვით
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={evChartData} margin={{ top: 10, right: 10, left: -12, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#2A303A' : '#E2E8F0'} />
                  <XAxis dataKey="name" tick={{ fill: isDark ? '#9CA3AF' : '#64748B', fontSize: 11 }} />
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
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="ქალაქი" fill="#60A5FA" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="ტრასა" fill="#34D399" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="კომბინირებული" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {co2ChartData.length > 0 && (
          <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-5">
            <h3 className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC] mb-1">
              CO₂ გამონაბოლქვის შედარება (გ/კმ)
            </h3>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mb-4">
              მხოლოდ ხელმისაწვდომი ტექნიკური მონაცემების მიხედვით
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={co2ChartData} margin={{ top: 10, right: 10, left: -12, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#2A303A' : '#E2E8F0'} />
                  <XAxis dataKey="name" tick={{ fill: isDark ? '#9CA3AF' : '#64748B', fontSize: 11 }} />
                  <YAxis tick={{ fill: isDark ? '#9CA3AF' : '#64748B', fontSize: 11 }} />
                  <Tooltip
                    formatter={(val) => [`${formatInteger(val)} გ/კმ`, 'CO₂']}
                    contentStyle={{
                      backgroundColor: isDark ? '#1B1F26' : '#FFFFFF',
                      borderColor: isDark ? '#2A303A' : '#E2E8F0',
                      color: isDark ? '#F8FAFC' : '#111827',
                      fontSize: '12px',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="co2" name="CO₂ (გ/კმ)" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
