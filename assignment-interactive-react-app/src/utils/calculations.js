/**
 * საზომი ერთეულების გარდაქმნა და საწვავის/ელექტროენერგიის ხარჯის გამოთვლა.
 */

const MPG_TO_L100KM_FACTOR = 235.214583;
const MILES_TO_KM_FACTOR = 1.609344;

/**
 * ამერიკული MPG -> L/100km
 */
export function mpgToLPer100Km(mpg) {
  const num = Number(mpg);
  if (!Number.isFinite(num) || num <= 0) return null;
  return Number((MPG_TO_L100KM_FACTOR / num).toFixed(1));
}

/**
 * მილები -> კილომეტრები
 */
export function milesToKm(miles) {
  const num = Number(miles);
  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.round(num * MILES_TO_KM_FACTOR);
}

/**
 * kWh / 100 miles -> kWh / 100 km
 */
export function kwhPer100MilesToKm(kwhPer100Miles) {
  const num = Number(kwhPer100Miles);
  if (!Number.isFinite(num) || num <= 0) return null;
  return Number((num / MILES_TO_KM_FACTOR).toFixed(1));
}

/**
 * CO2 გრამი/მილზე -> გრამი/კილომეტრზე
 */
export function co2GpmToGPerKm(co2Gpm, isPureEv = false) {
  const num = Number(co2Gpm);
  if (!Number.isFinite(num) || num < 0) return null;
  if (num === 0) return isPureEv ? 0 : null;
  return Math.round(num / MILES_TO_KM_FACTOR);
}

/**
 * ამოწმებს, არის თუ არა ავტომობილი სუფთა ელექტრომობილი (EV).
 * ასეთ შემთხვევაში comb08 არის MPGe და არა ბენზინის ხარჯი ლიტრებში.
 */
export function isPureElectricVehicle(vehicle) {
  if (!vehicle) return false;
  const atv = String(vehicle.atvType || '').toLowerCase();
  const fuel1 = String(vehicle.fuelType1 || '').toLowerCase();
  const fuel = String(vehicle.fuelType || '').toLowerCase();
  return atv === 'ev' || (fuel1 === 'electricity' && !vehicle.fuelType2) || fuel === 'electricity';
}

/**
 * ამოწმებს, არის თუ არა ავტომობილი დამუხტვადი ჰიბრიდი (PHEV).
 */
export function isPlugInHybridVehicle(vehicle) {
  if (!vehicle) return false;
  return String(vehicle.atvType || '').toLowerCase() === 'plug-in hybrid';
}

/**
 * უსაფრთხო არაუარყოფითი რიცხვის პარსინგი კალკულატორისთვის.
 */
export function sanitizeNonNegative(value, max = 1000000) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(num, max);
}

/**
 * საწვავის ან ელექტროენერგიის ხარჯების გამოთვლა.
 * ფორმულა: მანძილი × მოხმარება / 100 × ერთეულის ფასი
 */
export function calculateEnergyCosts({ dailyDistanceKm, monthlyDistanceKm, consumptionPer100Km, unitPrice }) {
  const safeDaily = sanitizeNonNegative(dailyDistanceKm, 5000);
  const safeMonthly = sanitizeNonNegative(monthlyDistanceKm, 100000);
  const safeConsumption = sanitizeNonNegative(consumptionPer100Km, 200);
  const safePrice = sanitizeNonNegative(unitPrice, 1000);

  const costPer100Km = (safeConsumption * safePrice);
  const dailyUnits = (safeDaily * safeConsumption) / 100;
  const monthlyUnits = (safeMonthly * safeConsumption) / 100;

  const dailyCost = dailyUnits * safePrice;
  const weeklyCost = dailyCost * 7;
  const monthlyCost = monthlyUnits * safePrice;
  const yearlyCost = monthlyCost * 12;

  return {
    costPer100Km: Number.isFinite(costPer100Km) ? costPer100Km : 0,
    dailyUnits: Number.isFinite(dailyUnits) ? dailyUnits : 0,
    monthlyUnits: Number.isFinite(monthlyUnits) ? monthlyUnits : 0,
    yearlyUnits: Number.isFinite(monthlyUnits * 12) ? monthlyUnits * 12 : 0,
    dailyCost: Number.isFinite(dailyCost) ? dailyCost : 0,
    weeklyCost: Number.isFinite(weeklyCost) ? weeklyCost : 0,
    monthlyCost: Number.isFinite(monthlyCost) ? monthlyCost : 0,
    yearlyCost: Number.isFinite(yearlyCost) ? yearlyCost : 0,
  };
}
