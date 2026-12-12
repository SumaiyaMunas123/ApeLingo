/**
 * A stable id for this browser / phone, stored locally.
 *
 * Why: guests have no login. Consent, rate limits, and pending uploads
 * still need something that means "this device".
 *
 * This is NOT a secret and NOT a user name. We never show it on screen.
 * Step 2 will send it to Supabase. Step 1 only generates it.
 */

const STORAGE_KEY = "apelingo-device-id";

function randomId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `dev_${Math.random().toString(36).slice(2)}_${Date.now()}`;
}

export function getDeviceId(): string {
  try {
    const existing = localStorage.getItem(STORAGE_KEY);
    if (existing) return existing;
    const created = randomId();
    localStorage.setItem(STORAGE_KEY, created);
    return created;
  } catch {
    return randomId();
  }
}
