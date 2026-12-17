import { Star, ShieldAlert } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { MISSING_VALUE_TEXT } from '../utils/translations';

function StarRow({ label, rating }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 border-b border-[#E2E8F0] dark:border-[#2A303A] last:border-b-0">
      <span className="text-xs sm:text-sm text-[#64748B] dark:text-[#9CA3AF]">{label}</span>
      {rating ? (
        <div className="flex items-center gap-1" aria-label={`${rating} 5-დან`}>
          {[1, 2, 3, 4, 5].map((num) => (
            <Star
              key={num}
              className={`w-4 h-4 ${
                num <= rating
                  ? 'text-amber-500 fill-amber-500'
                  : 'text-slate-300 dark:text-slate-600'
              }`}
            />
          ))}
          <span className="ml-1.5 text-xs font-bold text-[#111827] dark:text-[#F8FAFC]">
            {rating}/5
          </span>
        </div>
      ) : (
        <span className="text-xs text-[#64748B] dark:text-[#9CA3AF]">
          {MISSING_VALUE_TEXT}
        </span>
      )}
    </div>
  );
}

export default function SafetyRating({ ratings, isDark }) {
  if (!ratings || ratings.length === 0) {
    return (
      <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-slate-50 dark:bg-[#14171C] p-5 text-sm text-[#64748B] dark:text-[#9CA3AF] flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <p className="font-medium text-[#111827] dark:text-[#F8FAFC]">
            {MISSING_VALUE_TEXT}
          </p>
          <p className="text-xs mt-1">
            ამ კონკრეტული მოდელის ან გამოშვების წლისთვის NHTSA-ს უსაფრთხოების რეიტინგი ვერ მოიძებნა.
          </p>
        </div>
      </div>
    );
  }

  const primary = ratings[0];
  const chartData = [
    { name: 'საერთო', score: primary.overallRating },
    { name: 'წინა შეჯახება', score: primary.frontCrashRating },
    { name: 'გვერდითი შეჯახება', score: primary.sideCrashRating },
    { name: 'გადაბრუნება', score: primary.rolloverRating },
  ].filter((d) => d.score !== null);

  return (
    <div className="space-y-4">
      {ratings.map((item) => (
        <div
          key={item.vehicleId}
          className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-2 border-b border-[#E2E8F0] dark:border-[#2A303A]">
            <h4 className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC]">
              {item.description}
            </h4>
            <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1B1F26] text-[#64748B] dark:text-[#9CA3AF]">
              NHTSA ID: {item.vehicleId}
            </span>
          </div>

          <StarRow label="საერთო უსაფრთხოების შეფასება" rating={item.overallRating} />
          <StarRow label="წინა შეჯახების შეფასება" rating={item.frontCrashRating} />
          <StarRow label="გვერდითი შეჯახების შეფასება" rating={item.sideCrashRating} />
          <StarRow label="გადაბრუნების შეფასება" rating={item.rolloverRating} />
        </div>
      ))}

      {chartData.length > 0 && (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] p-4">
          <p className="text-xs font-semibold text-[#64748B] dark:text-[#9CA3AF] mb-3">
            უსაფრთხოების კატეგორიების დიაგრამა (მაქს. 5 ვარსკვლავი • წყარო: NHTSA)
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -16, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#2A303A' : '#E2E8F0'} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: isDark ? '#9CA3AF' : '#64748B', fontSize: 11 }}
                />
                <YAxis
                  domain={[0, 5]}
                  ticks={[1, 2, 3, 4, 5]}
                  tick={{ fill: isDark ? '#9CA3AF' : '#64748B', fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#1B1F26' : '#FFFFFF',
                    borderColor: isDark ? '#2A303A' : '#E2E8F0',
                    color: isDark ? '#F8FAFC' : '#111827',
                    fontSize: '12px',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="score" name="შეფასება" fill={isDark ? '#3B82F6' : '#2563EB'} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
