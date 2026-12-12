import { createClient } from "npm:@supabase/supabase-js@2";

export const TERMS_VERSION = "1.1";
export const DAILY_AI_CAP = 10;
export const AI_COOLDOWN_SECONDS = 10;

export function getAdminClient() {
  const projectUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!projectUrl || !serviceRoleKey) {
    throw new Error("Supabase server credentials are not configured.");
  }

  return createClient(projectUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export async function hasCurrentConsent(
  admin: ReturnType<typeof getAdminClient>,
  deviceId: string,
): Promise<boolean> {
  const { data, error } = await admin
    .from("consents")
    .select("id")
    .eq("device_id", deviceId)
    .eq("terms_version", TERMS_VERSION)
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("Could not verify consent.", error.message);
    throw new Error("Consent verification is temporarily unavailable.");
  }
  return Boolean(data);
}
