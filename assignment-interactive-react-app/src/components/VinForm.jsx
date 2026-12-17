import { Search, RotateCcw, ShieldCheck } from 'lucide-react';
import { cleanVinInput } from '../services/vinApi';

export default function VinForm({
  vin,
  modelYear,
  validationError,
  isLoading,
  onVinChange,
  onModelYearChange,
  onSubmit,
  onReset,
}) {
  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-5 sm:p-6 space-y-4"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <label
            htmlFor="vin-input"
            className="block text-xs font-semibold text-[#111827] dark:text-[#F8FAFC] mb-1.5"
          >
            VIN კოდი (17 სიმბოლო)
          </label>
          <input
            id="vin-input"
            type="text"
            value={vin}
            maxLength={17}
            onChange={(e) => onVinChange(cleanVinInput(e.target.value))}
            placeholder="მაგ: 1HGCM82633A004352"
            aria-invalid={Boolean(validationError)}
            className={`w-full px-3.5 py-2.5 rounded-lg border text-sm font-mono tracking-wider bg-white dark:bg-[#14171C] text-[#111827] dark:text-[#F8FAFC] ${
              validationError
                ? 'border-rose-500 focus:border-rose-500'
                : 'border-[#E2E8F0] dark:border-[#2A303A] focus:border-[#2563EB] dark:focus:border-[#3B82F6]'
            }`}
          />
          <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] mt-1">
            აკრეფისას სიმბოლოები ავტომატურად გადადის დიდ ასოებში. დაუშვებელია I, O და Q ასოები.
          </p>
        </div>

        <div>
          <label
            htmlFor="vin-year-input"
            className="block text-xs font-semibold text-[#111827] dark:text-[#F8FAFC] mb-1.5"
          >
            გამოშვების წელი (არასავალდებულო)
          </label>
          <input
            id="vin-year-input"
            type="number"
            min="1980"
            max="2027"
            value={modelYear}
            onChange={(e) => onModelYearChange(e.target.value)}
            placeholder="მაგ: 2020"
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] text-sm text-[#111827] dark:text-[#F8FAFC]"
          />
        </div>
      </div>

      {validationError && (
        <p role="alert" className="text-xs font-medium text-rose-500">
          {validationError}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] dark:bg-[#3B82F6] hover:opacity-90 text-white text-sm font-semibold transition-opacity disabled:opacity-60"
        >
          <Search className="w-4 h-4" />
          {isLoading ? 'მოწმდება...' : 'შემოწმება'}
        </button>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E2E8F0] dark:border-[#2A303A] bg-slate-50 dark:bg-[#14171C] text-sm font-medium text-[#111827] dark:text-[#F8FAFC] hover:border-[#2563EB] dark:hover:border-[#3B82F6]"
        >
          <RotateCcw className="w-4 h-4" />
          გასუფთავება
        </button>

        <span className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] inline-flex items-center gap-1.5 ml-auto">
          <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#3B82F6]" />
          მოთხოვნა იგზავნება NHTSA vPIC-ის საჯარო სერვისში (არ ინახება LocalStorage-ში).
        </span>
      </div>
    </form>
  );
}
