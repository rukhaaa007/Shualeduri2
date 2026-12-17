import { ExternalLink } from 'lucide-react';

const APIS = [
  {
    name: 'FuelEconomy.gov (EPA)',
    desc: 'ავტომობილების გამოშვების წლები, მარკები, მოდელები, საწვავის მოხმარება, ელექტრომობილების სვლის მარაგი და CO₂ მონაცემები.',
    url: 'https://www.fueleconomy.gov/feg/ws/',
  },
  {
    name: 'NHTSA vPIC API',
    desc: '17-სიმბოლოიანი VIN კოდის დეკოდირება და ქარხნული ტექნიკური მახასიათებლების იდენტიფიკაცია.',
    url: 'https://vpic.nhtsa.dot.gov/api/',
  },
  {
    name: 'NHTSA Safety Ratings & Recalls',
    desc: 'შეჯახების უსაფრთხოების ვარსკვლავური შეფასებები და მწარმოებლის ოფიციალური გაწვევები.',
    url: 'https://www.nhtsa.gov/nhtsa-datasets-and-apis',
  },
  {
    name: 'Wikimedia Commons API',
    desc: 'ავტომობილების ფოტოებისა და ღია ლიცენზიების (Creative Commons) მოძიება.',
    url: 'https://www.mediawiki.org/wiki/API:Main_page',
  },
];

export default function About() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
          პროექტის შესახებ
        </h1>
        <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
          AUTOX — აღმოაჩინე. შეადარე. გაიგე მეტი.
        </p>
      </div>

      <section className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-6 space-y-3">
        <h2 className="text-lg font-bold text-[#111827] dark:text-[#F8FAFC]">რა არის AUTOX?</h2>
        <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] leading-relaxed">
          AUTOX არის ქართულენოვანი საავტომობილო საინფორმაციო პლატფორმა, რომელიც შექმნილია TBC Tech School-ის „Full Stack Development with AI Assistance“ კურსის შუალედური პროექტის („Interactive React App“) ფარგლებში. მისი მიზანია ავტომობილების ტექნიკური მახასიათებლების შესწავლა, ერთმანეთთან შედარება, VIN კოდით იდენტიფიკაცია და ხარჯების გამოთვლა რეალურ საჯარო მონაცემებზე დაყრდნობით.
        </p>
      </section>

      <section className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-6 space-y-3">
        <h2 className="text-lg font-bold text-[#111827] dark:text-[#F8FAFC]">გამოყენებული ტექნოლოგიები</h2>
        <div className="flex flex-wrap gap-2">
          {[
            'React 18',
            'JavaScript ES6+',
            'Vite',
            'Tailwind CSS',
            'React Router DOM',
            'Fetch API',
            'Recharts',
            'Lucide React',
            'LocalStorage',
          ].map((tech) => (
            <span
              key={tech}
              className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-[#14171C] border border-[#E2E8F0] dark:border-[#2A303A] text-xs font-semibold text-[#111827] dark:text-[#F8FAFC]"
            >
              {tech}
            </span>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#111827] dark:text-[#F8FAFC]">
          მონაცემთა წყაროები და შეზღუდვები
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {APIS.map((api) => (
            <div
              key={api.name}
              className="p-4 rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-slate-50 dark:bg-[#14171C] space-y-1.5"
            >
              <a
                href={api.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2563EB] dark:text-[#3B82F6] hover:underline"
              >
                {api.name}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] leading-relaxed">
                {api.desc}
              </p>
            </div>
          ))}
        </div>
        <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] leading-relaxed pt-2">
          შეზღუდვები: FuelEconomy.gov და NHTSA ძირითადად ასახავს აშშ-ის ბაზარზე წარმოდგენილ ავტომობილებს; საწვავის ხარჯი გადაყვანილია ამერიკული MPG-დან ლიტრებში/100კმ-ზე (235.214583 / MPG), ხოლო VIN დეკოდერი აჩვენებს მხოლოდ ქარხნულ ტექნიკურ ინფორმაციას და არა ავტომობილის ავარიების ან გარბენის ისტორიას.
        </p>
      </section>

      <section className="rounded-xl border border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#1B1F26] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
        <div>
          <p className="font-bold text-[#111827] dark:text-[#F8FAFC]">ავტორი: გიორგი რუხაია</p>
          <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">
            TBC Tech School • Full Stack Development with AI Assistance
          </p>
        </div>
        <span className="px-3 py-1 rounded-lg bg-[#2563EB]/10 dark:bg-[#3B82F6]/15 text-[#2563EB] dark:text-[#3B82F6] text-xs font-bold self-start sm:self-auto">
          2026
        </span>
      </section>
    </div>
  );
}
