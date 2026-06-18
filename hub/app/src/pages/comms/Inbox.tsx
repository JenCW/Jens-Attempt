import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";

// Inbox page — read-only mirror of the triaged Comms log (source of truth).
// The comms agent triages into the source; the Hub displays, never writes back.

interface CommItem {
  id: string;
  subject: string;
  from: string;
  account: string;
  category: string;
  priority: string;
  summary: string;
  suggestedAction: string;
  draftStatus: string;
  needsJen: boolean;
  receivedAt: string | null;
  loggedAt: string | null;
}

interface CommsResp {
  ok: boolean;
  error?: string;
  items: CommItem[];
  counts: { needsJen: number; actionNeeded: number; total: number };
}

const CATEGORY_COLOR: Record<string, string> = {
  "Action Needed": "#b91c1c",
  "Reply Drafted": "#0e7490",
  "Awaiting Jen": "#d97706",
  "Waiting on Them": "rgba(16,34,42,0.55)",
  FYI: "rgba(16,34,42,0.45)",
  Personal: "#7c3aed",
  "Junk / Unsubscribe": "rgba(16,34,42,0.35)",
  Done: "#15803d",
};

const PRIORITY_RANK: Record<string, number> = {
  "🔥 Now": 0,
  Today: 1,
  "This Week": 2,
  Low: 3,
};

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="hub-section-card">
      <p className="hub-subsection-label">{label}</p>
      <div style={{ fontSize: "2rem", fontWeight: 600, color: "#10222a" }}>{value}</div>
    </div>
  );
}

export default function CommsInbox() {
  const { data: resp, isLoading } = useQuery<CommsResp>({
    queryKey: ["mission", "comms"],
    queryFn: () => fetchApi("/mission/comms"),
  });

  if (isLoading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="hub-skeleton" style={{ height: 48 }} />
        <div className="hub-skeleton" style={{ height: 200 }} />
      </div>
    );
  }
  if (!resp || !resp.ok) {
    return (
      <div className="hub-empty">
        Could not load comms{resp?.error ? ` — ${resp.error}` : ""}.
      </div>
    );
  }

  const items = [...resp.items].sort(
    (a, b) => (PRIORITY_RANK[a.priority] ?? 9) - (PRIORITY_RANK[b.priority] ?? 9)
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="hub-card-grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
        <Stat label="Needs Jen" value={resp.counts.needsJen} />
        <Stat label="Action Needed" value={resp.counts.actionNeeded} />
        <Stat label="Triaged" value={resp.counts.total} />
      </div>

      <div className="hub-section-card">
        <p className="hub-subsection-label">Triaged comms</p>
        {items.length === 0 ? (
          <p style={{ color: "rgba(16,34,42,0.5)" }}>Inbox clear.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {items.map((c, i) => (
              <div
                key={c.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  padding: "12px 0",
                  borderBottom: i < items.length - 1 ? "1px solid rgba(16,34,42,0.08)" : "none",
                  gap: 12,
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: 600, color: "#10222a", marginBottom: 2 }}>
                    {c.needsJen && <span style={{ color: "#b91c1c", marginRight: 6 }}>●</span>}
                    {c.subject}
                  </div>
                  {c.summary && (
                    <div style={{ fontSize: 12, color: "rgba(16,34,42,0.6)", marginBottom: 2 }}>
                      {c.summary}
                    </div>
                  )}
                  <div style={{ fontSize: 12, color: "rgba(16,34,42,0.45)" }}>{c.from}</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", flexShrink: 0 }}>
                  <span
                    style={{
                      fontSize: 10,
                      textTransform: "uppercase",
                      fontWeight: 700,
                      letterSpacing: 0.5,
                      color: CATEGORY_COLOR[c.category] ?? "rgba(16,34,42,0.5)",
                    }}
                  >
                    {c.category}
                  </span>
                  <div style={{ fontSize: 11, color: "rgba(16,34,42,0.4)", marginTop: 2 }}>{c.priority}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
