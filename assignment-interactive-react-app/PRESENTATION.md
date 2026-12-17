# AUTOX — პრეზენტაციის სცენარი და დემო გეგმა (PRESENTATION.md)

**დრო:** ~6–7 წუთი  
**ავტორი:** გიორგი რუხაია • TBC Tech School • 2026

---

## 1. პრეზენტაციის ტექსტი (5–8 წუთი)

### შესავალი და თემის არჩევა (~45 წმ)
„გამარჯობა! მე ვარ გიორგი რუხაია და წარმოგიდგენთ ჩემს შუალედურ React პროექტს — **AUTOX**, სლოგანით *„აღმოაჩინე. შეადარე. გაიგე მეტი.“*  
ავტომობილების თემატიკა იმიტომ ავირჩიე, რომ საქართველოში ავტომობილის არჩევისას მომხმარებლებს ხშირად უწევთ სხვადასხვა უცხოურ საიტზე ძებნა, ერთეულების (მაგალითად, MPG-ს ლ/100კმ-ში) ხელით გადაყვანა, VIN კოდისა და გაწვევების ცალკე შემოწმება. AUTOX არ არის ყიდვა-გაყიდვის პლატფორმა — ეს არის ქართულენოვანი საინფორმაციო და ანალიტიკური ინსტრუმენტი, რომელიც აერთიანებს კვლევას, შედარებას, ხარჯების კალკულატორს, VIN დეკოდერსა და უსაფრთხოების მონაცემებს.“

### ფუნქციონალი და საჯარო API-ები (~1.5 წთ)
„აპლიკაცია სრულად ეყრდნობა ოთხ რეალურ საჯარო API-ს — არანაირი გამოგონილი მონაცემთა ბაზა არ გვაქვს:
1. **FuelEconomy.gov (EPA)** — კატალოგისთვის: გამოშვების წლები, მარკები, მოდელები, ვერსიები, საწვავის ხარჯი, ელექტრომობილების სვლის მარაგი და CO₂.
2. **NHTSA vPIC** — 17-ნიშნა VIN კოდის დეკოდირებისთვის.
3. **NHTSA Safety Ratings & Recalls** — შეჯახების ვარსკვლავური რეიტინგებისა და ოფიციალური გაწვევების სანახავად.
4. **Wikimedia Commons API** — ავტომობილების რეალური ფოტოებისა და ლიცენზიების მოსაძიებლად.

მონაცემების მიღებისას ვიყენებ `fetch()`-ს `async/await`-ით, `URLSearchParams`-ს, `response.ok` შემოწმებას, მეხსიერების Cache-ს და `AbortController`-ს Race Condition-ების თავიდან ასაცილებლად. ყველა ამერიკული ერთეული (MPG, მილი, გრამი/მილზე) გარდაიქმნება ქართულ სტანდარტებში (`235.214583 / MPG`).“

### კომპონენტური არქიტექტურა და Hooks (~2 წთ)
„პროექტი აწყობილია Vite + React 18 + Tailwind CSS + React Router DOM-ით. კომპონენტები დაყოფილია `pages/`, `components/`, `services/` და `utils/` საქაღალდეებად:
- **useState:** გამოყენებულია საერთო მდგომარეობებისთვის `App.jsx`-ში (`theme`, `favorites`, `comparedVehicles`, `selectedVehicle`), ასევე კატალოგში (`years`, `selectedYear`, `makes`, `selectedMake`, `models`, `vehicles`, `filters`, `sortBy`, `currentPage`) და ფორმებში (`vin`, `fuelConsumption`, `monthlyDistance`).
- **useEffect და Dependency Array:** კატალოგში გვაქვს კასკადური ეფექტები: ცარიელი `[]` საწყისი წლებისთვის, `[selectedYear]` მარკების წამოსაღებად, `[selectedYear, selectedMake]` მოდელებისთვის და `[selectedYear, selectedMake, selectedModel]` კონკრეტული ავტომობილების ჩასატვირთად. `App.jsx`-ში `useEffect` სინქრონიზებს თემას, რჩეულებსა და შედარებას `LocalStorage`-თან.
- **Props:** `VehicleGrid` აწვდის `VehicleCard`-ს ობიექტსა და Callback ფუნქციებს (`onToggleFavorite`, `onCompare`, `onOpenDetails`) Props-ით, შვილობილი კომპონენტი Props-ს პირდაპირ არ ცვლის.
- **Loading & Error State:** ყოველ ასინქრონულ მოთხოვნას აქვს `isLoading` (Skeleton ბარათები და Spinner), `error` (`ErrorMessage` + „ხელახლა ცდა“) და `EmptyState`.“

### მთავარი ინსტრუმენტები: შედარება, VIN და კალკულატორი (~1.5 წთ)
„შედარების სისტემაში (`Compare.jsx`, `CompareTable.jsx`) შესაძლებელია 2 ან 3 ავტომობილის გვერდიგვერდ დაყენება. ის გამოკვეთს განსხვავებებს და თავსებადი ერთეულებით აგებს Recharts დიაგრამებს — ელექტრომობილის კვტ·სთ/100კმ და ბენზინის ლ/100კმ არ ირევა ერთმანეთში.
VIN დეკოდერი (`VinDecoder.jsx`) იყენებს Controlled Input-ს, ავტომატურად აშორებს სივრცეებს, ამოწმებს 17 სიმბოლოსა და `I/O/Q`-ს აკრძალვას, `onSubmit`-ში აჩერებს გვერდის გადატვირთვას `e.preventDefault()`-ით და ამოწმებს NHTSA-ს `ErrorCode` ველს.
კალკულატორი (`CostCalculator.jsx`) ლარში ითვლის დღიურ, კვირეულ, თვიურ და წლიურ ხარჯებს, საშუალებას გვაძლევს კატალოგიდან ან რჩეულებიდან გადმოვიტანოთ ავტომობილი და შევადაროთ ორი ავტომობილის ხარჯი.“

### AI-ს გამოყენება და დასკვნა (~30 წმ)
„AI დამეხმარა კომპონენტური არქიტექტურის დაგეგმვაში, FuelEconomy-სა და NHTSA-ს API პასუხების სტრუქტურის ანალიზში (მაგალითად, ერთელემენტიანი `menuItem` ობიექტისა და `ErrorCode`-ის დაჭერაში), Tailwind-ის Dark/Light სისტემის გამართვასა და Clean Code რეფაქტორინგში. ყველა Hooks და ფუნქცია სრულად გაანალიზებული და გატესტილია. მზად ვარ კითხვებისთვის!“

---

## 2. ეკრანის გაზიარების (Screen Share) დემო თანმიმდევრობა

1. **ბრაუზერში დემო (2.5 წთ):**
   - გახსენი `/` (მთავარი გვერდი): აჩვენე Hero, Dark/Light გადამრთველი, სწრაფი ძიების ფორმა.
   - გადადი `/catalog`-ზე: აირჩიე წელი → მარკა → მოდელი, აჩვენე ფილტრები, დახარისხება და Pagination.
   - დააკლიკე ავტომობილზე → გახსენი `VehicleModal` (აჩვენე Recharts დიაგრამა და NHTSA უსაფრთხოება), დახურე `Escape`-ით.
   - დაამატე 2 ავტომობილი შედარებაში → გახსენი `/compare`, აჩვენე ცხრილი და დიაგრამა.
   - გახსენი `/vin-decoder` → დააჭირე სატესტო VIN-ს, აჩვენე ვალიდაცია (მაგ. I ასოს ჩაწერა) და შემდეგ წარმატებული დეკოდირება.
   - გახსენი `/calculator`, `/ev`, `/statistics` და `/favorites` (გადატვირთე გვერდი F5-ით, რომ გამოჩნდეს LocalStorage-ის შენახვა).

2. **კოდის Walk-through VS Code-ში (3 წთ):**
   - გახსენი `src/App.jsx`: აჩვენე საერთო `useState` (`theme`, `favorites`, `comparedVehicles`) და `LocalStorage`-ის `useEffect`-ები + React Router მარშრუტები.
   - გახსენი `src/services/fuelEconomyApi.js`: აჩვენე `fetchYears`, `fetchMakes`, `normalizeVehicleRecord` (MPG → ლ/100კმ) და `apiCache`.
   - გახსენი `src/pages/Catalog.jsx`: აჩვენე დამოკიდებული `useEffect`-ები `AbortController` Cleanup ფუნქციით, `filter()`, `sort()` და `slice()`.
   - გახსენი `src/components/VehicleCard.jsx`: აჩვენე Props (`vehicle`, `isFavorite`, `onToggleFavorite`, `onCompare`, `onOpenDetails`) და `onClick`.
   - გახსენი `src/pages/VinDecoder.jsx` და `src/components/VinForm.jsx`: აჩვენე Controlled Input, `handleSubmit` (`e.preventDefault()`) და `validateVin`.
