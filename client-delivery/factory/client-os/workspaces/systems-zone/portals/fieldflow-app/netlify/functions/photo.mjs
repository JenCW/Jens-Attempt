import { getStore } from "@netlify/blobs";

/**
 * Serves photos from the `fieldflow-photos` Netlify Blob store.
 * Route: /.netlify/functions/photo/<url-encoded-key>
 * Public (no auth) — photos get cached at the CDN edge for 24h.
 */
export default async (req) => {
  const url = new URL(req.url);
  // path = /.netlify/functions/photo/<key>
  const parts = url.pathname.split("/.netlify/functions/photo/");
  if (parts.length < 2 || !parts[1]) {
    return new Response("Not found", { status: 404 });
  }
  const key = decodeURIComponent(parts[1]);

  const store = getStore({ name: "fieldflow-photos", consistency: "strong" });
  const blob = await store.getWithMetadata(key, { type: "arrayBuffer" });
  if (!blob) return new Response("Not found", { status: 404 });

  return new Response(blob.data, {
    status: 200,
    headers: {
      "Content-Type": blob.metadata?.contentType || "image/jpeg",
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
    },
  });
};
