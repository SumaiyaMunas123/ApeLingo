import { getDeviceId } from "./deviceId";
import { TERMS_VERSION } from "../config/legal";
import { imageBlobToBase64 } from "./prepareImage";

export type BoardReading = {
  original_text: string;
  text_language: "si" | "en";
  meaning_ta: string;
  meaning_en: string;
  verified: false;
  board_id: string | null;
  status: "pending" | "not_verified_yet";
  safety_flag: "face" | "number_plate" | "other" | null;
};

type ReadingInput =
  | { inputType: "text"; text: string; contribute: boolean }
  | {
      inputType: "photo";
      photo: Blob;
      contribute: boolean;
      photoConsent: boolean;
    };

function edgeUrl(
  functionName: string,
): { endpoint: URL; publishableKey: string } {
  const projectUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
  const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!projectUrl || !publishableKey) {
    throw new Error("Supabase is not configured. Check .env.local and restart Vite.");
  }

  let endpoint: URL;
  try {
    endpoint = new URL(`/functions/v1/${functionName}`, projectUrl);
  } catch {
    throw new Error("The configured Supabase project URL is invalid.");
  }
  if (endpoint.protocol !== "https:") {
    throw new Error("The Supabase project URL must use HTTPS.");
  }
  return { endpoint, publishableKey };
}

async function postFunction<T>(
  functionName: string,
  body: Record<string, unknown>,
): Promise<T> {
  const { endpoint, publishableKey } = edgeUrl(functionName);
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        apikey: publishableKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Could not reach Supabase. Check your connection and try again.");
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error(`Supabase returned an unreadable response (HTTP ${response.status}).`);
  }
  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      typeof (payload as Record<string, unknown>).error === "string"
        ? (payload as Record<string, string>).error
        : `Supabase could not process the reading (HTTP ${response.status}).`;
    throw new Error(message);
  }
  return payload as T;
}

export async function submitBoardReading(input: ReadingInput): Promise<BoardReading> {
  const base = {
    device_id: getDeviceId(),
    terms_version: TERMS_VERSION,
    input_type: input.inputType,
    contribute: input.contribute,
  };
  let body: Record<string, unknown>;

  if (input.inputType === "text") {
    body = { ...base, text: input.text };
  } else if (input.contribute) {
    if (!input.photoConsent) {
      throw new Error("Confirm photo storage before contributing this photo.");
    }
    const upload = await postFunction<{
      path: string;
      token: string;
    }>("create-board-upload", {
      device_id: base.device_id,
      terms_version: base.terms_version,
      photo_consent: true,
    });
    const { getSupabaseBrowserClient } = await import("./supabase");
    const { error } = await getSupabaseBrowserClient()
      .storage
      .from("board-images")
      .uploadToSignedUrl(upload.path, upload.token, input.photo, {
        contentType: "image/jpeg",
        upsert: false,
      });
    if (error) {
      throw new Error("Could not securely upload the photo. Try again.");
    }
    body = {
      ...base,
      photo_consent: true,
      upload_path: upload.path,
    };
  } else {
    body = {
      ...base,
      image_data: await imageBlobToBase64(input.photo),
    };
  }

  const response = await postFunction<{ reading: BoardReading }>(
    "read-board",
    body,
  );
  return response.reading;
}
