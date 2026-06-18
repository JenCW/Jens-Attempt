import { randomBytes, createHash } from "node:crypto";

/**
 * Generate a URL-safe 32-character (~192 bit) random token for trade confirm links.
 */
export function generateConfirmToken() {
  return randomBytes(24).toString("base64url"); // 24 bytes → 32 chars base64url
}

/**
 * Stable one-way hash of a phone number; used when we want to bind a token to
 * a recipient without storing the raw phone in the URL or logs.
 */
export function hashPhone(phone) {
  return createHash("sha256").update(String(phone || "").replace(/\D/g, "")).digest("hex");
}

/**
 * Simple per-IP sliding-window rate check. Reads/writes confirm_rate_log.
 * Throws when over limit.
 */
export async function checkConfirmRateLimit(query, ip, tokenTried, {
  limit = 5,
  windowSeconds = 60,
} = {}) {
  const { rows } = await query(
    `SELECT COUNT(*)::int AS attempts
       FROM confirm_rate_log
      WHERE ip = $1 AND attempted_at > now() - ($2 || ' seconds')::interval`,
    [ip, String(windowSeconds)]
  );
  const attempts = rows[0]?.attempts ?? 0;
  if (attempts >= limit) {
    const err = new Error("Too many attempts. Try again later.");
    err.status = 429;
    throw err;
  }
}

/**
 * Log a confirm attempt (success or failure) for rate-limit tracking + audit.
 */
export async function logConfirmAttempt(query, ip, tokenTried, succeeded) {
  await query(
    `INSERT INTO confirm_rate_log (ip, token_tried, succeeded) VALUES ($1, $2, $3)`,
    [ip, tokenTried.slice(0, 32), !!succeeded]
  );
}
