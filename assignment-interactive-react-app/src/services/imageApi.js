import { extractBaseModelForNhtsa, stripHtmlTags } from '../utils/formatters';

/**
 * Wikimedia Commons API სერვისი ავტომობილების ფოტოებისა და ლიცენზიების მოსაძიებლად.
 */

const WIKI_API = 'https://commons.wikimedia.org/w/api.php';
const imageCache = new Map();

// მსუბუქი რიგი Wikimedia-ს "cirrussearch-too-busy-error" შეზღუდვის თავიდან ასაცილებლად
let activeRequests = 0;
const MAX_CONCURRENT = 2;
const waitQueue = [];

function acquireSlot(signal) {
  if (signal?.aborted) {
    return Promise.reject(new DOMException('Aborted', 'AbortError'));
  }
  if (activeRequests < MAX_CONCURRENT) {
    activeRequests += 1;
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const entry = {
      resolve: () => {
        activeRequests += 1;
        resolve();
      },
      reject,
    };
    waitQueue.push(entry);
    signal?.addEventListener(
      'abort',
      () => {
        const idx = waitQueue.indexOf(entry);
        if (idx !== -1) waitQueue.splice(idx, 1);
        reject(new DOMException('Aborted', 'AbortError'));
      },
      { once: true }
    );
  });
}

function releaseSlot() {
  activeRequests = Math.max(0, activeRequests - 1);
  const next = waitQueue.shift();
  if (next) next.resolve();
}

function buildImageResult(page, isExactYear) {
  const info = page?.imageinfo?.[0];
  if (!info) return null;
  const mime = String(info.mime || '').toLowerCase();
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(mime)) return null;

  const imageUrl = info.thumburl || info.url;
  if (!imageUrl) return null;

  const meta = info.extmetadata || {};
  const license = stripHtmlTags(meta.LicenseShortName?.value) || 'Wikimedia Commons';
  const artist = stripHtmlTags(meta.Artist?.value) || 'უცნობი ავტორი';

  return {
    url: imageUrl,
    pageUrl: info.descriptionurl || '',
    title: String(page.title || '').replace(/^File:/i, ''),
    license,
    artist,
    isIllustrative: !isExactYear,
  };
}

export async function fetchVehicleImage({ make, model, year, signal } = {}) {
  if (!make || !model) return null;

  const baseModel = extractBaseModelForNhtsa(model);
  const cacheKey = `${year || ''}:${make}:${baseModel}`.toLowerCase();
  if (imageCache.has(cacheKey)) {
    return imageCache.get(cacheKey);
  }

  const searchWikimedia = async (query) => {
    const params = new URLSearchParams({
      action: 'query',
      generator: 'search',
      gsrsearch: query,
      gsrnamespace: '6',
      gsrlimit: '5',
      prop: 'imageinfo',
      iiprop: 'url|extmetadata|mime',
      iiurlwidth: '800',
      format: 'json',
      origin: '*',
    });

    const response = await fetch(`${WIKI_API}?${params}`, { signal });
    if (!response.ok) return [];
    const data = await response.json();
    const pages = Object.values(data?.query?.pages || {});
    return pages.sort((a, b) => (a.index || 0) - (b.index || 0));
  };

  let acquired = false;
  try {
    await acquireSlot(signal);
    acquired = true;
    const makeLower = make.toLowerCase();
    const modelFirstToken = baseModel.split(/\s+/)[0]?.toLowerCase() || '';

    // 1. ჯერ ვეძებთ კონკრეტული წლით, მარკითა და მოდელით
    const primaryQuery = year ? `${year} ${make} ${baseModel}` : `${make} ${baseModel}`;
    let pages = await searchWikimedia(primaryQuery);

    let matched = pages.find((p) => {
      const title = String(p.title || '').toLowerCase();
      return title.includes(makeLower) && title.includes(modelFirstToken);
    });

    let isExactYear = Boolean(
      matched && year && String(matched.title || '').includes(String(year))
    );

    // 2. თუ კონკრეტული წლით ვერ მოიძებნა, ვეძებთ მარკა + მოდელით (საილუსტრაციო ფოტოდ)
    if (!matched && year) {
      pages = await searchWikimedia(`${make} ${baseModel}`);
      matched = pages.find((p) => {
        const title = String(p.title || '').toLowerCase();
        return title.includes(makeLower) && title.includes(modelFirstToken);
      });
      isExactYear = false;
    }

    const result = matched ? buildImageResult(matched, isExactYear) : null;
    imageCache.set(cacheKey, result);
    return result;
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    return null;
  } finally {
    if (acquired) releaseSlot();
  }
}
