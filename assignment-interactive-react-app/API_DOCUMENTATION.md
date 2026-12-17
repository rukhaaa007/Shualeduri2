# AUTOX — API დოკუმენტაცია (API_DOCUMENTATION.md)

## მონაცემთა მოძრაობის არქიტექტურული სქემა

```text
მომხმარებლის მოქმედება (ფილტრის არჩევა / ფორმის Submit / გვერდის გახსნა)
   ↓
React State-ის განახლება (მაგ: selectedYear, vin, vehicleId)
   ↓
useEffect (Dependency Array-ით) ან Event Handler (handleSubmit)
   ↓
API Service (src/services/*.js + AbortController + Cache)
   ↓
HTTP GET Request (fetch + URLSearchParams + encodeURIComponent)
   ↓
API Response (HTTP Status check: response.ok + JSON/XML Parsing)
   ↓
მონაცემების ნორმალიზაცია და გარდაქმნა (L/100km, km, g/km, ka-GE)
   ↓
React State-ის განახლება (setVehicles / setVinResult / setRatings)
   ↓
React-ის ხელახალი რენდერი (UI განახლდება)
```

---

## 1. FuelEconomy.gov Web Services API

- **სრული დასახელება:** FuelEconomy.gov Vehicle Data Web Services
- **მმართველი ორგანიზაცია:** აშშ-ის გარემოს დაცვის სააგენტო (EPA) და ენერგეტიკის დეპარტამენტი (DOE)
- **დანიშნულება AUTOX-ში:** გამოშვების წლების, მარკების, მოდელების, ვერსიების, საწვავის ხარჯის, ელექტრომობილის სვლის მარაგის, დატენვის დროისა და CO₂ გამონაბოლქვის მიღება.
- **ოფიციალური დოკუმენტაცია:** https://www.fueleconomy.gov/feg/ws/
- **HTTP მეთოდი:** `GET` (`Accept: application/json`)
- **გამოყენებული Endpoint-ები:**
  1. `https://www.fueleconomy.gov/ws/rest/vehicle/menu/year`
  2. `https://www.fueleconomy.gov/ws/rest/vehicle/menu/make?year={year}`
  3. `https://www.fueleconomy.gov/ws/rest/vehicle/menu/model?year={year}&make={make}`
  4. `https://www.fueleconomy.gov/ws/rest/vehicle/menu/options?year={year}&make={make}&model={model}`
  5. `https://www.fueleconomy.gov/ws/rest/vehicle/{id}`
- **რეალური პასუხის მაგალითი (`/vehicle/32450` — 2013 Hyundai Tucson 2WD):**
```json
{
  "id": "32450",
  "make": "Hyundai",
  "model": "Tucson 2WD",
  "year": "2013",
  "displ": "2.4",
  "cylinders": "4",
  "trany": "Automatic 6-spd",
  "drive": "Front-Wheel Drive",
  "VClass": "Small Sport Utility Vehicle 2WD",
  "fuelType1": "Regular Gasoline",
  "city08": "21",
  "highway08": "30",
  "comb08": "25",
  "co2": "371"
}
```
- **გამოყენებული ველები:** `id`, `make`, `model`, `year`, `displ`, `cylinders`, `trany`, `drive`, `VClass`, `fuelType`, `fuelType1`, `fuelType2`, `atvType`, `city08`, `highway08`, `comb08`, `cityE`, `highwayE`, `combE`, `range`, `rangeCity`, `rangeHwy`, `rangeA`, `charge120`, `charge240`, `co2`, `co2TailpipeGpm`.
- **სერვისის ფაილი:** `src/services/fuelEconomyApi.js`
- **კომპონენტები/გვერდები:** `Hero.jsx`, `Home.jsx`, `Catalog.jsx`, `VehicleDetails.jsx`, `Compare.jsx`, `ElectricVehicles.jsx`, `Statistics.jsx`, `Safety.jsx`.
- **შეზღუდვები:** მონაცემები ეხება აშშ-ის ბაზრის მოდელებს; 1-ელემენტიანი `menuItem` ბრუნდება ობიექტად და არა მასივად (მუშავდება `normalizeMenuItems`-ით); ზომები ამერიკულია (MPG/მილი) და გარდაიქმნება `src/utils/calculations.js`-ში.
- **შეცდომების მართვა:** `response.ok` შემოწმება, `404` -> `NOT_FOUND`, `AbortController`, in-memory `Map` Cache, XML fallback `DOMParser`-ით.

---

## 2. NHTSA vPIC (Vehicle Product Information Catalog) API

- **სრული დასახელება:** NHTSA Product Information Catalog and Vehicle Listing (vPIC) API
- **მმართველი ორგანიზაცია:** აშშ-ის საგზაო მოძრაობის უსაფრთხოების ეროვნული ადმინისტრაცია (NHTSA / DOT)
- **დანიშნულება AUTOX-ში:** 17-სიმბოლოიანი VIN კოდის დეკოდირება და ქარხნული ტექნიკური მახასიათებლების მიღება.
- **ოფიციალური დოკუმენტაცია:** https://vpic.nhtsa.dot.gov/api/
- **HTTP მეთოდი:** `GET`
- **გამოყენებული Endpoint:** `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/{VIN}?format=json&modelyear={year}`
- **რეალური პასუხის მაგალითი (`1HGCM82633A004352`):**
```json
{
  "Count": 1,
  "Results": [
    {
      "Make": "HONDA",
      "Model": "Accord",
      "ModelYear": "2003",
      "Manufacturer": "AMERICAN HONDA MOTOR CO., INC.",
      "PlantCountry": "UNITED STATES (USA)",
      "PlantCity": "MARYSVILLE",
      "DisplacementL": "2.998832712",
      "EngineCylinders": "6",
      "FuelTypePrimary": "Gasoline",
      "BodyClass": "Coupe",
      "TransmissionStyle": "Automatic",
      "EngineHP": "240",
      "VehicleType": "PASSENGER CAR",
      "ErrorCode": "0",
      "ErrorText": "0 - VIN decoded clean. Check Digit (9th position) is correct"
    }
  ]
}
```
- **სერვისის ფაილი:** `src/services/vinApi.js`
- **გვერდი/კომპონენტი:** `VinDecoder.jsx`, `VinForm.jsx`.
- **შეზღუდვები:** არასწორ VIN-ზეც აბრუნებს HTTP `200 OK`-ს, ამიტომ აუცილებელია `ErrorCode` და `ErrorText` ველების შემოწმება. არ აჩვენებს ავარიების ან გარბენის ისტორიას.
- **შეცდომების მართვა:** წინასწარი კლიენტის ვალიდაცია (`validateVin`: 17 სიმბოლო, `I/O/Q` აკრძალვა), `ErrorCode` ანალიზი, `AbortController`.

---

## 3. NHTSA Safety Ratings & Recalls API

- **სრული დასახელება:** NHTSA NCAP 5-Star Safety Ratings & Vehicle Recalls API
- **მმართველი ორგანიზაცია:** აშშ-ის საგზაო მოძრაობის უსაფრთხოების ეროვნული ადმინისტრაცია (NHTSA)
- **დანიშნულება AUTOX-ში:** შეჯახების უსაფრთხოების შეფასებებისა და მწარმოებლის ოფიციალური გაწვევების ჩვენება.
- **ოფიციალური დოკუმენტაცია:** https://www.nhtsa.gov/nhtsa-datasets-and-apis
- **HTTP მეთოდი:** `GET`
- **გამოყენებული Endpoint-ები:**
  1. `https://api.nhtsa.gov/recalls/recallsByVehicle?make={make}&model={model}&modelYear={year}`
  2. `https://api.nhtsa.gov/SafetyRatings/modelyear/{year}/make/{make}/model/{model}?format=json`
  3. `https://api.nhtsa.gov/SafetyRatings/VehicleId/{VehicleId}?format=json`
- **რეალური პასუხის მაგალითი (`2013 Hyundai Tucson`):**
```json
{
  "Count": 2,
  "Results": [
    { "VehicleDescription": "2013 Hyundai Tucson SUV AWD", "VehicleId": 7143 },
    { "VehicleDescription": "2013 Hyundai Tucson SUV FWD", "VehicleId": 7142 }
  ]
}
```
- **გამოყენებული ველები:** `OverallRating`, `OverallFrontCrashRating`, `OverallSideCrashRating`, `RolloverRating`, `NHTSACampaignNumber`, `ReportReceivedDate`, `Component`, `Summary`, `Consequence`, `Remedy`.
- **სერვისის ფაილი:** `src/services/safetyApi.js`
- **კომპონენტები/გვერდები:** `Safety.jsx`, `SafetyRating.jsx`, `RecallList.jsx`, `VehicleSpecs.jsx`, `Compare.jsx`.
- **შეზღუდვები:** FuelEconomy-ს ID და NHTSA `VehicleId` სხვადასხვაა; ზოგიერთ მოდელს აქვს `"Not Rated"` მნიშვნელობა (რომელსაც ვაჩვენებთ ტექსტად „მონაცემი ხელმისაწვდომი არ არის“). FuelEconomy-ს მოდელების სახელებიდან (`Tucson 2WD`) ვაშორებთ ბოლოსართს NHTSA-ში ძიებისთვის (`extractBaseModelForNhtsa`).

---

## 4. Wikimedia Commons MediaWiki API

- **სრული დასახელება:** Wikimedia Commons Action API
- **მმართველი ორგანიზაცია:** Wikimedia Foundation
- **დანიშნულება AUTOX-ში:** ავტომობილების რეალური ფოტოების, ლიცენზიისა და ავტორის მითითების მოძიება.
- **ოფიციალური დოკუმენტაცია:** https://www.mediawiki.org/wiki/API:Main_page
- **HTTP მეთოდი:** `GET` (`format=json&origin=*`)
- **გამოყენებული Endpoint:** `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch={query}&gsrnamespace=6&gsrlimit=5&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=800&format=json&origin=*`
- **რეალური პასუხის მაგალითი (`2024 Tesla Model 3`):**
  - `thumburl`: `https://thumb.wikimedia.org/.../960px-Tesla_Model_3_%282023%29...jpg`
  - `extmetadata.LicenseShortName.value`: `CC BY-SA 4.0`
- **სერვისის ფაილი:** `src/services/imageApi.js`
- **კომპონენტები:** `VehicleImage.jsx`, `Hero.jsx`, `VehicleCard.jsx`, `VehicleSpecs.jsx`, `CompareTable.jsx`.
- **შეზღუდვები და უსაფრთხოება:** `Artist` ველი შეიძლება შეიცავდეს HTML ტეგებს — ტექსტი იწმინდება `stripHtmlTags`-ით (`dangerouslySetInnerHTML`-ის გარეშე). თუ შესაბამისი ფოტო არ მოიძებნა, გამოჩნდება Placeholder.
