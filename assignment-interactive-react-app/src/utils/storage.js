/**
 * LocalStorage-თან უსაფრთხო მუშაობის დამხმარე ფუნქციები.
 * იცავს აპლიკაციას დაზიანებული JSON-ის ან Storage-ის შეზღუდვებისგან.
 */

export const STORAGE_KEYS = {
  THEME: 'autox_theme',
  FAVORITES: 'autox_favorites',
  COMPARED: 'autox_compared',
};

export function getStoredJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function setStoredJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota exceeded or disabled — ignore gracefully
  }
}

export function getInitialTheme() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(theme) {
  try {
    window.localStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch {
    // Ignore storage errors
  }
}

export function loadFavorites() {
  const data = getStoredJson(STORAGE_KEYS.FAVORITES, []);
  if (!Array.isArray(data)) return [];
  const seen = new Set();
  return data.filter((item) => {
    if (!item || !item.id) return false;
    const key = String(item.id);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function loadCompared() {
  const data = getStoredJson(STORAGE_KEYS.COMPARED, []);
  if (!Array.isArray(data)) return [];
  const seen = new Set();
  return data
    .filter((item) => {
      if (!item || !item.id) return false;
      const key = String(item.id);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 3);
}
