import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Calculator, Info } from 'lucide-react';
import VehicleImage from './VehicleImage';
import SafetyRating from './SafetyRating';
import RecallList from './RecallList';
import Loader from './Loader';
import { fetchRecalls, fetchSafetyRatings } from '../services/safetyApi';
import { formatDecimal, formatInteger } from '../utils/formatters';
import {
  MISSING_VALUE_TEXT,
  translateDriveType,
  translateFuelType,
  translateTransmission,
  translateVehicleClass,
} from '../utils/translations';

function SpecRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 border-b border-[#E2E8F0] dark:border-[#2A303A] last:border-b-0 text-sm">
      <span className="text-[#64748B] dark:text-[#9CA3AF]">{label}</span>
      <span className="font-semibold text-[#111827] dark:text-[#F8FAFC] text-right">
        {value}
      </span>
    </div>
  );
}

export default function VehicleSpecs({ vehicle, isDark }) {
  const [safetyRatings, setSafetyRatings] = useState([]);
  const [recalls, setRecalls] = useState([]);
  const [safetyLoading, setSafetyLoading] = useState(false);
  const [safetyError, setSafetyError] = useState('');

  useEffect(() => {
    if (!vehicle) return;
    const controller = new AbortController();

    const loadSafetyAndRecalls = async () => {
      try {
        setSafetyLoading(true);
        setSafetyError('');
        const [ratingsRes, recallsRes] = await Promise.all([
          fetchSafetyRatings({
            make: vehicle.make,
            model: vehicle.model,
            modelYear: vehicle.year,
            signal: controller.signal,
          }),
          fetchRecalls({
            make: vehicle.make,
            model: vehicle.model,
            modelYear: vehicle.year,
            signal: controller.signal,
          }),
        ]);
        setSafetyRatings(ratingsRes);
        setRecalls(recallsRes);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setSafetyError('NHTSA-ს უსაფრთხოების მონაცემების ჩატვირთვა დროებით ვერ მოხერხდა.');
        }
      } finally {
        setSafetyLoading(false);
      }
    };

    loadSafetyAndRecalls();
    return () => controller.abort();
  }, [vehicle]);

  if (!vehicle) return null;

  const consumptionChartData = vehicle.isEv
    ? [
        { name: 'ქალაქი', value: vehicle.cityKwh100 },
        { name: 'ტრასა', value: vehicle.highwayKwh100 },
        { name: 'კომბინირებული', value: vehicle.combKwh100 },
      ].filter((d) => d.value !== null)
    : [
        { name: 'ქალაქი', value: vehicle.cityL100 },
        { name: 'ტრასა', value: vehicle.highwayL100 },
        { name: 'კომბინირებული', value: vehicle.combL100 },
      ].filter((d) => d.value !== null);

  const unitLabel = vehicle.isEv ? 'კვტ·სთ/100კმ' : 'ლ/100კმ';

  const calculatorLinkState = {
    presetVehicle: {
      label: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
      isEv: vehicle.isEv,
      consumption: vehicle.isEv ? vehicle.combKwh100 : vehicle.combL100,
    },
  };

  return (
    <div className="space-y-8">
      {/* 1. მთავარი ინფორმაცია */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-[#2A303A]">
          <VehicleImage
            make={vehicle.make}
            model={vehicle.model}
            year={vehicle.year}
            className="h-64 sm:h-72"
            showCredit
          />
        </div>

        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-[#3B82F6]">
                {vehicle.make} • {vehicle.year}
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                {vehicle.model}
              </h2>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-md bg-slate-100 dark:bg-[#1B1F26] text-[#64748B] dark:text-[#9CA3AF]">
              EPA ID: {vehicle.id}
            </span>
          </div>

          <SpecRow label="ავტომობილის კლასი" value={translateVehicleClass(vehicle.vClass)} />
          <SpecRow label="საწვავის ტიპი" value={translateFuelType(vehicle.fuelType, vehicle.atvType)} />
          <SpecRow label="წამყვანი თვლები" value={translateDriveType(vehicle.drive)} />
          <SpecRow
            label="CO₂ გამონაბოლქვი"
            value={
              vehicle.co2GPerKm !== null
                ? `${formatInteger(vehicle.co2GPerKm)} გ/კმ`
                : MISSING_VALUE_TEXT
            }
          />

          <div className="mt-4 pt-3 border-t border-[#E2E8F0] dark:border-[#2A303A]">
            <Link
              to="/calculator"
              state={calculatorLinkState}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2563EB] dark:bg-[#3B82F6] text-white text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              <Calculator className="w-4 h-4" />
              ხარჯის გამოთვლა კალკულატორში
            </Link>
          </div>
        </div>
      </section>

      {/* 2. ძრავა და ტრანსმისია */}
      <section className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] p-5">
        <h3 className="text-base font-bold text-[#111827] dark:text-[#F8FAFC] mb-3">
          ძრავა და ტრანსმისია
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#1B1F26] border border-[#E2E8F0] dark:border-[#2A303A]">
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">ძრავის მოცულობა</p>
            <p className="text-lg font-bold text-[#111827] dark:text-[#F8FAFC] mt-1">
              {vehicle.displacementL ? `${formatDecimal(vehicle.displacementL)} ლ` : MISSING_VALUE_TEXT}
            </p>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#1B1F26] border border-[#E2E8F0] dark:border-[#2A303A]">
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">ცილინდრები</p>
            <p className="text-lg font-bold text-[#111827] dark:text-[#F8FAFC] mt-1">
              {vehicle.cylindersCount ? `${vehicle.cylindersCount} ცილინდრი` : MISSING_VALUE_TEXT}
            </p>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#1B1F26] border border-[#E2E8F0] dark:border-[#2A303A]">
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">ტრანსმისია</p>
            <p className="text-base font-bold text-[#111827] dark:text-[#F8FAFC] mt-1">
              {translateTransmission(vehicle.trany)}
            </p>
          </div>
        </div>
      </section>

      {/* 3. საწვავის ან ელექტროენერგიის მოხმარება + Bar Chart */}
      <section className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] p-5 space-y-4">
        <h3 className="text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
          {vehicle.isEv ? 'ელექტროენერგიის მოხმარება და სვლის მარაგი' : 'საწვავის მოხმარება'}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#1B1F26] border border-[#E2E8F0] dark:border-[#2A303A]">
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">ქალაქში</p>
            <p className="text-xl font-extrabold text-[#111827] dark:text-[#F8FAFC] mt-1">
              {vehicle.isEv
                ? vehicle.cityKwh100 !== null
                  ? `${formatDecimal(vehicle.cityKwh100)} ${unitLabel}`
                  : MISSING_VALUE_TEXT
                : vehicle.cityL100 !== null
                  ? `${formatDecimal(vehicle.cityL100)} ${unitLabel}`
                  : MISSING_VALUE_TEXT}
            </p>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#1B1F26] border border-[#E2E8F0] dark:border-[#2A303A]">
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">ტრასაზე</p>
            <p className="text-xl font-extrabold text-[#111827] dark:text-[#F8FAFC] mt-1">
              {vehicle.isEv
                ? vehicle.highwayKwh100 !== null
                  ? `${formatDecimal(vehicle.highwayKwh100)} ${unitLabel}`
                  : MISSING_VALUE_TEXT
                : vehicle.highwayL100 !== null
                  ? `${formatDecimal(vehicle.highwayL100)} ${unitLabel}`
                  : MISSING_VALUE_TEXT}
            </p>
          </div>
          <div className="p-3.5 rounded-lg bg-[#2563EB]/10 dark:bg-[#3B82F6]/15 border border-[#2563EB]/30 dark:border-[#3B82F6]/30">
            <p className="text-xs text-[#2563EB] dark:text-[#3B82F6] font-semibold">კომბინირებული</p>
            <p className="text-xl font-extrabold text-[#2563EB] dark:text-[#3B82F6] mt-1">
              {vehicle.isEv
                ? vehicle.combKwh100 !== null
                  ? `${formatDecimal(vehicle.combKwh100)} ${unitLabel}`
                  : MISSING_VALUE_TEXT
                : vehicle.combL100 !== null
                  ? `${formatDecimal(vehicle.combL100)} ${unitLabel}`
                  : MISSING_VALUE_TEXT}
            </p>
          </div>
        </div>

        {consumptionChartData.length > 0 && (
          <div className="h-56 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={consumptionChartData} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#2A303A' : '#E2E8F0'} />
                <XAxis dataKey="name" tick={{ fill: isDark ? '#9CA3AF' : '#64748B', fontSize: 12 }} />
                <YAxis tick={{ fill: isDark ? '#9CA3AF' : '#64748B', fontSize: 12 }} />
                <Tooltip
                  formatter={(v) => [`${formatDecimal(v)} ${unitLabel}`, 'მოხმარება']}
                  contentStyle={{
                    backgroundColor: isDark ? '#1B1F26' : '#FFFFFF',
                    borderColor: isDark ? '#2A303A' : '#E2E8F0',
                    color: isDark ? '#F8FAFC' : '#111827',
                    fontSize: '12px',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="value" fill={isDark ? '#3B82F6' : '#2563EB'} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* 4. ელექტრომობილის / PHEV სპეციფიკური მონაცემები */}
      {(vehicle.isEv || vehicle.isPhev) && (
        <section className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] p-5">
          <h3 className="text-base font-bold text-[#111827] dark:text-[#F8FAFC] mb-3">
            ელექტრომობილის პარამეტრები
          </h3>
          <SpecRow
            label="ელექტრო სვლის მარაგი (EPA)"
            value={vehicle.rangeKm ? `${formatInteger(vehicle.rangeKm)} კმ` : MISSING_VALUE_TEXT}
          />
          {vehicle.combKwh100 !== null && (
            <SpecRow
              label="ელექტროენერგიის კომბინირებული მოხმარება"
              value={`${formatDecimal(vehicle.combKwh100)} კვტ·სთ/100კმ`}
            />
          )}
          <SpecRow
            label="დატენვის დრო (240V / Level 2)"
            value={
              vehicle.charge240Hours
                ? `დაახლ. ${formatDecimal(vehicle.charge240Hours)} საათი`
                : MISSING_VALUE_TEXT
            }
          />
          {vehicle.charge120Hours && (
            <SpecRow
              label="დატენვის დრო (120V / სტანდარტული)"
              value={`დაახლ. ${formatDecimal(vehicle.charge120Hours)} საათი`}
            />
          )}
        </section>
      )}

      {/* 5 & 6. უსაფრთხოება და გაწვევები (NHTSA) */}
      <section className="space-y-4">
        <h3 className="text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
          უსაფრთხოების შეფასება და გაწვევები (NHTSA)
        </h3>
        {safetyLoading ? (
          <Loader message="NHTSA-ს უსაფრთხოების მონაცემები იტვირთება..." />
        ) : safetyError ? (
          <p className="text-sm text-rose-500">{safetyError}</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#9CA3AF] mb-2">
                შეჯახების რეიტინგები
              </h4>
              <SafetyRating ratings={safetyRatings} isDark={isDark} />
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#9CA3AF] mb-2">
                ოფიციალური გაწვევები ({recalls.length})
              </h4>
              <RecallList recalls={recalls} />
            </div>
          </div>
        )}
      </section>

      {/* 7. მონაცემების წყაროები და ბაზრის შენიშვნა */}
      <section className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-slate-50 dark:bg-[#14171C] p-4 flex items-start gap-3 text-xs text-[#64748B] dark:text-[#9CA3AF]">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#2563EB] dark:text-[#3B82F6]" />
        <div className="space-y-1">
          <p>
            <strong className="text-[#111827] dark:text-[#F8FAFC]">მონაცემების წყაროები:</strong>{' '}
            FuelEconomy.gov (EPA), NHTSA Safety Ratings &amp; Recalls, Wikimedia Commons.
          </p>
          <p>
            შენიშვნა: ტექნიკური და უსაფრთხოების მონაცემები ძირითადად ეფუძნება აშშ-ის ბაზრის სპეციფიკაციებს და საქართველოში გაყიდული ევროპული ან აზიური ვერსიებისგან შესაძლოა მცირედ განსხვავდებოდეს.
          </p>
        </div>
      </section>
    </div>
  );
}
