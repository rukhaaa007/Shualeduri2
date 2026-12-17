import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-[#E2E8F0] dark:border-[#2A303A] bg-white dark:bg-[#14171C]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="flex items-center justify-center w-7 h-7 rounded-md bg-[#2563EB] dark:bg-[#3B82F6] text-white font-bold text-sm">
                A
              </span>
              <span className="font-extrabold text-base tracking-wider text-[#111827] dark:text-[#F8FAFC]">
                AUTOX
              </span>
            </div>
            <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] leading-relaxed">
              აღმოაჩინე. შეადარე. გაიგე მეტი. ქართულენოვანი საინფორმაციო საავტომობილო პლატფორმა კვლევისა და ტექნიკური ანალიზისთვის.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111827] dark:text-[#F8FAFC] mb-3">
              პლატფორმა
            </h3>
            <ul className="space-y-2 text-sm text-[#64748B] dark:text-[#9CA3AF]">
              <li>
                <Link to="/catalog" className="hover:text-[#2563EB] dark:hover:text-[#3B82F6] transition-colors">
                  ავტომობილების კატალოგი
                </Link>
              </li>
              <li>
                <Link to="/compare" className="hover:text-[#2563EB] dark:hover:text-[#3B82F6] transition-colors">
                  ავტომობილების შედარება
                </Link>
              </li>
              <li>
                <Link to="/vin-decoder" className="hover:text-[#2563EB] dark:hover:text-[#3B82F6] transition-colors">
                  VIN კოდის დეკოდერი
                </Link>
              </li>
              <li>
                <Link to="/calculator" className="hover:text-[#2563EB] dark:hover:text-[#3B82F6] transition-colors">
                  ხარჯების კალკულატორი
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#2563EB] dark:hover:text-[#3B82F6] transition-colors">
                  პროექტის შესახებ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111827] dark:text-[#F8FAFC] mb-3">
              საჯარო მონაცემთა წყაროები
            </h3>
            <ul className="space-y-2 text-sm text-[#64748B] dark:text-[#9CA3AF]">
              <li>
                <a
                  href="https://www.fueleconomy.gov/feg/ws/"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#2563EB] dark:hover:text-[#3B82F6] transition-colors"
                >
                  FuelEconomy.gov (EPA)
                </a>
              </li>
              <li>
                <a
                  href="https://vpic.nhtsa.dot.gov/api/"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#2563EB] dark:hover:text-[#3B82F6] transition-colors"
                >
                  NHTSA vPIC VIN API
                </a>
              </li>
              <li>
                <a
                  href="https://www.nhtsa.gov/nhtsa-datasets-and-apis"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#2563EB] dark:hover:text-[#3B82F6] transition-colors"
                >
                  NHTSA Safety &amp; Recalls
                </a>
              </li>
              <li>
                <a
                  href="https://commons.wikimedia.org/wiki/Commons:API"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#2563EB] dark:hover:text-[#3B82F6] transition-colors"
                >
                  Wikimedia Commons API
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#E2E8F0] dark:border-[#2A303A] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B] dark:text-[#9CA3AF]">
          <p>
            AUTOX — დამოუკიდებელი საგანმანათლებლო პროექტი. მონაცემები მიღებულია საჯარო წყაროებიდან.
          </p>
          <p>გიორგი რუხაია • TBC Tech School • 2026</p>
        </div>
      </div>
    </footer>
  );
}
