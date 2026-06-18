import { nanoid } from "nanoid";
import { tquery as q } from "../db/client.js";

// Generate a unique 8-char URL-safe slug.
// ADR-001 H1b: the collision pre-check must run tenant-scoped (tquery) — under RLS a bare query
// sees zero rows and would think every slug is free. The `slug UNIQUE` column constraint is the
// hard global guarantee; this check just avoids the INSERT-retry in the common case.
export async function generateSlug() {
  let attempts = 0;
  while (attempts < 10) {
    const slug = nanoid(8);
    const { rows } = await q("SELECT id FROM documents WHERE slug = $1", [slug]);
    if (rows.length === 0) return slug;
    attempts++;
  }
  // Fallback: extend to 12 chars if 8-char space somehow exhausted
  return nanoid(12);
}
