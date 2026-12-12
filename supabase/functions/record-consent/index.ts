import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const TERMS_VERSION = "1.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  const rawBody = await request.text();
  if (rawBody.length > 2048) {
    return jsonResponse({ error: "Request is too large." }, 413);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ error: "Request must be valid JSON." }, 400);
  }

  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return jsonResponse({ error: "Request body must be an object." }, 400);
  }

  const body = payload as Record<string, unknown>;
  if (body.accepted !== true || body.terms_version !== TERMS_VERSION) {
    return jsonResponse({ error: "The current terms must be accepted." }, 400);
  }

  if (
    typeof body.device_id !== "string" ||
    !/^[A-Za-z0-9._-]{8,128}$/.test(body.device_id)
  ) {
    return jsonResponse({ error: "A valid device id is required." }, 400);
  }

  const projectUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!projectUrl || !serviceRoleKey) {
    console.error("Supabase server credentials are not configured.");
    return jsonResponse({ error: "Consent storage is temporarily unavailable." }, 503);
  }

  let response: Response;
  try {
    response = await fetch(`${projectUrl}/rest/v1/consents`, {
      method: "POST",
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        device_id: body.device_id,
        terms_version: TERMS_VERSION,
      }),
    });
  } catch (error) {
    console.error("Consent database request failed.", error);
    return jsonResponse({ error: "Could not save your acceptance. Try again." }, 502);
  }

  if (!response.ok) {
    console.error("Consent database returned HTTP", response.status);
    return jsonResponse({ error: "Could not save your acceptance. Try again." }, 502);
  }

  return jsonResponse({ saved: true }, 201);
});
