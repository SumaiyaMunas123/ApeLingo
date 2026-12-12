export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

export async function readJsonObject(
  request: Request,
  maxBytes: number,
): Promise<Record<string, unknown> | Response> {
  const rawBody = await request.text();
  if (new TextEncoder().encode(rawBody).byteLength > maxBytes) {
    return jsonResponse({ error: "Request is too large." }, 413);
  }

  let value: unknown;
  try {
    value = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ error: "Request must be valid JSON." }, 400);
  }

  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return jsonResponse({ error: "Request body must be an object." }, 400);
  }

  return value as Record<string, unknown>;
}

export function isResponse(
  value: Record<string, unknown> | Response,
): value is Response {
  return value instanceof Response;
}

export function isDeviceId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[A-Za-z0-9._-]{8,128}$/.test(value)
  );
}
