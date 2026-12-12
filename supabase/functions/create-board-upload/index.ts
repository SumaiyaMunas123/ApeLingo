import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { corsHeaders, isDeviceId, isResponse, jsonResponse, readJsonObject } from "../_shared/http.ts";
import {
  AI_COOLDOWN_SECONDS,
  DAILY_AI_CAP,
  getAdminClient,
  hasCurrentConsent,
  TERMS_VERSION,
} from "../_shared/security.ts";

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  const body = await readJsonObject(request, 2048);
  if (isResponse(body)) return body;

  if (
    !isDeviceId(body.device_id) ||
    body.terms_version !== TERMS_VERSION ||
    body.photo_consent !== true
  ) {
    return jsonResponse(
      { error: "Current Terms and separate photo-storage consent are required." },
      400,
    );
  }

  let admin: ReturnType<typeof getAdminClient>;
  try {
    admin = getAdminClient();
    if (!(await hasCurrentConsent(admin, body.device_id))) {
      return jsonResponse(
        { error: "Accept the current Terms before submitting a board." },
        403,
      );
    }
  } catch (error) {
    console.error("Could not verify upload consent.", error);
    return jsonResponse(
      { error: "Consent verification is temporarily unavailable." },
      503,
    );
  }

  const { data: allowed, error: limitError } = await admin.rpc(
    "consume_ai_call",
    {
      p_device_id: body.device_id,
      p_daily_limit: DAILY_AI_CAP,
      p_cooldown_seconds: AI_COOLDOWN_SECONDS,
    },
  );
  if (limitError) {
    console.error("Could not check the upload limit.", limitError.message);
    return jsonResponse({ error: "Photo upload is temporarily unavailable." }, 503);
  }
  if (!allowed) {
    return jsonResponse(
      { error: "Reading limit reached or request too soon. Try again later." },
      429,
    );
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString();
  const { data: expiredUploads, error: expiredError } = await admin
    .from("board_uploads")
    .select("object_path")
    .is("consumed_at", null)
    .lt("expires_at", now.toISOString());
  if (expiredError) {
    console.error("Could not find expired upload receipts.", expiredError.message);
    return jsonResponse({ error: "Photo upload is temporarily unavailable." }, 503);
  }
  if (expiredUploads?.length) {
    const { error: storageCleanupError } = await admin.storage
      .from("board-images")
      .remove(expiredUploads.map((upload) => upload.object_path));
    if (storageCleanupError) {
      console.error("Could not remove expired uploaded photos.", storageCleanupError.message);
      return jsonResponse(
        { error: "Photo upload is temporarily unavailable." },
        503,
      );
    }
  }
  const { error: receiptCleanupError } = await admin
    .from("board_uploads")
    .delete()
    .lt("expires_at", now.toISOString());
  if (receiptCleanupError) {
    console.error("Could not clean expired upload receipts.", receiptCleanupError.message);
    return jsonResponse({ error: "Photo upload is temporarily unavailable." }, 503);
  }

  const path = `${body.device_id}/${crypto.randomUUID()}.jpg`;
  const { data, error } = await admin.storage
    .from("board-images")
    .createSignedUploadUrl(path, { upsert: false });

  if (error || !data) {
    console.error("Could not create a signed board upload URL.", error?.message);
    return jsonResponse(
      { error: "Photo upload is temporarily unavailable. Try again." },
      503,
    );
  }

  const { error: receiptError } = await admin.from("board_uploads").insert({
    object_path: data.path,
    device_id: body.device_id,
    expires_at: expiresAt,
  });
  if (receiptError) {
    console.error("Could not create an upload receipt.", receiptError.message);
    return jsonResponse({ error: "Photo upload is temporarily unavailable." }, 503);
  }

  return jsonResponse(
    { path: data.path, signed_url: data.signedUrl, token: data.token },
    201,
  );
});
