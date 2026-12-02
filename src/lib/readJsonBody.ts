import { NextResponse } from "next/server";

const MAX_BODY_BYTES = 16384;
const MAX_CHUNKS = 1024;

const INVALID_FORM_BODY = {
  success: false,
  message: "Invalid form data.",
} as const;

type JsonObject = Record<string, unknown>;

type ReadJsonBodyResult =
  | { ok: true; value: JsonObject }
  | { ok: false; response: NextResponse };

function jsonError(status: 400 | 413) {
  return NextResponse.json(INVALID_FORM_BODY, { status });
}

function declaredLengthOverLimit(request: Request) {
  const header = request.headers.get("content-length");

  if (header === null) {
    return false;
  }

  const trimmed = header.trim();

  if (!/^\d+$/.test(trimmed)) {
    return false;
  }

  return Number(trimmed) > MAX_BODY_BYTES;
}

function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function cancelReader(reader: ReadableStreamDefaultReader<Uint8Array>) {
  try {
    await reader.cancel();
  } catch {
    // Cancellation is best-effort and must not change the HTTP response.
  }
}

export async function readJsonBody(
  request: Request,
): Promise<ReadJsonBodyResult> {
  if (declaredLengthOverLimit(request)) {
    return { ok: false, response: jsonError(413) };
  }

  if (!request.body) {
    return { ok: false, response: jsonError(400) };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  let chunkCount = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        break;
      }

      chunkCount += 1;

      if (chunkCount > MAX_CHUNKS) {
        await cancelReader(reader);
        return { ok: false, response: jsonError(413) };
      }

      if (!value || value.byteLength === 0) {
        continue;
      }

      total += value.byteLength;

      if (total > MAX_BODY_BYTES) {
        await cancelReader(reader);
        return { ok: false, response: jsonError(413) };
      }

      chunks.push(value);
    }
  } catch {
    await cancelReader(reader);
    return { ok: false, response: jsonError(400) };
  }

  reader.releaseLock();

  if (total === 0) {
    return { ok: false, response: jsonError(400) };
  }

  const decoder = new TextDecoder("utf-8", { fatal: true });
  let text = "";

  try {
    for (const chunk of chunks) {
      text += decoder.decode(chunk, { stream: true });
    }

    text += decoder.decode();
  } catch {
    return { ok: false, response: jsonError(400) };
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, response: jsonError(400) };
  }

  if (!isJsonObject(parsed)) {
    return { ok: false, response: jsonError(400) };
  }

  return { ok: true, value: parsed };
}
