export const APPLY_CACHE_KEY = "apec_visits_apply_progress";
export const CHOOSE_CACHE_KEY = "apec_visits_choose_progress";
export const FEEDBACK_CACHE_KEY = "apec_visits_feedback_progress";

export function readCache(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeCache(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

export function clearCache(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors.
  }
}
