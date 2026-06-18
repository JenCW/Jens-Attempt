// Proposals admin API helper. Points at proposals-app api service.
// Admin routes need X-Admin-Key — set VITE_PROPOSALS_ADMIN_KEY on Netlify.

const DEFAULT_API = import.meta.env.DEV
  ? "http://localhost:4004"
  : "https://proposals-app-api.onrender.com";

const BASE = (
  (import.meta.env.VITE_PROPOSALS_API_URL as string | undefined) ?? DEFAULT_API
).replace(/\/$/, "");

const ADMIN_KEY = (import.meta.env.VITE_PROPOSALS_ADMIN_KEY as string | undefined) ?? "";

export async function proposalsApi<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(ADMIN_KEY ? { "X-Admin-Key": ADMIN_KEY } : {}),
      ...init?.headers,
    },
    ...init,
  });
  if (!res.ok) throw new Error(`Proposals API error ${res.status}`);
  return res.json();
}

export const PROPOSALS_PUBLIC_URL = (
  (import.meta.env.VITE_PROPOSALS_PUBLIC_URL as string | undefined) ??
  "https://proposals-app.netlify.app"
).replace(/\/$/, "");
