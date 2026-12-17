import { useState } from 'react';
import { ChevronDown, ChevronUp, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function RecallList({ recalls }) {
  const [openId, setOpenId] = useState(null);

  if (!recalls || recalls.length === 0) {
    return (
      <div className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-slate-50 dark:bg-[#14171C] p-5 space-y-2">
        <div className="flex items-center gap-2.5 text-emerald-600 dark:text-emerald-400 font-semibold text-sm">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>ამ მოდელზე NHTSA-ში გაწვევები არ ფიქსირდება.</span>
        </div>
        <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">
          გაითვალისწინეთ: გაწვევების არარსებობა არ ნიშნავს, რომ კონკრეტული ავტომობილი აუცილებლად სრულიად უსაფრთხოა ან ყველა ტექნიკური პრობლემა გამოსწორებულია.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {recalls.map((recall) => {
        const isOpen = openId === recall.id;
        return (
          <div
            key={recall.id}
            className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C] overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : recall.id)}
              aria-expanded={isOpen}
              className="w-full px-4 py-3.5 text-left flex items-start justify-between gap-3 hover:bg-slate-50 dark:hover:bg-[#1B1F26] transition-colors"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
                    კამპანია #{recall.campaignNumber} • {recall.reportDate || 'თარიღი უცნობია'}
                  </p>
                  <h4 className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC] mt-0.5">
                    {recall.component}
                  </h4>
                </div>
              </div>
              {isOpen ? (
                <ChevronUp className="w-4 h-4 text-[#64748B] shrink-0 mt-1" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#64748B] shrink-0 mt-1" />
              )}
            </button>

            {isOpen && (
              <div className="px-4 pb-4 pt-2 border-t border-[#E2E8F0] dark:border-[#2A303A] space-y-2.5 text-xs text-[#64748B] dark:text-[#9CA3AF]">
                {recall.manufacturer && (
                  <p>
                    <strong className="text-[#111827] dark:text-[#F8FAFC]">მწარმოებელი:</strong>{' '}
                    {recall.manufacturer}
                  </p>
                )}
                {recall.summary && (
                  <div>
                    <strong className="text-[#111827] dark:text-[#F8FAFC] block mb-0.5">
                      პრობლემის აღწერა:
                    </strong>
                    <p className="leading-relaxed">{recall.summary}</p>
                  </div>
                )}
                {recall.consequence && (
                  <div>
                    <strong className="text-[#111827] dark:text-[#F8FAFC] block mb-0.5">
                      შესაძლო შედეგი:
                    </strong>
                    <p className="leading-relaxed">{recall.consequence}</p>
                  </div>
                )}
                {recall.remedy && (
                  <div>
                    <strong className="text-[#111827] dark:text-[#F8FAFC] block mb-0.5">
                      მწარმოებლის გამოსწორების გზა:
                    </strong>
                    <p className="leading-relaxed">{recall.remedy}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
