# AUTOX — კოდის სასწავლო დოკუმენტაცია (EXPLANATION.md)

ეს დოკუმენტი განკუთვნილია AUTOX პროექტის არქიტექტურისა და React-ის საფუძვლების სიღრმისეული გააზრებისთვის. თითოეული თემა დაკავშირებულია უშუალოდ ჩვენს კოდთან (`assignment-interactive-react-app/src/`).

---

## 1. რა არის React?
React არის JavaScript ბიბლიოთეკა მომხმარებლის ინტერფეისების (UI) ასაწყობად კომპონენტების მეშვეობით. State-ის შეცვლისას React ავტომატურად განაახლებს DOM-ის მხოლოდ შეცვლილ ნაწილს.
- **მაგალითი კოდში:** `src/main.jsx`-ში `ReactDOM.createRoot(document.getElementById('root')).render(...)` ამაგრებს მთელ `App` კომპონენტს HTML გვერდზე.

## 2. რა არის JSX?
JSX (JavaScript XML) არის სინტაქსური გაფართოება, რომელიც გვაძლევს საშუალებას JavaScript ფაილში HTML-ის მსგავსი მარკაპი დავწეროთ და შიგნით `{}` ფრჩხილებით ჩავსვათ დინამიკური ცვლადები.
- **მაგალითი კოდში:** `src/components/VehicleCard.jsx`-ში `<h3>{vehicle.model}</h3>` აჩვენებს API-დან მიღებულ მოდელს.

## 3. რა არის Component?
კომპონენტი არის დამოუკიდებელი, მრავალჯერადად გამოყენებადი UI ბლოკი (JavaScript ფუნქცია, რომელიც აბრუნებს JSX-ს).
- **მაგალითი კოდში:** `src/components/VehicleCard.jsx` — ერთი ფუნქცია `VehicleCard`, რომელიც ერთხელ დაიწერა და გამოიყენება `Home`, `Catalog` და `Favorites` გვერდებზე `VehicleGrid.jsx`-ის გავლით.

## 4. რა არის API?
API (Application Programming Interface) არის შუამავალი ინტერფეისი, რომლის საშუალებითაც ჩვენი React აპლიკაცია ითხოვს რეალურ მონაცემებს სხვა სერვერებისგან.
- **მაგალითი კოდში:** `src/services/fuelEconomyApi.js` უკავშირდება FuelEconomy.gov სერვერს ავტომობილების მონაცემების მისაღებად.

## 5. რა არის REST API?
REST API არის ვებ-არქიტექტურული სტილი, სადაც მონაცემებთან წვდომა ხდება სტანდარტული HTTP მეთოდებით (`GET`, `POST`...) კონკრეტულ URL მისამართებზე.
- **მაგალითი კოდში:** `src/services/vinApi.js` აგზავნის HTTP `GET` მოთხოვნას `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/{VIN}?format=json`.

## 6. რა არის Endpoint?
Endpoint არის API-ის კონკრეტული URL მისამართი, რომელიც ასრულებს ერთ კონკრეტულ ამოცანას.
- **მაგალითი კოდში:** `src/services/fuelEconomyApi.js`-ში `/vehicle/menu/year` აბრუნებს წლებს, ხოლო `/vehicle/{id}` — კონკრეტული ავტომობილის დეტალებს.

## 7. რა არის HTTP GET Request?
HTTP `GET` მოთხოვნა გამოიყენება სერვერიდან მონაცემების წასაკითხად (შეცვლის გარეშე).
- **მაგალითი კოდში:** `src/services/fuelEconomyApi.js`-ში `fetchFuelEconomyJson` იძახებს `fetch(url, { method: 'GET', headers: { Accept: 'application/json' }, signal })`.

## 8. რა არის JSON და XML?
JSON (JavaScript Object Notation) არის მსუბუქი ტექსტური ფორმატი `{ key: value }` წყვილებით, ხოლო XML იყენებს ტეგებს (`<vehicle><make>BMW</make></vehicle>`). FuelEconomy.gov აბრუნებს JSON-ს `Accept: application/json` ჰედერით, თუმცა ჩვენს სერვისში XML fallback-იც არის გათვალისწინებული.
- **მაგალითი კოდში:** `src/services/fuelEconomyApi.js`-ში `parseXmlFallback(xmlText)` ამუშავებს XML-ს `DOMParser`-ით, თუ პასუხი `<`-ით იწყება, სხვა შემთხვევაში სრულდება `JSON.parse(text)`.

## 9. რატომ ვიყენებთ FuelEconomy.gov API-ს?
ეს არის აშშ-ის ოფიციალური საჯარო API (EPA), რომელიც უფასოდ გვაძლევს ათასობით ავტომობილის წლებს, მარკებს, მოდელებს, საწვავის ხარჯს, ელექტრომობილების სვლის მარაგსა და CO₂ მონაცემებს.
- **მაგალითი კოდში:** `src/services/fuelEconomyApi.js` (`fetchYears`, `fetchMakes`, `fetchModels`, `fetchOptions`, `fetchVehicleById`).

## 10. რატომ ვიყენებთ NHTSA vPIC API-ს?
NHTSA vPIC API საშუალებას გვაძლევს 17-ნიშნა VIN კოდის მიხედვით გავიგოთ ავტომობილის მწარმოებელი, ქარხანა, ძრავა და ტექნიკური კატეგორია.
- **მაგალითი კოდში:** `src/services/vinApi.js`-ში `decodeVin({ vin, modelYear, signal })`.

## 11. რატომ ვიყენებთ NHTSA Safety API-ს?
ეს API გვაწვდის შეჯახების უსაფრთხოების ვარსკვლავურ შეფასებებს და მწარმოებლის ოფიციალურ გაწვევებს (Recalls).
- **მაგალითი კოდში:** `src/services/safetyApi.js`-ში `fetchSafetyRatings` და `fetchRecalls`, რომლებიც გამოიყენება `src/pages/Safety.jsx`-სა და `src/components/VehicleSpecs.jsx`-ში.

## 12. როგორ მუშაობს Wikimedia Commons API?
MediaWiki API-ის მეშვეობით ვგზავნით `generator=search` მოთხოვნას ფაილების სახელთსივრცეში (`gsrnamespace=6`) და `prop=imageinfo`-ით ვიღებთ სურათის URL-ს, ლიცენზიასა და ავტორს. აუცილებელია `origin=*` პარამეტრი CORS-ისთვის.
- **მაგალითი კოდში:** `src/services/imageApi.js`-ში `fetchVehicleImage({ make, model, year, signal })`.

## 13. როგორ მუშაობს fetch()?
`fetch()` არის ბრაუზერის ჩაშენებული ასინქრონული ფუნქცია, რომელიც აბრუნებს `Promise`-ს `Response` ობიექტით.
- **მაგალითი კოდში:** `src/services/vinApi.js`-ში `const response = await fetch(url, { method: 'GET', signal });`.

## 14. რას აკეთებს response.ok?
`fetch()` ქსელის შეცდომის გარდა HTTP 404 ან 500 სტატუსზე Exception-ს არ ისვრის! `response.ok` არის `true` მხოლოდ მაშინ, როცა სტატუსი 200–299 დიაპაზონშია.
- **მაგალითი კოდში:** `src/services/fuelEconomyApi.js`-ში `if (!response.ok) { ... throw new Error(...) }`.

## 15. როგორ მუშაობს async/await?
`async` ფუნქციაში `await` აჩერებს ფუნქციის შიდა შესრულებას მანამ, სანამ Promise არ დასრულდება, რაც ასინქრონულ კოდს სინქრონულივით წაკითხვადს ხდის.
- **მაგალითი კოდში:** `src/pages/Catalog.jsx`-ში `loadVehicles` ფუნქცია ელოდება `await fetchVehiclesForSelection(...)`-ს.

## 16. რას აკეთებს try/catch/finally?
`try` ბლოკში ვწერთ მოთხოვნას, `catch` იჭერს შეცდომებს (მაგ. ინტერნეტის გათიშვა), ხოლო `finally` სრულდება ნებისმიერ შემთხვევაში — სწორედ იქ ვრთავთ `setIsLoading(false)`-ს.
- **მაგალითი კოდში:** `src/pages/VinDecoder.jsx`-ში `runDecode` ფუნქცია იყენებს `try / catch / finally`-ს Loading და Error State-ების სამართავად.

## 17. რა არის useState?
`useState` არის React Hook, რომელიც კომპონენტს აძლევს მეხსიერებას (State). მისი განახლების ფუნქციის (`set...`) გამოძახება იწვევს კომპონენტის ხელახალ რენდერს.
- **მაგალითი კოდში:** `src/pages/Catalog.jsx`-ში `const [selectedYear, setSelectedYear] = useState(...)` ინახავს არჩეულ წელს.

## 18. რა არის useEffect?
`useEffect` არის Hook გვერდითი ეფექტებისთვის (API მოთხოვნები, LocalStorage, Event Listeners), რომლებიც უშუალოდ რენდერის გარეთ უნდა შესრულდეს.
- **მაგალითი კოდში:** `src/App.jsx`-ში `useEffect(() => { setStoredJson(STORAGE_KEYS.FAVORITES, favorites); }, [favorites]);`.

## 19. რა არის Dependency Array?
ეს არის `useEffect`-ის მეორე არგუმენტი `[...]`, რომელიც განსაზღვრავს, როდის გაეშვას ეფექტი:
1. **ცარიელი მასივი `[]`:** ეშვება მხოლოდ ერთხელ — კომპონენტის პირველი ჩატვირთვისას (Mount). მაგ: `Catalog.jsx`-ში წლების ჩატვირთვა.
2. **კონკრეტული დამოკიდებულებები `[selectedYear, selectedMake]`:** ეშვება Mount-ზე და ყოველ ჯერზე, როცა ჩამოთვლილი ცვლადებიდან რომელიმე შეიცვლება. მაგ: `Catalog.jsx`-ში მოდელების განახლება.
3. **მასივის გარეშე:** ეშვება ყოველ რენდერზე (საშიშია Infinite Loop-ის გამო, თუ შიგნით State იცვლება — ჩვენს პროექტში არ ვიყენებთ).

## 20. რა არის Cleanup Function?
ეს არის ფუნქცია, რომელსაც `useEffect` აბრუნებს (`return () => { ... }`). ის ეშვება კომპონენტის წაშლისას (Unmount) ან ეფექტის ხელახლა გაშვებამდე.
- **მაგალითი კოდში:** `src/components/VehicleModal.jsx`-ში `return () => { document.removeEventListener('keydown', handleKeyDown); ... }` შლის Escape ღილაკის მსმენელს.

## 21. რა არის AbortController?
`AbortController` გვაძლევს საშუალებას გავაუქმოთ მიმდინარე `fetch()` მოთხოვნა `controller.abort()`-ით, როდესაც მომხმარებელი სწრაფად ცვლის ფილტრს ან ხურავს გვერდს.
- **მაგალითი კოდში:** `src/pages/Catalog.jsx`-ში ყოველი `useEffect` ქმნის `const controller = new AbortController()` და Cleanup-ში იძახებს `controller.abort()`.

## 22. რა არის Props?
Props (Properties) არის მშობელი კომპონენტიდან შვილ კომპონენტში გადაცემული მონაცემები და ფუნქციები. შვილობილ კომპონენტში Props-ის პირდაპირი შეცვლა აკრძალულია (Read-only).
- **მაგალითი კოდში:** `src/components/VehicleGrid.jsx` გადასცემს `VehicleCard`-ს Props-ებს: `vehicle`, `isFavorite`, `isCompared`, `onToggleFavorite`, `onCompare`, `onOpenDetails`.

## 23. რა არის Controlled Input?
Controlled Input არის ფორმის ველი, რომლის `value` პირდაპირ მიბმულია React State-ზე და განახლდება `onChange` ივენთით.
- **მაგალითი კოდში:** `src/components/VinForm.jsx`-ში `value={vin}` და `onChange={(e) => onVinChange(cleanVinInput(e.target.value))}`.

## 24. რას აკეთებს e.preventDefault()?
ფორმის გაგზავნისას ბრაუზერი სტანდარტულად გადატვირთავს გვერდს. `e.preventDefault()` აჩერებს ამ ქცევას, რათა SPA აპლიკაციამ State არ დაკარგოს და JavaScript-ით დაამუშაოს მოთხოვნა.
- **მაგალითი კოდში:** `src/pages/VinDecoder.jsx`-ში `handleSubmit` ფუნქცია იწყება `e.preventDefault()`-ით.

## 25. როგორ მუშაობს onChange?
`onChange` ივენთი ირთვება ყოველთვის, როცა მომხმარებელი შეცვლის `<input>`-ის ან `<select>`-ის მნიშვნელობას.
- **მაგალითი კოდში:** `src/components/SearchBar.jsx`-ში `onChange={(e) => onChange(e.target.value)}`.

## 26. როგორ მუშაობს onSubmit?
`onSubmit` ივენთი ეშვება ფორმის გაგზავნისას (ღილაკზე დაჭერით ან Enter-ით).
- **მაგალითი კოდში:** `src/components/Hero.jsx`-ში `<form onSubmit={handleQuickSearch}>`.

## 27. როგორ მუშაობს onClick?
`onClick` ამუშავებს ღილაკზე ან ინტერაქტიულ ელემენტზე დაწკაპუნებას.
- **მაგალითი კოდში:** `src/components/VehicleCard.jsx`-ში `onClick={() => onToggleFavorite(vehicle)}`.

## 28. როგორ მუშაობს Conditional Rendering?
პირობის მიხედვით სხვადასხვა JSX-ის ჩვენება (`? :`, `&&` ან ადრეული `if (...) return ...`).
- **მაგალითი კოდში:** `src/pages/Catalog.jsx` პირობითად აჩვენებს `Loader`-ს ჩატვირთვისას, `ErrorMessage`-ს შეცდომისას, `EmptyState`-ს ცარიელი შედეგისას და `VehicleGrid`-ს მონაცემების არსებობისას.

## 29. როგორ მუშაობს map()?
`Array.prototype.map()` მასივის თითოეულ ელემენტს გარდაქმნის JSX კომპონენტად. თითოეულ ელემენტს უნდა ჰქონდეს უნიკალური `key`.
- **მაგალითი კოდში:** `src/components/VehicleGrid.jsx`-ში `vehicles.map((vehicle) => <VehicleCard key={vehicle.id} ... />)`.

## 30. როგორ მუშაობს filter()?
`filter()` ქმნის ახალ მასივს მხოლოდ იმ ელემენტებით, რომლებიც აკმაყოფილებენ პირობას, ორიგინალი მასივის შეცვლის გარეშე.
- **მაგალითი კოდში:** `src/pages/Catalog.jsx`-ში `filteredVehicles = vehicles.filter(...)` ფილტრავს საძიებო ტექსტის, საწვავის, ძრავისა და ტრანსმისიის მიხედვით.

## 31. როგორ მუშაობს sort()?
`sort()` ახარისხებს მასივს შედარების ფუნქციით. რადგან `sort()` ცვლის ორიგინალ მასივს, React-ში ჯერ ასლს ვაკეთებთ (`[...filteredVehicles].sort(...)`).
- **მაგალითი კოდში:** `src/pages/Catalog.jsx`-ში `sortedVehicles` ახარისხებს ანბანის, წლის, მოხმარებისა და ძრავის მოცულობის მიხედვით.

## 32. როგორ მუშაობს slice()?
`slice(start, end)` იღებს მასივის ქვესიმრავლეს ორიგინალის შეცვლის გარეშე — იდეალურია Pagination-ისთვის.
- **მაგალითი კოდში:** `src/pages/Catalog.jsx`-ში `sortedVehicles.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE)`.

## 33. რა არის LocalStorage?
LocalStorage არის ბრაუზერის მუდმივი მეხსიერება (`key -> string`), რომელიც ინახავს მონაცემებს გვერდის გადატვირთვის შემდეგაც.
- **მაგალითი კოდში:** `src/utils/storage.js`-ში `getStoredJson` და `setStoredJson` ინახავენ თემას (`autox_theme`), რჩეულებს (`autox_favorites`) და შედარებას (`autox_compared`) `try/catch` დაცვით.

## 34. როგორ მუშაობს React Router?
`react-router-dom` საშუალებას გვაძლევს ერთგვერდიან აპლიკაციაში (SPA) შევცვალოთ URL და გვერდები გვერდის გადატვირთვის გარეშე.
- **მაგალითი კოდში:** `src/App.jsx` იყენებს `<BrowserRouter>`, `<Routes>` და `<Route path="/vehicles/:id" element={<VehicleDetails ... />} />`.

## 35. როგორ მუშაობს Tailwind CSS?
Tailwind CSS არის Utility-first CSS ფრეიმვორკი, სადაც სტილებს ვწერთ პირდაპირ კლასებით (`flex`, `rounded-xl`, `dark:bg-[#1B1F26]`).
- **მაგალითი კოდში:** `tailwind.config.js`-ში ჩართულია `darkMode: 'class'` და `Noto Sans Georgian` ფონტი.

## 36. რა არის CORS?
CORS (Cross-Origin Resource Sharing) არის ბრაუზერის უსაფრთხოების მექანიზმი, რომელიც აკონტროლებს სხვა დომენიდან (მაგ. `fueleconomy.gov`) მონაცემების წამოღებას. ჩვენ მიერ გამოყენებული ოთხივე API აბრუნებს საჭირო `Access-Control-Allow-Origin` ჰედერებს (Wikimedia-სთვის საჭიროა `origin=*`).

## 37. რა არის Race Condition?
როდესაც მომხმარებელი სწრაფად ცვლის ფილტრს (მაგ. 2024 -> 2020), ძველი მოთხოვნა შეიძლება ახალზე გვიან დაბრუნდეს და ეკრანზე ძველი შედეგი დააწეროს. ამის თავიდან ასაცილებლად ვიყენებთ `AbortController`-ს `useEffect` Cleanup-ში.

## 38. როგორ მუშაობს Pagination?
დიდი სიის ნაწილებად (გვერდებად) დაყოფა. ჩვენთან თითო გვერდზე მაქსიმუმ 12 ბარათია (`ITEMS_PER_PAGE = 12`). ფილტრის შეცვლისას `setCurrentPage(1)` აბრუნებს მომხმარებელს პირველ გვერდზე.
- **მაგალითი კოდში:** `src/pages/Catalog.jsx` და `src/components/Pagination.jsx`.

## 39. როგორ მუშაობს საწვავის კალკულატორი?
კალკულატორი იღებს მანძილს, 100 კმ-ზე მოხმარებასა და 1 ერთეულის ფასს ლარში, ამოწმებს `sanitizeNonNegative` ფუნქციით უარყოფით რიცხვებზე და ითვლის დღიურ, კვირეულ, თვიურ და წლიურ ხარჯებს.
- **მაგალითი კოდში:** `src/utils/calculations.js`-ში `calculateEnergyCosts` და `src/components/CostCalculator.jsx`.

## 40. როგორ არის დაკავშირებული ერთმანეთთან ჩვენი კომპონენტები?
საერთო State (`theme`, `favorites`, `comparedVehicles`, `selectedVehicle`, `sessionVehicles`) მდებარეობს `src/App.jsx`-ში (Lifting State Up) და გადაეცემა გვერდებს (`Home`, `Catalog`, `Compare`, `Favorites`, `ElectricVehicles`, `Statistics`, `Calculator`) Props-ის მეშვეობით. გვერდები თავის მხრივ იყენებენ UI კომპონენტებს (`VehicleGrid`, `VehicleCard`, `FilterPanel`, `VehicleModal`).
