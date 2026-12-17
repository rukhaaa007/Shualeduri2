/**
 * NHTSA vPIC API სერვისი VIN კოდის ვალიდაციისა და დეკოდირებისთვის.
 */

const VPIC_BASE_URL = 'https://vpic.nhtsa.dot.gov/api/vehicles';

const VIN_REGEX = /^[A-HJ-NPR-Z0-9]{17}$/;

export function cleanVinInput(value) {
  return String(value || '')
    .toUpperCase()
    .replace(/\s+/g, '');
}

export function validateVin(vin) {
  const cleaned = cleanVinInput(vin);
  if (!cleaned) {
    return { valid: false, cleaned, error: 'გთხოვთ შეიყვანოთ 17-სიმბოლოიანი VIN კოდი.' };
  }
  if (cleaned.length !== 17) {
    return {
      valid: false,
      cleaned,
      error: `VIN კოდი უნდა შედგებოდეს ზუსტად 17 სიმბოლოსგან (შეყვანილია ${cleaned.length}).`,
    };
  }
  if (/[IOQ]/.test(cleaned)) {
    return {
      valid: false,
      cleaned,
      error: 'სტანდარტული VIN კოდი არ შეიძლება შეიცავდეს ასოებს I, O ან Q.',
    };
  }
  if (!VIN_REGEX.test(cleaned)) {
    return {
      valid: false,
      cleaned,
      error: 'VIN კოდი უნდა შეიცავდეს მხოლოდ ლათინურ ასოებსა და ციფრებს.',
    };
  }
  return { valid: true, cleaned, error: '' };
}

export async function decodeVin({ vin, modelYear, signal } = {}) {
  const validation = validateVin(vin);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const params = new URLSearchParams({ format: 'json' });
  if (modelYear && String(modelYear).trim()) {
    params.set('modelyear', String(modelYear).trim());
  }

  const url = `${VPIC_BASE_URL}/DecodeVinValues/${encodeURIComponent(validation.cleaned)}?${params}`;
  const response = await fetch(url, { method: 'GET', signal });

  if (!response.ok) {
    throw new Error(`NHTSA vPIC სერვისის შეცდომა: HTTP ${response.status}`);
  }

  const data = await response.json();
  const record = data?.Results?.[0];

  if (!record) {
    throw new Error('VIN კოდზე მონაცემები ვერ მოიძებნა.');
  }

  // HTTP 200 ავტომატურად წარმატებულ დეკოდირებას არ ნიშნავს — ვამოწმებთ ErrorCode-ს
  const errorCodes = String(record.ErrorCode || '')
    .split(',')
    .map((c) => c.trim())
    .filter(Boolean);

  const hasFatalCode = errorCodes.some((code) => ['6', '7', '8', '14', '400'].includes(code));
  const hasCoreData = Boolean(record.Make || record.Model || record.Manufacturer);

  if (hasFatalCode && !hasCoreData) {
    throw new Error(
      `VIN კოდის დეკოდირება ვერ მოხერხდა (${record.ErrorText || 'უცნობი კოდი'}).`
    );
  }

  const hasWarning = errorCodes.some((code) => code !== '0');

  return {
    vin: validation.cleaned,
    make: record.Make || '',
    model: record.Model || '',
    modelYear: record.ModelYear || '',
    manufacturer: record.Manufacturer || '',
    plantCountry: record.PlantCountry || '',
    plantCity: record.PlantCity || '',
    displacementL: record.DisplacementL ? Number(Number(record.DisplacementL).toFixed(1)) : null,
    cylinders: record.EngineCylinders || '',
    fuelType: record.FuelTypePrimary || '',
    bodyClass: record.BodyClass || '',
    driveType: record.DriveType || '',
    transmission: record.TransmissionStyle || '',
    horsepower: record.EngineHP || '',
    vehicleType: record.VehicleType || '',
    errorCode: record.ErrorCode || '0',
    errorText: record.ErrorText || '',
    hasWarning,
    hasCoreData,
    source: 'NHTSA vPIC',
  };
}
