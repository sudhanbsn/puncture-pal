/**
 * Safe namespaced localStorage helpers for Puncture Pal.
 * All client-side persistence is isolated behind these functions so
 * swapping to a REST API later only touches the context/service layer.
 */

export const STORAGE_KEYS = {
  USERS: 'puncture_pal_users_v1',
  SESSION: 'puncture_pal_session_v1',
  REQUESTS: 'puncture_pal_requests_v1',
};

/**
 * Reads and parses a JSON value from localStorage.
 * Returns `fallback` if the key is missing or corrupted.
 */
export function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`[storage] Failed to read "${key}":`, err);
    return fallback;
  }
}

/**
 * Serializes and writes a value to localStorage.
 */
export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`[storage] Failed to write "${key}":`, err);
  }
}

/**
 * Removes a key from localStorage.
 */
export function removeStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch (err) {
    console.warn(`[storage] Failed to remove "${key}":`, err);
  }
}
