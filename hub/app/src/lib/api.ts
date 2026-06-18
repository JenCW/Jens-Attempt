import { getHubKey, signalAuthFailure } from "./auth";

const BASE = import.meta.env.VITE_HUB_API_URL
  ? `${import.meta.env.VITE_HUB_API_URL.replace(/\/$/, "")}`
  : "";

// One-time key handoff via URL hash (#hubKey=..&agentKey=..), set by the local
// launcher so Jen never types keys. The hash never leaves the browser; it is
// stripped from the address bar immediately after being stored.
(() => {
  try {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const hub = params.get("hubKey");
    const agent = params.get("agentKey");
    if (hub) localStorage.setItem("hub_write_key", hub);
    if (agent) localStorage.setItem("agent_api_key", agent);
    if (hub || agent) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  } catch {
    // sandboxed contexts without history/localStorage — nothing to do
  }
})();

function request(url: string, init: RequestInit | undefined, key: string | null): Promise<Response> {
  return fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(key ? { "x-hub-key": key } : {}),
      ...init?.headers,
    },
  });
}

export async function fetchApi<T>(path: string, init?: RequestInit): Promise<T> {
  const url = BASE ? `${BASE}${path}` : `/api${path}`;
  const res = await request(url, init, getHubKey());
  if (res.status === 401) {
    // Loud, recoverable: open the sign-in banner instead of a window.prompt
    // (which fired per-card and was easy to dismiss into a silent-empty Hub).
    signalAuthFailure("hub");
    throw new Error("Not signed in (hub key missing or invalid)");
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || res.statusText);
  }
  return res.json();
}
