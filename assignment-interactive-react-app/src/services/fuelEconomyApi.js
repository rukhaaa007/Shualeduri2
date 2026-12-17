import {
  co2GpmToGPerKm,
  isPlugInHybridVehicle,
  isPureElectricVehicle,
  kwhPer100MilesToKm,
  milesToKm,
  mpgToLPer100Km,
} from '../utils/calculations';

// განვითარების რეჟიმში ვიყენებთ Vite Proxy-ს (/api/fueleconomy) CORS-ის თავიდან ასაცილებლად
const IS_DEV = typeof import.meta !== 'undefined' && Boolean(import.meta.env?.DEV);
const BASE_URL = IS_DEV ? '/api/fueleconomy' : 'https://www.fueleconomy.gov/ws/rest';

// მეორე ოფიციალური EPA მონაცემთა სარკე (OpenDataSoft public REST API), თუ FuelEconomy.gov დროებით მიუწვდომელია
const ODS_BASE_URL =
  'https://public.opendatasoft.com/api/explore/v2.1/catalog/datasets/all-vehicles-model';

// მეხსიერების Cache ზედმეტი API მოთხოვნების თავიდან ასაცილებლად
const apiCache = new Map();
let useOdsFallback = false;

function normalizeMenuItems(payload) {
  if (!payload || !payload.menuItem) return [];
  return Array.isArray(payload.menuItem) ? payload.menuItem : [payload.menuItem];
}

function parseXmlFallback(xmlText) {
  if (typeof DOMParser === 'undefined') return null;
  const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
  const menuItems = Array.from(doc.querySelectorAll('menuItem')).map((node) => ({
    text: node.querySelector('text')?.textContent || '',
    value: node.querySelector('value')?.textContent || '',
  }));
  if (menuItems.length > 0) return { menuItem: menuItems };

  const vehicleNode = doc.querySelector('vehicle');
  if (vehicleNode) {
    const obj = {};
    for (const child of vehicleNode.children) {
      obj[child.tagName] = child.textContent;
    }
    return obj;
  }
  return null;
}

function mapOdsRecordToRaw(rec) {
  if (!rec || !rec.id) return null;
  const yearStr = String(rec.year || '').slice(0, 4);
  return {
    id: String(rec.id),
    year: yearStr,
    make: rec.make || '',
    model: rec.model || '',
    trany: rec.trany || '',
    drive: rec.drive || '',
    VClass: rec.vclass || '',
    fuelType: rec.fueltype || '',
    fuelType1: rec.fueltype1 || '',
    fuelType2: rec.fueltype2 || '',
    atvType: rec.atvtype || '',
    displ: rec.displ,
    cylinders: rec.cylinders,
    city08: rec.city08,
    highway08: rec.highway08,
    comb08: rec.comb08,
    cityE: rec.citye,
    highwayE: rec.highwaye,
    combE: rec.combe,
    range: rec.range,
    rangeCity: rec.rangecity,
    rangeHwy: rec.rangehwy,
    rangeA: rec.rangea,
    charge120: rec.charge120,
    charge240: rec.charge240,
    co2: rec.co2,
    co2TailpipeGpm: rec.co2tailpipegpm,
  };
}

function escapeOdsString(value) {
  return String(value || '').replace(/'/g, "\\'").replace(/"/g, '\\"');
}

async function fetchOdsJson(endpointPath, { signal } = {}) {
  const response = await fetch(`${ODS_BASE_URL}${endpointPath}`, {
    method: 'GET',
    signal,
  });
  if (!response.ok) {
    throw new Error(`HTTP_ERROR_${response.status}`);
  }
  return response.json();
}

async function fetchFuelEconomyJson(path, { signal, cacheKey } = {}) {
  if (cacheKey && apiCache.has(cacheKey)) {
    return apiCache.get(cacheKey);
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('NOT_FOUND');
    }
    throw new Error(`HTTP_ERROR_${response.status}`);
  }

  const contentType = response.headers.get('content-type') || '';
  const text = await response.text();
  if (!text || text.trim() === 'null') {
    return null;
  }

  let data;
  if (contentType.includes('xml') || text.trim().startsWith('<')) {
    data = parseXmlFallback(text);
  } else {
    data = JSON.parse(text);
  }

  if (cacheKey && data !== null) {
    apiCache.set(cacheKey, data);
  }
  return data;
}

async function withPrimaryOrFallback({ signal, primaryFn, fallbackFn }) {
  if (!useOdsFallback) {
    try {
      return await primaryFn();
    } catch (err) {
      if (err.name === 'AbortError' || signal?.aborted) {
        throw err;
      }
      if (err.message === 'NOT_FOUND') {
        throw err;
      }
      // თუ FuelEconomy.gov მიუწვდომელია (CORS, Proxy 502/504, TLS Reset), გადავდივართ EPA სარკეზე
      useOdsFallback = true;
    }
  }
  return fallbackFn();
}

export function normalizeVehicleRecord(raw) {
  if (!raw || !raw.id) return null;

  const isEv = isPureElectricVehicle(raw);
  const isPhev = isPlugInHybridVehicle(raw);

  // ელექტრომობილის MPGe არ გადაგვყავს ბენზინის L/100km-ში
  const cityL100 = isEv ? null : mpgToLPer100Km(raw.city08);
  const highwayL100 = isEv ? null : mpgToLPer100Km(raw.highway08);
  const combL100 = isEv ? null : mpgToLPer100Km(raw.comb08);

  const cityKwh100 = isEv || isPhev ? kwhPer100MilesToKm(raw.cityE) : null;
  const highwayKwh100 = isEv || isPhev ? kwhPer100MilesToKm(raw.highwayE) : null;
  const combKwh100 = isEv || isPhev ? kwhPer100MilesToKm(raw.combE) : null;

  const rangeKm = isEv
    ? milesToKm(raw.range)
    : isPhev
      ? milesToKm(raw.rangeA)
      : null;

  const rangeCityKm = isEv ? milesToKm(raw.rangeCity) : null;
  const rangeHwyKm = isEv ? milesToKm(raw.rangeHwy) : null;

  const co2Value = raw.co2 && Number(raw.co2) >= 0 ? raw.co2 : raw.co2TailpipeGpm;
  const co2GPerKm = co2GpmToGPerKm(co2Value, isEv);

  const charge240Hours =
    Number(raw.charge240) > 0 ? Number(Number(raw.charge240).toFixed(1)) : null;
  const charge120Hours =
    Number(raw.charge120) > 0 ? Number(Number(raw.charge120).toFixed(1)) : null;

  const displacementL =
    Number(raw.displ) > 0 ? Number(Number(raw.displ).toFixed(1)) : null;
  const cylindersCount =
    Number(raw.cylinders) > 0 ? Number(raw.cylinders) : null;

  return {
    id: String(raw.id),
    year: Number(raw.year) || raw.year,
    make: raw.make || '',
    model: raw.model || '',
    trany: raw.trany || '',
    drive: raw.drive || '',
    vClass: raw.VClass || '',
    fuelType: raw.fuelType1 || raw.fuelType || '',
    fuelTypeSecondary: raw.fuelType2 || '',
    atvType: raw.atvType || '',
    displacementL,
    cylindersCount,
    isEv,
    isPhev,
    cityL100,
    highwayL100,
    combL100,
    cityMpge: isEv ? Number(raw.city08) || null : null,
    highwayMpge: isEv ? Number(raw.highway08) || null : null,
    combMpge: isEv ? Number(raw.comb08) || null : null,
    cityKwh100,
    highwayKwh100,
    combKwh100,
    rangeKm,
    rangeCityKm,
    rangeHwyKm,
    charge240Hours,
    charge120Hours,
    co2GPerKm,
    source: 'FuelEconomy.gov (EPA)',
  };
}

export async function fetchYears({ signal } = {}) {
  if (apiCache.has('years:list')) {
    return apiCache.get('years:list');
  }

  const years = await withPrimaryOrFallback({
    signal,
    primaryFn: async () => {
      const data = await fetchFuelEconomyJson('/vehicle/menu/year', {
        signal,
        cacheKey: 'years',
      });
      return normalizeMenuItems(data).map((item) => item.value);
    },
    fallbackFn: async () => {
      const params = new URLSearchParams({
        select: 'year',
        group_by: 'year',
        order_by: 'year DESC',
        limit: '50',
      });
      const data = await fetchOdsJson(`/records?${params}`, { signal });
      return (data?.results || [])
        .map((r) => String(r.year || '').slice(0, 4))
        .filter(Boolean);
    },
  });

  if (years.length > 0) {
    apiCache.set('years:list', years);
  }
  return years;
}

export async function fetchMakes({ year, signal } = {}) {
  if (!year) return [];
  const cacheKey = `makes:list:${year}`;
  if (apiCache.has(cacheKey)) {
    return apiCache.get(cacheKey);
  }

  const makes = await withPrimaryOrFallback({
    signal,
    primaryFn: async () => {
      const params = new URLSearchParams({ year: String(year) });
      const data = await fetchFuelEconomyJson(`/vehicle/menu/make?${params}`, {
        signal,
        cacheKey: `makes:${year}`,
      });
      return normalizeMenuItems(data).map((item) => item.value);
    },
    fallbackFn: async () => {
      const params = new URLSearchParams({
        select: 'make',
        where: `year=date'${escapeOdsString(year)}'`,
        group_by: 'make',
        order_by: 'make ASC',
        limit: '100',
      });
      const data = await fetchOdsJson(`/records?${params}`, { signal });
      return (data?.results || []).map((r) => r.make).filter(Boolean);
    },
  });

  if (makes.length > 0) {
    apiCache.set(cacheKey, makes);
  }
  return makes;
}

export async function fetchModels({ year, make, signal } = {}) {
  if (!year || !make) return [];
  const cacheKey = `models:list:${year}:${make}`;
  if (apiCache.has(cacheKey)) {
    return apiCache.get(cacheKey);
  }

  const models = await withPrimaryOrFallback({
    signal,
    primaryFn: async () => {
      const params = new URLSearchParams({ year: String(year), make: String(make) });
      const data = await fetchFuelEconomyJson(`/vehicle/menu/model?${params}`, {
        signal,
        cacheKey: `models:${year}:${make}`,
      });
      return normalizeMenuItems(data).map((item) => item.value);
    },
    fallbackFn: async () => {
      const params = new URLSearchParams({
        select: 'model',
        where: `year=date'${escapeOdsString(year)}' AND make="${escapeOdsString(make)}"`,
        group_by: 'model',
        order_by: 'model ASC',
        limit: '100',
      });
      const data = await fetchOdsJson(`/records?${params}`, { signal });
      return (data?.results || []).map((r) => r.model).filter(Boolean);
    },
  });

  if (models.length > 0) {
    apiCache.set(cacheKey, models);
  }
  return models;
}

export async function fetchOptions({ year, make, model, signal } = {}) {
  if (!year || !make || !model) return [];
  const cacheKey = `options:list:${year}:${make}:${model}`;
  if (apiCache.has(cacheKey)) {
    return apiCache.get(cacheKey);
  }

  const options = await withPrimaryOrFallback({
    signal,
    primaryFn: async () => {
      const params = new URLSearchParams({
        year: String(year),
        make: String(make),
        model: String(model),
      });
      const data = await fetchFuelEconomyJson(`/vehicle/menu/options?${params}`, {
        signal,
        cacheKey: `options:${year}:${make}:${model}`,
      });
      return normalizeMenuItems(data);
    },
    fallbackFn: async () => {
      const params = new URLSearchParams({
        where: `year=date'${escapeOdsString(year)}' AND make="${escapeOdsString(
          make
        )}" AND model="${escapeOdsString(model)}"`,
        limit: '25',
      });
      const data = await fetchOdsJson(`/records?${params}`, { signal });
      const rows = data?.results || [];
      return rows.map((rec) => {
        const raw = mapOdsRecordToRaw(rec);
        const normalized = normalizeVehicleRecord(raw);
        if (normalized) {
          apiCache.set(`vehicle:${normalized.id}`, normalized);
        }
        const parts = [
          rec.trany,
          rec.cylinders ? `${rec.cylinders} cyl` : '',
          rec.displ ? `${rec.displ} L` : '',
        ].filter(Boolean);
        return {
          text: parts.join(', ') || `${rec.make} ${rec.model}`,
          value: String(rec.id),
        };
      });
    },
  });

  if (options.length > 0) {
    apiCache.set(cacheKey, options);
  }
  return options;
}

export async function fetchVehicleById(id, { signal } = {}) {
  if (!id) return null;
  const cacheKey = `vehicle:${id}`;
  if (apiCache.has(cacheKey)) {
    return apiCache.get(cacheKey);
  }

  const normalized = await withPrimaryOrFallback({
    signal,
    primaryFn: async () => {
      const raw = await fetchFuelEconomyJson(`/vehicle/${encodeURIComponent(id)}`, {
        signal,
      });
      return normalizeVehicleRecord(raw);
    },
    fallbackFn: async () => {
      const params = new URLSearchParams({
        where: `id="${escapeOdsString(id)}"`,
        limit: '1',
      });
      const data = await fetchOdsJson(`/records?${params}`, { signal });
      const rec = data?.results?.[0];
      if (!rec) {
        throw new Error('NOT_FOUND');
      }
      return normalizeVehicleRecord(mapOdsRecordToRaw(rec));
    },
  });

  if (normalized) {
    apiCache.set(cacheKey, normalized);
  }
  return normalized;
}

/**
 * არჩეული წელი+მარკის (და სურვილისამებრ მოდელის) მიხედვით მიზნობრივად მოაქვს
 * ავტომობილების დეტალები (შეზღუდული რაოდენობით, რათა API არ გადაიტვირთოს).
 */
export async function fetchVehiclesForSelection({
  year,
  make,
  model,
  maxModels = 6,
  maxPerModel = 4,
  signal,
}) {
  if (!year || !make) return [];

  let targetModels = [];
  if (model) {
    targetModels = [model];
  } else {
    const allModels = await fetchModels({ year, make, signal });
    targetModels = allModels.slice(0, maxModels);
  }

  const optionResults = await Promise.allSettled(
    targetModels.map(async (m) => {
      const opts = await fetchOptions({ year, make, model: m, signal });
      return opts.slice(0, maxPerModel);
    })
  );

  const optionIds = [];
  for (const res of optionResults) {
    if (res.status === 'fulfilled') {
      for (const opt of res.value) {
        if (opt?.value) optionIds.push(opt.value);
      }
    }
  }

  const uniqueIds = Array.from(new Set(optionIds)).slice(0, 24);
  const vehicleResults = await Promise.allSettled(
    uniqueIds.map((id) => fetchVehicleById(id, { signal }))
  );

  return vehicleResults
    .filter((r) => r.status === 'fulfilled' && r.value !== null)
    .map((r) => r.value);
}
