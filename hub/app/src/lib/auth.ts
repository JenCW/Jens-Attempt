// Central auth for the Hub.
//
// The Hub's data lives behind two access keys: hub_write_key (hub-api) and
// agent_api_key (sales + marketing APIs). They were only ever delivered by a
// one-time URL hash from the macOS launcher. Open the Hub any other way — a
// bookmark, a typed address, a different browser, cleared storage — and there
// was no key, every authed call 401'd, and the UI rendered empty. An empty
// queue and a 401 looked identical, so the Hub silently showed "all clear"
// when it had actually failed to load. This module makes auth failure loud and
// gives a recovery path (the sign-in banner) that does not need the launcher.

export const HUB_KEY = "hub_write_key";
export const AGENT_KEY = "agent_api_key";
export const AUTH_FAILED_EVENT = "bf-auth-failed";

export function getHubKey(): string | null {
  try {
    return localStorage.getItem(HUB_KEY);
  } catch {
    return null;
  }
}

export function getAgentKey(): string | null {
  try {
    return localStorage.getItem(AGENT_KEY);
  } catch {
    return null;
  }
}

export function setKeys(next: { hubKey?: string; agentKey?: string }): void {
  try {
    if (next.hubKey != null) localStorage.setItem(HUB_KEY, next.hubKey.trim());
    if (next.agentKey != null) localStorage.setItem(AGENT_KEY, next.agentKey.trim());
  } catch {
    // sandboxed context without localStorage — nothing to persist
  }
}

export function hasAnyKey(): boolean {
  return !!(getHubKey() || getAgentKey());
}

// Broadcast that an authed request was rejected. The sign-in banner listens and
// opens so a missing, stale, or rotated key surfaces instead of an empty UI.
export function signalAuthFailure(which: "hub" | "agent"): void {
  try {
    window.dispatchEvent(new CustomEvent(AUTH_FAILED_EVENT, { detail: { which } }));
  } catch {
    // no window (SSR/sandbox) — nothing to signal
  }
}
