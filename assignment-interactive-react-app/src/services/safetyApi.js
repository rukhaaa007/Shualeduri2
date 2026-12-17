import { extractBaseModelForNhtsa } from '../utils/formatters';

/**
 * NHTSA Safety Ratings და Recalls API სერვისი.
 */

const NHTSA_BASE = 'https://api.nhtsa.gov';
const safetyCache = new Map();

function parseRating(value) {
  if (value === null || value === undefined) return null;
  const trimmed = String(value).trim();
  if (!trimmed || trimmed.toLowerCase() === 'not rated') return null;
  const num = Number(trimmed);
  return Number.isFinite(num) && num >= 1 && num <= 5 ? num : null;
}

export async function fetchRecalls({ make, model, modelYear, signal } = {}) {
  if (!make || !model || !modelYear) return [];

  const baseModel = extractBaseModelForNhtsa(model);
  const cacheKey = `recalls:${modelYear}:${make}:${baseModel}`.toLowerCase();
  if (safetyCache.has(cacheKey)) {
    return safetyCache.get(cacheKey);
  }

  const attemptFetch = async (targetModel) => {
    const params = new URLSearchParams({
      make: String(make).trim(),
      model: String(targetModel).trim(),
      modelYear: String(modelYear).trim(),
    });
    const res = await fetch(`${NHTSA_BASE}/recalls/recallsByVehicle?${params}`, { signal });
    if (res.status === 400 || res.status === 404) {
      return [];
    }
    if (!res.ok) {
      throw new Error(`NHTSA Recalls შეცდომა: HTTP ${res.status}`);
    }
    const json = await res.json();
    return Array.isArray(json?.results) ? json.results : [];
  };

  let results = await attemptFetch(baseModel || model);
  if (results.length === 0 && baseModel && baseModel !== model) {
    results = await attemptFetch(model);
  }

  const normalized = results.map((item, idx) => ({
    id: item.NHTSACampaignNumber || `recall-${idx}`,
    campaignNumber: item.NHTSACampaignNumber || '',
    manufacturer: item.Manufacturer || '',
    reportDate: item.ReportReceivedDate || '',
    component: item.Component || '',
    summary: item.Summary || '',
    consequence: item.Consequence || '',
    remedy: item.Remedy || '',
    parkIt: Boolean(item.parkIt),
  }));

  safetyCache.set(cacheKey, normalized);
  return normalized;
}

export async function fetchSafetyRatings({ make, model, modelYear, signal } = {}) {
  if (!make || !model || !modelYear) return [];

  const baseModel = extractBaseModelForNhtsa(model);
  const cacheKey = `safety:${modelYear}:${make}:${baseModel}`.toLowerCase();
  if (safetyCache.has(cacheKey)) {
    return safetyCache.get(cacheKey);
  }

  const listRatings = async (targetModel) => {
    const url = `${NHTSA_BASE}/SafetyRatings/modelyear/${encodeURIComponent(
      modelYear
    )}/make/${encodeURIComponent(make)}/model/${encodeURIComponent(targetModel)}?format=json`;
    const res = await fetch(url, { signal });
    if (res.status === 400 || res.status === 404) {
      return [];
    }
    if (!res.ok) {
      throw new Error(`NHTSA Safety Ratings შეცდომა: HTTP ${res.status}`);
    }
    const json = await res.json();
    return Array.isArray(json?.Results) ? json.Results : [];
  };

  let variants = await listRatings(baseModel || model);
  if (variants.length === 0 && baseModel && baseModel !== model) {
    variants = await listRatings(model);
  }

  if (variants.length === 0) {
    safetyCache.set(cacheKey, []);
    return [];
  }

  // თითოეული NHTSA VehicleId-სთვის მოგვაქვს დეტალური რეიტინგები (მაქს 3 ვარიანტი)
  const details = await Promise.allSettled(
    variants.slice(0, 3).map(async (v) => {
      const detailRes = await fetch(
        `${NHTSA_BASE}/SafetyRatings/VehicleId/${encodeURIComponent(v.VehicleId)}?format=json`,
        { signal }
      );
      if (!detailRes.ok) return null;
      const detailJson = await detailRes.json();
      const item = detailJson?.Results?.[0];
      if (!item) return null;

      return {
        vehicleId: String(v.VehicleId),
        description: item.VehicleDescription || v.VehicleDescription || '',
        overallRating: parseRating(item.OverallRating),
        frontCrashRating: parseRating(item.OverallFrontCrashRating),
        sideCrashRating: parseRating(item.OverallSideCrashRating),
        rolloverRating: parseRating(item.RolloverRating),
        complaintsCount: Number(item.ComplaintsCount) || 0,
        recallsCount: Number(item.RecallsCount) || 0,
      };
    })
  );

  const normalized = details
    .filter((r) => r.status === 'fulfilled' && r.value !== null)
    .map((r) => r.value);

  safetyCache.set(cacheKey, normalized);
  return normalized;
}
