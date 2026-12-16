/**
 * Abuse and spend guard for catalog-analyzer.
 *
 * The endpoint is reachable with the site's publishable key, so `verify_jwt`
 * stops nobody: every request has to be treated as anonymous and possibly
 * hostile, and every one that passes costs a paid model call. This module
 * holds the parts of that defence that need no Deno runtime, so vitest can
 * run them (src/lib/catalogAnalyzerGuard.test.ts):
 *
 * - a cap on the request body, checked before it is parsed;
 * - strict validation of every field, before any quota is spent;
 * - the client key: a salted SHA-256 of the caller's IP, never the IP itself;
 * - the call to `public.consume_ai_quota` (migration
 *   20261216120000_catalog_analyzer_rate_limit.sql), which counts in Postgres
 *   so the limit holds across edge-function isolates. If that call fails for
 *   any reason the guard fails closed: no count, no model call.
 */

/** Per-visitor allowance: analyses per clock hour (UTC) from one hashed IP. */
export const PER_CLIENT_HOURLY_LIMIT = 3;
/** Whole-site allowance: analyses per UTC day, across every visitor. */
export const GLOBAL_DAILY_LIMIT = 50;
/** The quota bucket name in the rate-limit table. */
export const QUOTA_FUNCTION_NAME = "catalog-analyzer";
/** A real request is about 250 bytes; anything near this is not from the page. */
export const MAX_BODY_BYTES = 2048;

export const MAX_ARTIST_NAME = 120;
export const MAX_CATALOG_SIZE = 100_000;
export const MAX_LABEL = 40;
export const MAX_TOTAL_STREAMS = 1e13;
export const MOM_GROWTH_RANGE = [-1000, 100_000] as const;

/** The genres the page offers. Anything else is not from the page. */
export const GENRES = [
  "Pop",
  "Hip-Hop",
  "R&B",
  "Rock",
  "Latin",
  "Electronic",
  "Country",
  "Jazz",
  "Classical",
] as const;

export interface StreamingContext {
  totalStreams: number;
  momGrowth: number;
  volatility: string;
  segment: string;
}

export interface AnalysisRequest {
  artistName: string;
  genre: string;
  /** Null when the caller did not give one. */
  catalogSize: number | null;
  streamingData: StreamingContext | null;
}

export type Validation =
  | { ok: true; value: AnalysisRequest }
  | { ok: false; error: string };

const fail = (error: string): Validation => ({ ok: false, error });

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Control characters have no place in a name or a label, and they help prompt tricks. */
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f]/;

function label(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (!text || text.length > max || CONTROL.test(text)) return null;
  return text;
}

/** A finite number, or a numeric string such as the page's `toFixed(1)`. */
function finite(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

/** Validates a parsed body. Rejects rather than trims: a page request never needs trimming. */
export function validateRequest(body: unknown): Validation {
  if (!isPlainObject(body)) return fail("The request body must be a JSON object.");

  const artistName = label(body.artistName, MAX_ARTIST_NAME);
  if (!artistName) {
    return fail(`artistName is required: text of 1–${MAX_ARTIST_NAME} characters.`);
  }

  let genre = "unspecified";
  if (body.genre !== undefined && body.genre !== null && body.genre !== "") {
    if (typeof body.genre !== "string" || !(GENRES as readonly string[]).includes(body.genre)) {
      return fail("genre must be one of the genres the page offers.");
    }
    genre = body.genre;
  }

  let catalogSize: number | null = null;
  if (body.catalogSize !== undefined && body.catalogSize !== null) {
    const n = body.catalogSize;
    if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > MAX_CATALOG_SIZE) {
      return fail(`Catalog size must be a whole number from 1 to ${MAX_CATALOG_SIZE.toLocaleString("en-US")}.`);
    }
    catalogSize = n;
  }

  let streamingData: StreamingContext | null = null;
  if (body.streamingData !== undefined && body.streamingData !== null) {
    const s = body.streamingData;
    if (!isPlainObject(s)) return fail("streamingData must be an object.");
    const totalStreams = finite(s.totalStreams);
    const momGrowth = finite(s.momGrowth);
    const volatility = label(s.volatility, MAX_LABEL);
    const segment = label(s.segment, MAX_LABEL);
    if (totalStreams === null || totalStreams < 0 || totalStreams > MAX_TOTAL_STREAMS) {
      return fail("streamingData.totalStreams is out of range.");
    }
    if (momGrowth === null || momGrowth < MOM_GROWTH_RANGE[0] || momGrowth > MOM_GROWTH_RANGE[1]) {
      return fail("streamingData.momGrowth is out of range.");
    }
    if (!volatility || !segment) {
      return fail(`streamingData.volatility and .segment must be text of 1–${MAX_LABEL} characters.`);
    }
    streamingData = { totalStreams, momGrowth, volatility, segment };
  }

  return { ok: true, value: { artistName, genre, catalogSize, streamingData } };
}

/**
 * Reads the body as text, refusing anything over `MAX_BODY_BYTES`. The
 * declared length is checked first so an oversized upload is turned away
 * without being read; the read text is measured too, because the header can
 * be absent or wrong.
 */
export async function readCappedBody(
  req: Request,
): Promise<{ ok: true; text: string } | { ok: false; status: 413 | 400; error: string }> {
  const tooLarge = { ok: false as const, status: 413 as const, error: "The request body is too large." };
  const declared = Number(req.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) return tooLarge;
  let text: string;
  try {
    text = await req.text();
  } catch {
    return { ok: false, status: 400, error: "The request body could not be read." };
  }
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) return tooLarge;
  return { ok: true, text };
}

/**
 * The caller's IP as the platform reports it. Cloudflare's header comes
 * first because a client cannot set it through Cloudflare; then the first
 * `x-forwarded-for` entry. Callers with neither share one bucket, which is
 * the conservative choice.
 */
export function clientIp(headers: Headers): string {
  const cf = headers.get("cf-connecting-ip")?.trim();
  if (cf) return cf;
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;
  return "unknown";
}

/** Salted SHA-256 of the IP, hex. The raw IP is never stored or logged. */
export async function hashClient(ip: string, salt: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${salt}:${ip}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export type QuotaDecision =
  | { ok: true }
  | { ok: false; status: 429 | 503; error: string; retryAfterSeconds?: number };

export const LIMITER_UNAVAILABLE =
  "AI analysis is temporarily unavailable: the usage limiter could not be checked, so no analysis was run.";

/** Seconds until the next UTC hour or UTC midnight. */
export function secondsUntilNext(unit: "hour" | "day", now = new Date()): number {
  const next = new Date(now);
  if (unit === "hour") next.setUTCHours(now.getUTCHours() + 1, 0, 0, 0);
  else next.setUTCHours(24, 0, 0, 0);
  return Math.max(1, Math.ceil((next.getTime() - now.getTime()) / 1000));
}

/**
 * Asks Postgres for one unit of quota. `consume_ai_quota` checks both limits
 * and counts the request in one locked transaction, so two isolates cannot
 * both take the last unit. Anything but a clean `ok` / `client` / `global`
 * answer is a failure, and a failure refuses the request.
 */
export async function consumeQuota(options: {
  supabaseUrl: string | undefined;
  serviceRoleKey: string | undefined;
  clientHash: string;
  fetchImpl?: typeof fetch;
  now?: Date;
}): Promise<QuotaDecision> {
  const { supabaseUrl, serviceRoleKey, clientHash, fetchImpl = fetch, now = new Date() } = options;
  const unavailable: QuotaDecision = { ok: false, status: 503, error: LIMITER_UNAVAILABLE };
  if (!supabaseUrl || !serviceRoleKey) return unavailable;

  let verdict: unknown;
  try {
    const res = await fetchImpl(`${supabaseUrl.replace(/\/+$/, "")}/rest/v1/rpc/consume_ai_quota`, {
      method: "POST",
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        p_function: QUOTA_FUNCTION_NAME,
        p_client_hash: clientHash,
        p_client_limit: PER_CLIENT_HOURLY_LIMIT,
        p_global_limit: GLOBAL_DAILY_LIMIT,
      }),
    });
    if (!res.ok) return unavailable;
    verdict = await res.json();
  } catch {
    return unavailable;
  }

  if (verdict === "ok") return { ok: true };
  if (verdict === "client") {
    return {
      ok: false,
      status: 429,
      error:
        `This demo allows ${PER_CLIENT_HOURLY_LIMIT} AI analyses per hour from each visitor, ` +
        `and you have used them. Please try again next hour.`,
      retryAfterSeconds: secondsUntilNext("hour", now),
    };
  }
  if (verdict === "global") {
    return {
      ok: false,
      status: 429,
      error:
        `This demo's daily allowance of ${GLOBAL_DAILY_LIMIT} AI analyses has been used. ` +
        `It resets at midnight UTC.`,
      retryAfterSeconds: secondsUntilNext("day", now),
    };
  }
  return unavailable;
}
