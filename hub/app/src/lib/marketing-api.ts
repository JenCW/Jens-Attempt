// Marketing agent API helper. Points at marketing-agent-api service.
// Set VITE_MARKETING_API_URL on Netlify to the deployed Render URL
// (defaults to localhost:4002 in dev, the Render service in prod).

const DEFAULT_API = import.meta.env.DEV
  ? "http://localhost:4002"
  : "https://marketing-agent-api.onrender.com";

const BASE = (
  (import.meta.env.VITE_MARKETING_API_URL as string | undefined) ?? DEFAULT_API
).replace(/\/$/, "");

import { getAgentKey, signalAuthFailure } from "./auth";

function request(path: string, init: RequestInit | undefined, apiKey: string | null): Promise<Response> {
  return fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(apiKey ? { "x-api-key": apiKey } : {}),
      ...init?.headers,
    },
  });
}

export async function marketingApi<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await request(path, init, getAgentKey());
  if (res.status === 401) {
    signalAuthFailure("agent");
    throw new Error("Not signed in (agent key missing or invalid)");
  }
  if (!res.ok) throw new Error(`Marketing API error ${res.status}`);
  return res.json();
}
