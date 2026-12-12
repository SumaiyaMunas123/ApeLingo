import { getDeviceId } from "./deviceId";
import { TERMS_VERSION } from "../config/legal";

const CONSENT_STORAGE_KEY = "apelingo-terms-version";

export function hasAcceptedCurrentTerms(): boolean {
  try {
    return localStorage.getItem(CONSENT_STORAGE_KEY) === TERMS_VERSION;
  } catch {
    return false;
  }
}

export async function recordTermsAcceptance(): Promise<void> {
  const projectUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

  if (!projectUrl || !anonKey) {
    throw new Error(
      "Consent saving is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then reload.",
    );
  }

  let endpoint: URL;
  try {
    endpoint = new URL("/functions/v1/record-consent", projectUrl);
  } catch {
    throw new Error("The configured Supabase project URL is invalid.");
  }

  if (endpoint.protocol !== "https:") {
    throw new Error("The Supabase project URL must use HTTPS.");
  }

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        accepted: true,
        device_id: getDeviceId(),
        terms_version: TERMS_VERSION,
      }),
    });
  } catch {
    throw new Error("Could not reach Supabase to save your acceptance. Try again.");
  }

  if (!response.ok) {
    throw new Error(
      `Supabase could not save your acceptance (HTTP ${response.status}). Try again later.`,
    );
  }

  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, TERMS_VERSION);
  } catch {
    // The server has recorded consent; without local storage, this device may ask again.
  }
}
