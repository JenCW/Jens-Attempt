// Vite env + localhost-fallback API client for marketing-agent-api.
const API_BASE =
  import.meta.env.VITE_MARKETING_API_URL ||
  (typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:4002"
    : "https://marketing-agent-api.onrender.com");

function request(path: string, init: RequestInit | undefined, apiKey: string | null): Promise<Response> {
  return fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(apiKey ? { "x-api-key": apiKey } : {}),
      ...init?.headers,
    },
  });
}

async function req(path: string, init?: RequestInit) {
  // No prompt on 401 — the launcher seeds agent_api_key via the URL hash
  // (see lib/api.ts). A missing key surfaces as a card error, not a popup storm.
  const res = await request(path, init, localStorage.getItem("agent_api_key"));
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(
      `${init?.method || "GET"} ${path} → ${res.status}: ${text.slice(0, 200)}`,
    );
  }
  return res.json();
}

export const marketingApi = {
  queue: () => req("/queue"),
  approve: (id: string, notes = "") =>
    req(`/approvals/${id}`, {
      method: "POST",
      body: JSON.stringify({ action: "approve", notes }),
    }),
  reject: (id: string, notes = "") =>
    req(`/approvals/${id}`, {
      method: "POST",
      body: JSON.stringify({ action: "reject", notes }),
    }),
  submitText: (text: string) =>
    req("/inputs/text", { method: "POST", body: JSON.stringify({ text }) }),
  submitYouTube: (url: string) =>
    req("/inputs/youtube", { method: "POST", body: JSON.stringify({ url }) }),
  signals: () => req("/radar/signals"),
  sources: () => req("/radar/sources"),
  scanNow: () => req("/radar/scan", { method: "POST" }),
  synthesizeNow: () => req("/radar/synthesize", { method: "POST" }),
  radarLog: () => req("/radar/log"),
};
