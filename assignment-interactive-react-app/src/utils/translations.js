/**
 * ტექნიკური საავტომობილო ტერმინების თარგმნა ქართულ ენაზე.
 * უცნობი მნიშვნელობები შენარჩუნდება ორიგინალი სახით.
 */

export const MISSING_VALUE_TEXT = 'მონაცემი ხელმისაწვდომი არ არის';

export function translateFuelType(fuelType, atvType = '') {
  const atv = String(atvType || '').trim();
  const fuel = String(fuelType || '').trim();

  if (atv.toLowerCase() === 'plug-in hybrid') return 'დამუხტვადი ჰიბრიდი';
  if (atv.toLowerCase() === 'hybrid') return 'ჰიბრიდი';
  if (atv.toLowerCase() === 'ev') return 'ელექტრო';

  const normalized = fuel.toLowerCase();
  if (!normalized) return MISSING_VALUE_TEXT;
  if (normalized === 'electricity') return 'ელექტრო';
  if (normalized === 'diesel') return 'დიზელი';
  if (normalized === 'regular gasoline' || normalized === 'regular') return 'ბენზინი (რეგულარი)';
  if (normalized === 'premium gasoline' || normalized === 'premium') return 'ბენზინი (პრემიუმი)';
  if (normalized === 'midgrade gasoline' || normalized === 'midgrade') return 'ბენზინი (საშუალო)';
  if (normalized === 'gasoline') return 'ბენზინი';
  if (normalized.includes('gas and electricity')) return 'დამუხტვადი ჰიბრიდი';
  if (normalized.includes('e85') || normalized.includes('flex')) return 'ბენზინი / E85';
  if (normalized.includes('hybrid')) return 'ჰიბრიდი';
  if (normalized.includes('cng') || normalized.includes('natural gas')) return 'ბუნებრივი აირი (CNG)';
  if (normalized.includes('hydrogen')) return 'წყალბადი';

  return fuel;
}

export function translateTransmission(trany) {
  const raw = String(trany || '').trim();
  if (!raw) return MISSING_VALUE_TEXT;

  const lower = raw.toLowerCase();
  const speedMatch = raw.match(/(\d+)-spd/i);
  const speedSuffix = speedMatch ? ` (${speedMatch[1]}-სიჩქ.)` : '';

  if (lower.includes('variable') || lower.includes('cvt') || lower.includes('av-')) {
    return `ავტომატური (ვარიატორი CVT)${speedSuffix}`;
  }
  if (lower.includes('automated manual') || lower.includes('am-')) {
    return `რობოტიზებული${speedSuffix}`;
  }
  if (lower.includes('automatic') || lower.startsWith('auto')) {
    return `ავტომატური${speedSuffix}`;
  }
  if (lower.includes('manual') || lower.startsWith('man')) {
    return `მექანიკური${speedSuffix}`;
  }

  return raw;
}

export function translateDriveType(drive) {
  const raw = String(drive || '').trim();
  if (!raw) return MISSING_VALUE_TEXT;

  const lower = raw.toLowerCase();
  if (lower.includes('all-wheel') || lower === 'awd') return 'სრულამძრავიანი (AWD)';
  if (lower.includes('4-wheel') || lower === '4wd' || lower === '4x4') return 'სრულამძრავიანი (4WD)';
  if (lower.includes('front-wheel') || lower === 'fwd') return 'წინა წამყვანი (FWD)';
  if (lower.includes('rear-wheel') || lower === 'rwd') return 'უკანა წამყვანი (RWD)';
  if (lower.includes('2-wheel') || lower === '2wd') return 'ორთვლიანი წამყვანი (2WD)';
  if (lower.includes('part-time 4wd')) return 'ჩართვადი სრულამძრავიანი (4WD)';

  return raw;
}

const VCLASS_MAP = {
  'Two Seaters': 'ორადგილიანი კუპე / როდსტერი',
  'Minicompact Cars': 'მინი-კომპაქტური ავტომობილი',
  'Subcompact Cars': 'სუბკომპაქტური ავტომობილი',
  'Compact Cars': 'კომპაქტური სედანი / ჰეჩბეკი',
  'Midsize Cars': 'საშუალო ზომის ავტომობილი',
  'Large Cars': 'დიდი ზომის სედანი',
  'Small Station Wagons': 'მცირე უნივერსალი',
  'Midsize Station Wagons': 'საშუალო უნივერსალი',
  'Small Sport Utility Vehicle 2WD': 'მცირე SUV (2WD)',
  'Small Sport Utility Vehicle 4WD': 'მცირე SUV (4WD)',
  'Standard Sport Utility Vehicle 2WD': 'სტანდარტული SUV (2WD)',
  'Standard Sport Utility Vehicle 4WD': 'სტანდარტული SUV (4WD)',
  'Sport Utility Vehicle - 2WD': 'SUV (2WD)',
  'Sport Utility Vehicle - 4WD': 'SUV (4WD)',
  'Small Pickup Trucks 2WD': 'მცირე პიკაპი (2WD)',
  'Small Pickup Trucks 4WD': 'მცირე პიკაპი (4WD)',
  'Standard Pickup Trucks 2WD': 'სტანდარტული პიკაპი (2WD)',
  'Standard Pickup Trucks 4WD': 'სტანდარტული პიკაპი (4WD)',
  'Minivan - 2WD': 'მინივენი (2WD)',
  'Minivan - 4WD': 'მინივენი (4WD)',
  Vans: 'ფურგონი / ვენი',
};

export function translateVehicleClass(vClass) {
  const raw = String(vClass || '').trim();
  if (!raw) return MISSING_VALUE_TEXT;
  return VCLASS_MAP[raw] || raw;
}

export function translateVinVehicleType(value) {
  const raw = String(value || '').trim();
  if (!raw) return MISSING_VALUE_TEXT;
  const upper = raw.toUpperCase();
  if (upper.includes('PASSENGER CAR')) return 'მსუბუქი სამგზავრო ავტომობილი';
  if (upper.includes('MULTIPURPOSE')) return 'მრავალფუნქციური ავტომობილი (SUV / MPV)';
  if (upper.includes('TRUCK')) return 'პიკაპი / სატვირთო';
  if (upper.includes('MOTORCYCLE')) return 'მოტოციკლი';
  if (upper.includes('BUS')) return 'ავტობუსი';
  return raw;
}

export function translateBodyClass(value) {
  const raw = String(value || '').trim();
  if (!raw) return MISSING_VALUE_TEXT;
  const lower = raw.toLowerCase();
  if (lower.includes('sedan') || lower.includes('saloon')) return 'სედანი';
  if (lower.includes('coupe')) return 'კუპე';
  if (lower.includes('hatchback')) return 'ჰეჩბეკი';
  if (lower.includes('sport utility') || lower.includes('suv')) return 'SUV / კროსოვერი';
  if (lower.includes('wagon')) return 'უნივერსალი';
  if (lower.includes('convertible') || lower.includes('cabriolet')) return 'კაბრიოლეტი';
  if (lower.includes('pickup')) return 'პიკაპი';
  if (lower.includes('minivan')) return 'მინივენი';
  return raw;
}
