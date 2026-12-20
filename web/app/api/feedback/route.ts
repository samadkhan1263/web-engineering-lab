// Lab 08: JSON API for the feedback collection at /api/feedback.
// GET  -> read a page of feedback (offset mode or cursor mode)
// POST -> create one feedback item (needs an Idempotency-Key header)
// All file access stays on the server inside lib/feedback.ts.
import { revalidatePath } from "next/cache";
import { addFeedback, getFeedback, type Feedback } from "@/lib/feedback";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;
const NAME_MAX = 80;
const MESSAGE_MAX = 1000;

// ---------- helpers ----------

function errorResponse(status: number, code: string, message: string): Response {
  return Response.json({ error: { code, message } }, { status });
}

// Only the public fields leave the server: no file paths, no idempotency data.
function toPublic(item: Feedback): Feedback {
  return { id: item.id, name: item.name, message: item.message };
}

// Reads one query parameter as a whole number (digits only).
// Returns undefined if absent, or an error message if the value is not allowed.
function readWholeNumber(
  params: URLSearchParams,
  name: string,
): { value?: number; error?: string } {
  const values = params.getAll(name);
  if (values.length === 0) return {};
  if (values.length > 1) return { error: `Query parameter "${name}" must appear only once.` };
  const raw = values[0];
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(Number(raw))) {
    return { error: `Query parameter "${name}" must be a non-negative whole number.` };
  }
  return { value: Number(raw) };
}

// ---------- GET /api/feedback ----------

export async function GET(request: Request): Promise<Response> {
  try {
    const params = new URL(request.url).searchParams;

    const limitResult = readWholeNumber(params, "limit");
    if (limitResult.error) return errorResponse(400, "INVALID_QUERY", limitResult.error);
    const limit = limitResult.value ?? DEFAULT_LIMIT;
    if (limit > MAX_LIMIT) {
      return errorResponse(400, "INVALID_QUERY", `Query parameter "limit" must be at most ${MAX_LIMIT}.`);
    }

    const offsetResult = readWholeNumber(params, "offset");
    if (offsetResult.error) return errorResponse(400, "INVALID_QUERY", offsetResult.error);

    const afterResult = readWholeNumber(params, "after");
    if (afterResult.error || afterResult.value === 0) {
      return errorResponse(400, "INVALID_QUERY", `Query parameter "after" must be a positive integer feedback ID.`);
    }

    if (offsetResult.value !== undefined && afterResult.value !== undefined) {
      return errorResponse(
        400,
        "INVALID_QUERY",
        `Use either "offset" (offset pagination) or "after" (cursor pagination), not both.`,
      );
    }

    const all = await getFeedback();

    // Cursor mode: items with id > after, oldest ID first.
    if (afterResult.value !== undefined) {
      const after = afterResult.value;
      const matching = all.filter((item) => item.id > after).sort((a, b) => a.id - b.id);
      const data = matching.slice(0, limit);
      const hasMore = matching.length > data.length;
      const lastId = data.length > 0 ? data[data.length - 1].id : after;
      return Response.json({
        data: data.map(toPublic),
        page: { limit, after, hasMore, nextCursor: hasMore ? lastId : null },
      });
    }

    // Offset mode (default): newest first.
    const offset = offsetResult.value ?? 0;
    const newestFirst = [...all].sort((a, b) => b.id - a.id);
    const data = newestFirst.slice(offset, offset + limit);
    const hasMore = offset + data.length < newestFirst.length;
    return Response.json({
      data: data.map(toPublic),
      page: { limit, offset, hasMore },
    });
  } catch {
    return errorResponse(500, "INTERNAL_ERROR", "Could not read feedback.");
  }
}

// ---------- POST /api/feedback ----------

interface NormalizedRequest {
  name: string;
  message: string;
}

interface IdempotencyRecord {
  request: string; // normalized request, as JSON text, for comparison
  result: Promise<Feedback>; // the created item (a promise while it is being saved)
}

// Process-local idempotency store: Idempotency-Key -> normalized request + result.
// Limitations are documented in API-NOTES.md (lost on restart, not shared between instances).
const idempotencyStore = new Map<string, IdempotencyRecord>();

// 1–100 visible ASCII characters (0x21 '!' to 0x7E '~'; no spaces or control characters).
const IDEMPOTENCY_KEY_PATTERN = /^[\x21-\x7E]{1,100}$/;

function validateBody(
  body: unknown,
): { value: NormalizedRequest; error?: undefined } | { error: string } {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { error: "Request body must be a JSON object with name and message." };
  }
  const { name, message } = body as Record<string, unknown>;

  if (name === undefined || name === null) return { error: "Name is required." };
  if (typeof name !== "string") return { error: "Name must be a string." };
  const trimmedName = name.trim();
  if (trimmedName === "") return { error: "Name is required." };
  if (Array.from(trimmedName).length > NAME_MAX) {
    return { error: `Name must be at most ${NAME_MAX} characters.` };
  }

  if (message === undefined || message === null) return { error: "Message is required." };
  if (typeof message !== "string") return { error: "Message must be a string." };
  const trimmedMessage = message.trim();
  if (trimmedMessage === "") return { error: "Message is required." };
  if (Array.from(trimmedMessage).length > MESSAGE_MAX) {
    return { error: `Message must be at most ${MESSAGE_MAX} characters.` };
  }

  return { value: { name: trimmedName, message: trimmedMessage } };
}

export async function POST(request: Request): Promise<Response> {
  try {
    // 1. Idempotency-Key header (400 if missing or invalid).
    const key = request.headers.get("Idempotency-Key");
    if (key === null) {
      return errorResponse(400, "IDEMPOTENCY_KEY_REQUIRED", "The Idempotency-Key header is required.");
    }
    if (!IDEMPOTENCY_KEY_PATTERN.test(key)) {
      return errorResponse(
        400,
        "INVALID_IDEMPOTENCY_KEY",
        "Idempotency-Key must be 1–100 visible ASCII characters.",
      );
    }

    // 2. Parse JSON safely (400 if malformed).
    let body: unknown;
    try {
      body = JSON.parse(await request.text());
    } catch {
      return errorResponse(400, "INVALID_JSON", "Request body must be valid JSON.");
    }

    // 3. Validate fields (422 if a well-formed body has invalid fields).
    const checked = validateBody(body);
    if (checked.error !== undefined) {
      return errorResponse(422, "VALIDATION_ERROR", checked.error);
    }
    const normalized = JSON.stringify(checked.value);

    // 4. Same key seen before?
    const existing = idempotencyStore.get(key);
    if (existing) {
      if (existing.request !== normalized) {
        return errorResponse(
          409,
          "IDEMPOTENCY_KEY_REUSED",
          "This Idempotency-Key was already used with a different request.",
        );
      }
      const original = await existing.result;
      return Response.json(toPublic(original), {
        status: 201,
        headers: { "Idempotency-Replayed": "true" },
      });
    }

    // 5. New key: record it before awaiting, so a second request with the same
    //    key that arrives while we are still saving waits for this same result.
    const result = addFeedback(checked.value.name, checked.value.message);
    idempotencyStore.set(key, { request: normalized, result });
    let created: Feedback;
    try {
      created = await result;
    } catch {
      idempotencyStore.delete(key); // nothing was saved, so allow a retry
      return errorResponse(500, "INTERNAL_ERROR", "Could not save feedback.");
    }

    revalidatePath("/feedback"); // the Lab 7 page shows the new item too
    return Response.json(toPublic(created), { status: 201 });
  } catch {
    return errorResponse(500, "INTERNAL_ERROR", "Something went wrong.");
  }
}
