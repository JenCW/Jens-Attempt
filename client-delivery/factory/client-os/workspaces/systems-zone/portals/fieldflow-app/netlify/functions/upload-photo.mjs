import { getStore } from "@netlify/blobs";
import sharp from "sharp";

const DATA_URI_RE = /^data:([^;]+);base64,(.+)$/;

/**
 * Accepts a photo from the browser, strips EXIF + generates a thumbnail,
 * writes full + thumb to Netlify Blobs, returns public URLs.
 *
 * Body: { project_id, filename, data_uri }   (data URI = base64)
 * Returns: { url, thumbnail_url, width, height, bytes }
 */
export default async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "POST only" }), { status: 405 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "invalid JSON" }), { status: 400 });
  }

  const { project_id, filename, data_uri } = body || {};
  if (!project_id || !data_uri) {
    return new Response(JSON.stringify({ error: "project_id and data_uri required" }), { status: 400 });
  }

  const match = DATA_URI_RE.test(data_uri) ? data_uri.match(DATA_URI_RE) : null;
  if (!match) {
    return new Response(JSON.stringify({ error: "data_uri must be base64" }), { status: 400 });
  }
  const bytes = Buffer.from(match[2], "base64");

  // Strip metadata, normalize rotation, cap size, re-encode JPEG
  const full = await sharp(bytes)
    .rotate()
    .withMetadata({ exif: {}, icc: undefined })
    .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();
  const info = await sharp(full).metadata();

  const thumb = await sharp(full)
    .resize({ width: 600, height: 600, fit: "inside" })
    .jpeg({ quality: 75, mozjpeg: true })
    .toBuffer();

  const safeName = (filename || "photo").replace(/[^a-zA-Z0-9._-]/g, "_").replace(/\.[^/.]+$/, "");
  const ts = Date.now();
  const fullKey = `projects/${project_id}/photos/${ts}-${safeName}.jpg`;
  const thumbKey = `projects/${project_id}/thumbs/${ts}-${safeName}.jpg`;

  const store = getStore({ name: "fieldflow-photos", consistency: "strong" });
  await store.set(fullKey, full, { metadata: { contentType: "image/jpeg" } });
  await store.set(thumbKey, thumb, { metadata: { contentType: "image/jpeg" } });

  const base = process.env.URL || "";
  return new Response(
    JSON.stringify({
      ok: true,
      url: `${base}/.netlify/functions/photo/${encodeURIComponent(fullKey)}`,
      thumbnail_url: `${base}/.netlify/functions/photo/${encodeURIComponent(thumbKey)}`,
      width: info.width || null,
      height: info.height || null,
      bytes: full.length,
    }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
};
