import { useEffect, useState } from "react";
import { KeyRound, X } from "lucide-react";
import { getHubKey, getAgentKey, setKeys, hasAnyKey, AUTH_FAILED_EVENT } from "@/lib/auth";

// Loud, recoverable auth surface. Opens when no key is present on load, or when
// any authed request 401s mid-session. Pasting the keys persists them and
// reloads so every card refetches with the new credentials. This replaces the
// old silent failure (empty UI) and the window.prompt key entry.
export default function SignInBanner() {
  const [open, setOpen] = useState(!hasAnyKey());
  const [hubKey, setHubKey] = useState(getHubKey() ?? "");
  const [agentKey, setAgentKey] = useState(getAgentKey() ?? "");

  useEffect(() => {
    const onFail = () => setOpen(true);
    window.addEventListener(AUTH_FAILED_EVENT, onFail);
    return () => window.removeEventListener(AUTH_FAILED_EVENT, onFail);
  }, []);

  if (!open) return null;

  const canSave = hubKey.trim().length > 0 || agentKey.trim().length > 0;

  function save() {
    setKeys({ hubKey, agentKey });
    window.location.reload();
  }

  return (
    <div className="bf-signin-banner" role="alert">
      <div className="bf-signin-banner-row">
        <KeyRound size={15} strokeWidth={2} className="shrink-0" />
        <div className="bf-signin-banner-msg">
          <strong>Not signed in.</strong> Live data can't load without your access keys. Paste them
          to sign in — this saves to this browser, no launcher needed.
        </div>
        <button
          type="button"
          className="bf-signin-banner-dismiss"
          onClick={() => setOpen(false)}
          aria-label="Dismiss"
        >
          <X size={14} />
        </button>
      </div>
      <div className="bf-signin-banner-fields">
        <label>
          <span>Hub key</span>
          <input
            type="password"
            value={hubKey}
            onChange={(e) => setHubKey(e.target.value)}
            placeholder="hub_…"
            autoComplete="off"
            spellCheck={false}
          />
        </label>
        <label>
          <span>Agent key</span>
          <input
            type="password"
            value={agentKey}
            onChange={(e) => setAgentKey(e.target.value)}
            placeholder="sales / marketing key"
            autoComplete="off"
            spellCheck={false}
          />
        </label>
        <button type="button" className="bf-signin-banner-save" disabled={!canSave} onClick={save}>
          Save & reload
        </button>
      </div>
    </div>
  );
}
