import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { corsHeaders, isDeviceId, isResponse, jsonResponse, readJsonObject } from "../_shared/http.ts";
import { readBoard } from "../_shared/gemini.ts";
import {
  getAdminClient,
  hasCurrentConsent,
  DAILY_AI_CAP,
  AI_COOLDOWN_SECONDS,
  TERMS_VERSION,
} from "../_shared/security.ts";
import type { BoardReading } from "../_shared/gemini.ts";

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const MAX_BODY_BYTES = 4_300_000;

function isBase64(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length % 4 === 0 &&
    /^[A-Za-z0-9+/]+={0,2}$/.test(value)
  );
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

function isJpeg(bytes: Uint8Array): boolean {
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8;
}

function getSafetyFlag(
  containsFace: boolean,
  containsNumberPlate: boolean,
): "face" | "number_plate" | "other" | null {
  if (containsFace && containsNumberPlate) return "other";
  if (containsFace) return "face";
  if (containsNumberPlate) return "number_plate";
  return null;
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  const body = await readJsonObject(request, MAX_BODY_BYTES);
  if (isResponse(body)) return body;

  const deviceId = body.device_id;
  const inputType = body.input_type;
  const contribute = body.contribute === true;
  if (
    !isDeviceId(deviceId) ||
    body.terms_version !== TERMS_VERSION ||
    (inputType !== "text" && inputType !== "photo")
  ) {
    return jsonResponse({ error: "The request is missing valid required fields." }, 400);
  }

  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (inputType === "text" && (text.length < 1 || text.length > 5000)) {
    return jsonResponse(
      { error: "Enter board text between 1 and 5,000 characters." },
      400,
    );
  }

  if (inputType === "photo" && body.photo_consent !== true && contribute) {
    return jsonResponse(
      { error: "Separate photo-storage consent is required to contribute a photo." },
      400,
    );
  }

  let admin: ReturnType<typeof getAdminClient>;
  try {
    admin = getAdminClient();
    if (!(await hasCurrentConsent(admin, deviceId))) {
      return jsonResponse(
        { error: "Accept the current Terms before using board reading." },
        403,
      );
    }
  } catch (error) {
    console.error("Could not verify reading consent.", error);
    return jsonResponse(
      { error: "Consent verification is temporarily unavailable." },
      503,
    );
  }

  let imageData: string | null = null;
  let uploadedPath: string | null = null;
  if (inputType === "photo") {
    if (contribute) {
      uploadedPath =
        typeof body.upload_path === "string" ? body.upload_path : null;
      const fileName = uploadedPath?.startsWith(`${deviceId}/`)
        ? uploadedPath.slice(deviceId.length + 1)
        : "";
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$/.test(fileName)) {
        return jsonResponse({ error: "The contribution photo is invalid." }, 400);
      }

      const { data: receipt, error: receiptError } = await admin
        .from("board_uploads")
        .update({ consumed_at: new Date().toISOString() })
        .eq("object_path", uploadedPath)
        .eq("device_id", deviceId)
        .is("consumed_at", null)
        .gt("expires_at", new Date().toISOString())
        .select("object_path")
        .maybeSingle();
      if (receiptError) {
        console.error("Could not validate the signed upload.", receiptError.message);
        return jsonResponse({ error: "Photo upload verification failed." }, 503);
      }
      if (!receipt) {
        return jsonResponse(
          { error: "This photo upload has expired or was already used." },
          400,
        );
      }

      const { data: file, error } = await admin.storage
        .from("board-images")
        .download(uploadedPath);
      if (error || !file) {
        console.error("Could not read the uploaded contribution photo.", error?.message);
        return jsonResponse({ error: "Could not read the uploaded photo." }, 400);
      }

      const bytes = new Uint8Array(await file.arrayBuffer());
      if (bytes.byteLength > MAX_IMAGE_BYTES || file.type !== "image/jpeg" || !isJpeg(bytes)) {
        await admin.storage.from("board-images").remove([uploadedPath]);
        return jsonResponse(
          { error: "Photo must be a JPEG no larger than 3 MB." },
          413,
        );
      }
      imageData = bytesToBase64(bytes);
    } else {
      if (!isBase64(body.image_data)) {
        return jsonResponse({ error: "A valid photo is required." }, 400);
      }
      let decoded: Uint8Array;
      try {
        decoded = Uint8Array.from(atob(body.image_data), (character) =>
          character.charCodeAt(0)
        );
      } catch {
        return jsonResponse({ error: "The photo data is invalid." }, 400);
      }
      if (decoded.byteLength > MAX_IMAGE_BYTES) {
        return jsonResponse(
          { error: "Photo must be no larger than 3 MB after resizing." },
          413,
        );
      }
      if (!isJpeg(decoded)) {
        return jsonResponse({ error: "Photo must be a processed JPEG image." }, 415);
      }
      imageData = body.image_data;
    }
  }

  if (!(inputType === "photo" && contribute)) {
    const { data: allowed, error: limitError } = await admin.rpc(
      "consume_ai_call",
      {
        p_device_id: deviceId,
        p_daily_limit: DAILY_AI_CAP,
        p_cooldown_seconds: AI_COOLDOWN_SECONDS,
      },
    );
    if (limitError) {
      console.error("Could not check the AI usage limit.", limitError.message);
      return jsonResponse(
        { error: "AI reading is temporarily unavailable." },
        503,
      );
    }
    if (!allowed) {
      return jsonResponse(
        { error: "Reading limit reached or request too soon. Try again later." },
        429,
      );
    }
  }

  let reading: BoardReading;
  try {
    reading = await readBoard(
      inputType === "text" ? text : null,
      imageData ? { data: imageData, mimeType: "image/jpeg" } : null,
    );
  } catch (error) {
    console.error("Board reading failed.", error);
    if (uploadedPath) {
      const { error: cleanupError } = await admin.storage
        .from("board-images")
        .remove([uploadedPath]);
      if (cleanupError) {
        console.error("Could not clean up an unprocessed contribution photo.", cleanupError.message);
      }
    }
    return jsonResponse(
      {
        error:
          error instanceof Error
            ? error.message
            : "AI reading failed. Try again.",
      },
      502,
    );
  }

  if (reading.unsafe_input) {
    if (uploadedPath) {
      const { error } = await admin.storage
        .from("board-images")
        .remove([uploadedPath]);
      if (error) {
        console.error("Could not remove an unsafe contribution photo.", error.message);
      }
    }
    return jsonResponse(
      { error: "This input could not be processed under the safety rules." },
      422,
    );
  }

  let boardId: string | null = null;
  if (contribute) {
    const safetyFlag = getSafetyFlag(
      reading.contains_face,
      reading.contains_number_plate,
    );
    const { data: board, error } = await admin
      .from("boards")
      .insert({
        image_path: inputType === "photo" ? uploadedPath : null,
        text_original: reading.original_text.trim(),
        text_language: reading.text_language,
        meaning_ta: reading.meaning_ta.trim(),
        meaning_en: reading.meaning_en.trim(),
        source: inputType,
        status: "pending",
        safety_flag: safetyFlag,
        device_id: deviceId,
        photo_mode: "contribute",
        photo_consent_at:
          inputType === "photo" ? new Date().toISOString() : null,
      })
      .select("id")
      .single();

    if (error || !board) {
      console.error("Could not save the pending board.", error?.message);
      if (uploadedPath) {
        const { error: cleanupError } = await admin.storage
          .from("board-images")
          .remove([uploadedPath]);
        if (cleanupError) {
          console.error("Could not clean up an unsaved contribution photo.", cleanupError.message);
        }
      }
      return jsonResponse(
        { error: "The reading could not be saved for review. Try again." },
        503,
      );
    }
    boardId = board.id;
  }

  return jsonResponse(
    {
      reading: {
        original_text: reading.original_text.trim(),
        text_language: reading.text_language,
        meaning_ta: reading.meaning_ta.trim(),
        meaning_en: reading.meaning_en.trim(),
        verified: false,
        board_id: boardId,
        status: contribute ? "pending" : "not_verified_yet",
        safety_flag: getSafetyFlag(
          reading.contains_face,
          reading.contains_number_plate,
        ),
      },
    },
    200,
  );
});
