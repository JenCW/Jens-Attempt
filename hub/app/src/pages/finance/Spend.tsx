import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";

// Spend & Costs page — subscriptions, fees, cards, action items.
// Backed by hub-api /intelligence/spend (reads hub/outputs/company/finance/costs.json).

interface Sub {
  company: string;
  desc: string;
  type: string;
  monthly: number;
  chargedOn: string;
  standing: string;
  card: string;
  rec: string;
  notes: string;
}
interface Card {
  label: string;
  last4: string;
  note: string;
  health: string;
  account: string;
}
interface ActionItem {
  id: string;
  when: string;
  text: string;
  why: string;
  done: boolean;
}
interface Urgent {
  what: string;
  action: string;
  severity: string;
}
interface CostsData {
  meta: { title: string; lastReviewed: string; method: string; knownGaps: string[]; sourceAudit: string };
  totals: {
    recurringMonthly: number;
    workMonthly: number;
    personalMonthly: number;
    aiToolsMonthly: number;
    instantKillSavingsMonthly: number;
    oneTimeFoundMarToJun: number;
    feesAndWasteMarToJun: number;
  };
  urgent: Urgent[];
  cards: Card[];
  subscriptions: Sub[];
  actionItems: ActionItem[];
  computed: { failingCount: number; killSavings: number };
}
interface SpendResponse {
  ok: boolean;
  signal: string;
  severity: string;
  updatedAt: string | null;
  data: CostsData;
}

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(n);

function isFailing(s: Sub) {
  return /FAIL|UNPAID|DECLINED|LIEN/i.test(s.standing || "");
}
function recColor(rec: string) {
  if (/^KILL/i.test(rec)) return "#C00000";
  if (/^KEEP/i.test(rec)) return "#0B7A3B";
  return "#B26A00";
}

export default function FinanceSpend() {
  const { data: resp, isLoading, isError } = useQuery<SpendResponse>({
    queryKey: ["intelligence", "spend"],
    queryFn: () => fetchApi("/intelligence/spend"),
  });

  if (isLoading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="hub-skeleton" style={{ height: 48 }} />
        <div className="hub-skeleton" style={{ height: 120 }} />
        <div className="hub-skeleton" style={{ height: 280 }} />
      </div>
    );
  }
  if (isError || !resp || !resp.data) return <div className="hub-empty">Could not load Spend & Costs data.</div>;

  const { totals, urgent, cards, subscriptions, actionItems, meta, computed } = resp.data;
  const subsSorted = [...subscriptions].sort((a, b) => (b.monthly || 0) - (a.monthly || 0));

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
        {kpi("Recurring / mo", usd(totals.recurringMonthly))}
        {kpi("Work", usd(totals.workMonthly))}
        {kpi("Personal", usd(totals.personalMonthly))}
        {kpi("AI tools", usd(totals.aiToolsMonthly), "of recurring")}
        {kpi("Instant kill savings", usd(totals.instantKillSavingsMonthly), "clear cancels", "#0B7A3B")}
        {kpi("Failing now", String(computed.failingCount), "subscriptions", "#C00000")}
      </div>

      {/* Urgent */}
      {urgent?.length > 0 && (
        <div style={{ border: "1px solid #f3c2c2", background: "#fdecec", borderRadius: 12, padding: 16 }}>
          <div style={{ fontWeight: 700, color: "#C00000", marginBottom: 8 }}>🚨 Urgent</div>
          <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 6 }}>
            {urgent.map((u, i) => (
              <li key={i} style={{ fontSize: 14 }}>
                <strong>{u.what}</strong> — {u.action}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Action items */}
      <div>
        <h4 style={{ margin: "0 0 8px" }}>Do these in order</h4>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {actionItems.map((a) => (
            <div
              key={a.id}
              style={{
                display: "flex",
                gap: 10,
                alignItems: "flex-start",
                padding: "8px 12px",
                border: "1px solid var(--hub-border, #e5e7eb)",
                borderRadius: 8,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                  padding: "2px 8px",
                  borderRadius: 999,
                  background: /TODAY|Jun 12/.test(a.when) ? "#fdecec" : "#eef2ff",
                  color: /TODAY|Jun 12/.test(a.when) ? "#C00000" : "#3730a3",
                }}
              >
                {a.when}
              </span>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{a.text}</div>
                <div style={{ fontSize: 12, color: "#6b7280" }}>{a.why}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cards */}
      <div>
        <h4 style={{ margin: "0 0 8px" }}>Cards & accounts</h4>
        <div style={{ overflowX: "auto" }}>
          <table className="hub-table" style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "2px solid #e5e7eb" }}>
                <th style={{ padding: "6px 8px" }}>Card</th>
                <th style={{ padding: "6px 8px" }}>Last 4</th>
                <th style={{ padding: "6px 8px" }}>What it charges</th>
                <th style={{ padding: "6px 8px" }}>Health</th>
                <th style={{ padding: "6px 8px" }}>Bank account</th>
              </tr>
            </thead>
            <tbody>
              {cards.map((c, i) => (
                <tr key={i} style={{ borderBottom: "1px solid #f0f0f0" }}>
                  <td style={{ padding: "6px 8px" }}>{c.label}</td>
                  <td style={{ padding: "6px 8px", fontVariantNumeric: "tabular-nums" }}>{c.last4}</td>
                  <td style={{ padding: "6px 8px", color: "#6b7280" }}>{c.note}</td>
                  <td style={{ padding: "6px 8px", color: c.health === "failing" ? "#C00000" : c.health === "working" ? "#0B7A3B" : "#B26A00", fontWeight: 600 }}>
                    {c.health}
                  </td>
                  <td style={{ padding: "6px 8px", color: c.account ? "inherit" : "#b0b0b0" }}>{c.account || "— tell finance agent —"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Subscriptions */}
      <div>
        <h4 style={{ margin: "0 0 8px" }}>All recurring costs ({subsSorted.length})</h4>
        <div style={{ overflowX: "auto" }}>
          <table className="hub-table" style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "2px solid #e5e7eb" }}>
                <th style={{ padding: "6px 8px" }}>Company</th>
                <th style={{ padding: "6px 8px" }}>Type</th>
                <th style={{ padding: "6px 8px", textAlign: "right" }}>$/mo</th>
                <th style={{ padding: "6px 8px" }}>Charged</th>
                <th style={{ padding: "6px 8px" }}>Standing</th>
                <th style={{ padding: "6px 8px" }}>Card</th>
                <th style={{ padding: "6px 8px" }}>Call</th>
              </tr>
            </thead>
            <tbody>
              {subsSorted.map((s, i) => (
                <tr key={i} style={{ borderBottom: "1px solid #f0f0f0", background: isFailing(s) ? "#fdf2f2" : "transparent" }}>
                  <td style={{ padding: "6px 8px" }}>
                    <div style={{ fontWeight: 600 }}>{s.company}</div>
                    <div style={{ fontSize: 11, color: "#6b7280" }}>{s.desc}</div>
                  </td>
                  <td style={{ padding: "6px 8px" }}>{s.type}</td>
                  <td style={{ padding: "6px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                    {s.monthly ? usd(s.monthly) : "?"}
                  </td>
                  <td style={{ padding: "6px 8px", color: "#6b7280" }}>{s.chargedOn}</td>
                  <td style={{ padding: "6px 8px", color: isFailing(s) ? "#C00000" : "inherit" }}>{s.standing}</td>
                  <td style={{ padding: "6px 8px", color: "#6b7280" }}>{s.card}</td>
                  <td style={{ padding: "6px 8px", fontWeight: 700, color: recColor(s.rec) }}>{s.rec}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ fontSize: 12, color: "#6b7280", borderTop: "1px solid #eee", paddingTop: 10 }}>
        Last reviewed {meta.lastReviewed} · Source: {meta.sourceAudit}
        <br />
        Known gaps: {meta.knownGaps.join(" · ")}
      </div>
    </div>
  );
}
