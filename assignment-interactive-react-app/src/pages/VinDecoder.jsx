import { useState, useRef, useEffect } from 'react';
import { AlertTriangle, Info, CheckCircle2 } from 'lucide-react';
import VinForm from '../components/VinForm';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import { decodeVin, validateVin } from '../services/vinApi';
import { formatDecimal, formatTextOrFallback } from '../utils/formatters';
import {
  MISSING_VALUE_TEXT,
  translateBodyClass,
  translateDriveType,
  translateFuelType,
  translateTransmission,
  translateVinVehicleType,
} from '../utils/translations';

const SAMPLE_VINS = [
  { label: '2003 Honda Accord', vin: '1HGCM82633A004352', year: '2003' },
  { label: '2020 BMW X5', vin: '5UXCR6C0XL9B54321', year: '2020' },
];

export default function VinDecoder() {
  const [vin, setVin] = useState('');
  const [modelYear, setModelYear] = useState('');
  const [validationError, setValidationError] = useState('');
  const [vinResult, setVinResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const abortRef = useRef(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const runDecode = async (targetVin, targetYear) => {
    const check = validateVin(targetVin);
    if (!check.valid) {
      setValidationError(check.error);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      setValidationError('');
      setApiError('');
      setIsLoading(true);

      const result = await decodeVin({
        vin: check.cleaned,
        modelYear: targetYear,
        signal: controller.signal,
      });
      setVinResult(result);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setVinResult(null);
        setApiError(err.message || 'VIN კოდის დეკოდირება ვერ მოხერხდა.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runDecode(vin, modelYear);
  };

  const handleReset = () => {
    abortRef.current?.abort();
    setVin('');
    setModelYear('');
    setValidationError('');
    setApiError('');
    setVinResult(null);
  };

  const detailRows = vinResult
    ? [
        { label: 'მარკა', value: formatTextOrFallback(vinResult.make) },
        { label: 'მოდელი', value: formatTextOrFallback(vinResult.model) },
        { label: 'გამოშვების წელი', value: formatTextOrFallback(vinResult.modelYear) },
        { label: 'მწარმოებელი', value: formatTextOrFallback(vinResult.manufacturer) },
        { label: 'წარმოების ქვეყანა', value: formatTextOrFallback(vinResult.plantCountry) },
        { label: 'წარმოების ქალაქი', value: formatTextOrFallback(vinResult.plantCity) },
        {
          label: 'ძრავის მოცულობა',
          value: vinResult.displacementL
            ? `${formatDecimal(vinResult.displacementL)} ლ`
            : MISSING_VALUE_TEXT,
        },
        {
          label: 'ცილინდრების რაოდენობა',
          value: formatTextOrFallback(vinResult.cylinders),
        },
        { label: 'საწვავის ტიპი', value: translateFuelType(vinResult.fuelType) },
        { label: 'ძარის ტიპი', value: translateBodyClass(vinResult.bodyClass) },
        { label: 'წამყვანი თვლები', value: translateDriveType(vinResult.driveType) },
        { label: 'ტრანსმისია', value: translateTransmission(vinResult.transmission) },
        ...(vinResult.horsepower
          ? [{ label: 'სიმძლავრე', value: `${vinResult.horsepower} ცხ.ძ.` }]
          : []),
        {
          label: 'ავტომობილის კატეგორია',
          value: translateVinVehicleType(vinResult.vehicleType),
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
          VIN კოდის დეკოდერი
        </h1>
        <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
          შეამოწმეთ 17-ნიშნა საიდენტიფიკაციო ნომერი (VIN) NHTSA vPIC-ის ოფიციალური სერვისით
        </p>
      </div>

      {/* სატესტო VIN მაგალითები */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[#64748B] dark:text-[#9CA3AF]">სატესტო მაგალითები:</span>
        {SAMPLE_VINS.map((sample) => (
          <button
            key={sample.vin}
            type="button"
            onClick={() => {
              setVin(sample.vin);
              setModelYear(sample.year);
              setValidationError('');
            }}
            className="px-2.5 py-1 rounded-md border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] text-[#111827] dark:text-[#F8FAFC] hover:border-[#2563EB] dark:hover:border-[#3B82F6] font-mono"
          >
            {sample.label} ({sample.vin})
          </button>
        ))}
      </div>

      <VinForm
        vin={vin}
        modelYear={modelYear}
        validationError={validationError}
        isLoading={isLoading}
        onVinChange={(val) => {
          setVin(val);
          if (validationError) setValidationError('');
        }}
        onModelYearChange={setModelYear}
        onSubmit={handleSubmit}
        onReset={handleReset}
      />

      {isLoading && <Loader message="VIN კოდი იშიფრება NHTSA vPIC API-ში..." />}

      {apiError && (
        <ErrorMessage
          title="VIN დეკოდირება ვერ შესრულდა"
          description={apiError}
          onRetry={() => runDecode(vin, modelYear)}
        />
      )}

      {vinResult && !isLoading && (
        <div className="space-y-4">
          {vinResult.hasWarning ? (
            <div className="rounded-xl border border-amber-300 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-950/20 p-4 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">
                  NHTSA-მ დააბრუნა გაფრთხილება (ErrorCode: {vinResult.errorCode})
                </p>
                <p className="mt-0.5">{vinResult.errorText}</p>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-emerald-300 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/20 p-4 flex items-center gap-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>VIN კოდი წარმატებით გაიშიფრა (ErrorCode: 0).</span>
            </div>
          )}

          <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0] dark:border-[#2A303A] flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
                ტექნიკური პასპორტის შედეგები —{' '}
                <span className="font-mono text-[#2563EB] dark:text-[#3B82F6]">{vinResult.vin}</span>
              </h2>
              <span className="text-xs text-[#64748B] dark:text-[#9CA3AF]">
                წყარო: NHTSA vPIC
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-x-6 p-5">
              {detailRows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-3 py-2.5 border-b border-[#E2E8F0] dark:border-[#2A303A] text-sm"
                >
                  <span className="text-[#64748B] dark:text-[#9CA3AF]">{row.label}</span>
                  <span className="font-semibold text-[#111827] dark:text-[#F8FAFC] text-right">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-4 flex items-start gap-2.5 text-xs text-[#64748B] dark:text-[#9CA3AF]">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#2563EB] dark:text-[#3B82F6]" />
        <p>
          მნიშვნელოვანი შენიშვნა: VIN დეკოდირება იძლევა მხოლოდ ქარხნულ ტექნიკურ იდენტიფიკაციას (მარკა, მოდელი, ძრავა, ქარხანა) და არ წარმოადგენს ავტომობილის ავარიების, გარბენის, მფლობელების ან დაზიანებების ისტორიას.
        </p>
      </div>
    </div>
  );
}
