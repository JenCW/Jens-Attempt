import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";

// Hub Wiring page — setup monitor for everything Jen asked to wire to the Hub.
// Backed by hub-api /intelligence/hub-wiring (reads hub/outputs/company/setup/hub-wiring.json).

type Status = "blocked" | "live" | "in_progress" | "not_wired" | "superseded";

interface Item {
  id: string;
  name: string;
  hub: string;
  what: string;
  status: Status;
  builtPct: number;
  youOwe: string;
  timeLeft: string;
  session: string;
  sessionId: string;
  date: string;
  priority: number;
}
interface WiringData {
  meta: { title: string; subtitle: string; lastReviewed: string; method: string; knownGaps: string[] };
  summary: { youInputMinutes: number; topAction: string };
  items: Item[];
  computed: { live: number; blocked: number; inProgress: number };
}
interface WiringResponse {
  ok: boolean;
  signal: string;
  severity: string;
  updatedAt: string | null;
  data: WiringData;
}

const STATUS_LABEL: Record<Status, string> = {
  blocked: "Built — waiting on you",
  live: "Wired & working",
  in_progress: "Being built",
  not_wired: "Not wired yet",
  superseded: "Superseded",
};
const STATUS_COLOR: Record<Status, { fg: string; bg: string; border: string }> = {
  blocked: { fg: "#C00000", bg: "#fdecec", border: "#f3c2c2" },
  live: { fg: "#0B7A3B", bg: "#eaf7ef", border: "#bfe6cd" },
  in_progress: { fg: "#B26A00", bg: "#fdf3e3", border: "#f0d9af" },
  not_wired: { fg: "#3730a3", bg: "#eef2ff", border: "#c7d2fe" },
  superseded: { fg: "#6b7280", bg: "#f3f4f6", border: "#e5e7eb" },
};

export default function HubWiring() {
  const { data: resp, isLoading, isError } = useQuery<WiringResponse>({
    queryKey: ["intelligence", "hub-wiring"],
    queryFn: () => fetchApi("/intelligence/hub-wiring"),
  });

  if (isLoading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="hub-skeleton" style={{ height: 48 }} />
        <div className="hub-skeleton" style={{ height: 100 }} />
        <div className="hub-skeleton" style={{ height: 280 }} />
      </div>
    );
  }
  if (isError || !resp || !resp.data) return <div className="hub-empty">Could not load Hub Wiring data.</div>;

  const { items, summary, meta, computed } = resp.data;
  const sorted = [...items].sort((a, b) => (a.priority || 99) - (b.priority || 99));

  const kpi = (label: string, value: string, sub?: string, color?: string) => (
    <div
      style={{
        flex: "1 1 150px",
        background: "var(--hub-card-bg, #fff)",
        border: "1px solid var(--hub-border, #e5e7eb)",
        borderRadius: 12,
        padding: "14px 16px",
      }}
    >
      <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.4 }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 700, color: color || "inherit", marginTop: 4 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>{sub}</div>}
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* KPIs */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        {kpi("Wired & working", String(computed.live), "", "#0B7A3B")}
        {kpi("Waiting on you", String(computed.blocked), "blocked items", "#C00000")}
        {kpi("Being built", String(computed.inProgress), "in progress", "#B26A00")}
        {kpi("Your input to unblock all", `~${summary.youInputMinutes} min`)}
      </div>

      {/* Top action */}
      {summary.topAction && (
        <div style={{ border: "1px solid #f0d9af", background: "#fdf6e9", borderRadius: 12, padding: 16 }}>
          <div style={{ fontWeight: 700, color: "#B26A00", marginBottom: 4 }}>Do this first</div>
          <div style={{ fontSize: 14 }}>{summary.topAction}</div>
        </div>
      )}

      {/* Items */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {sorted.map((i) => {
          const c = STATUS_COLOR[i.status];
          return (
            <div
              key={i.id}
              style={{
                border: "1px solid var(--hub-border, #e5e7eb)",
                borderRadius: 12,
                padding: "14px 16px",
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{i.name}</div>
                  <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>↳ {i.hub}</div>
                </div>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: 0.4,
                    whiteSpace: "nowrap",
                    padding: "4px 10px",
                    borderRadius: 999,
                    color: c.fg,
                    background: c.bg,
                    border: `1px solid ${c.border}`,
                  }}
                >
                  {STATUS_LABEL[i.status]}
                </span>
              </div>

              <div style={{ fontSize: 13.5, color: "#374151" }}>{i.what}</div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 24px" }}>
                <div style={{ flex: "1 1 220px" }}>
                  <div style={{ fontSize: 11, color: "#6b7280", textTransform: "uppercase", letterSpacing: 0.3 }}>You owe</div>
                  <div style={{ fontSize: 13, color: i.youOwe ? "#9a3412" : "#9ca3af" }}>{i.youOwe || "—"}</div>
                </div>
                <div style={{ flex: "0 1 180px" }}>
                  <div style={{ fontSize: 11, color: "#6b7280", textTransform: "uppercase", letterSpacing: 0.3 }}>Setup time left</div>
                  <div style={{ fontSize: 13 }}>{i.timeLeft}</div>
                </div>
              </div>

              {/* progress */}
              <div style={{ height: 6, background: "#eef0f3", borderRadius: 99, overflow: "hidden" }} title={`${i.builtPct}% built`}>
                <div style={{ height: "100%", width: `${i.builtPct}%`, background: c.fg }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#9ca3af" }}>
                <span>{i.builtPct}% built</span>
                <span style={{ fontVariantNumeric: "tabular-nums" }}>
                  {i.session} · {i.sessionId} · {i.date}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ fontSize: 12, color: "#6b7280", borderTop: "1px solid #eee", paddingTop: 10 }}>
        Last reviewed {meta.lastReviewed} · {meta.method}
        {meta.knownGaps?.length > 0 && (
          <>
            <br />
            Known gaps: {meta.knownGaps.join(" · ")}
          </>
        )}
      </div>
    </div>
  );
}
