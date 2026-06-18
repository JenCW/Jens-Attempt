import type { CSSProperties } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";

interface Charge {
  id: string;
  amount: number;
  currency: string;
  created: number;
  description: string | null;
}

interface BalanceEntry {
  amount: number;
  currency: string;
}

interface FinancialData {
  recentCharges: Charge[];
  balance: {
    available: BalanceEntry[];
    pending: BalanceEntry[];
  };
  totalLast30Days: number;
}

interface IntelligenceResponse {
  ok: boolean;
  signal: string;
  severity: "info" | "warning" | "action";
  requiredAction: string;
  sourceStatus: string;
  updatedAt: string | null;
  data: FinancialData;
}

const SEVERITY_STYLES: Record<string, CSSProperties> = {
  info:    { border: "1px solid rgba(16,34,42,0.18)", background: "rgba(16,34,42,0.04)", color: "#17323d" },
  warning: { border: "1px solid rgba(173,96,8,0.3)", background: "rgba(245,158,11,0.08)", color: "#92600a" },
  action:  { border: "1px solid rgba(220,80,80,0.35)", background: "rgba(220,80,80,0.06)", color: "#c44040" },
};

function formatCurrency(amount: number, currency = "usd"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: 2,
  }).format(amount / 100);
}

export default function FinancialIntelligence() {
  const { data: resp, isLoading, isError } = useQuery<IntelligenceResponse>({
    queryKey: ["intelligence", "financial"],
    queryFn: () => fetchApi("/intelligence/financial"),
  });

  if (isLoading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div className="hub-skeleton" style={{ height: "20px", width: "60%" }} />
        <div className="hub-skeleton" style={{ height: "48px" }} />
        <div className="hub-skeleton" style={{ height: "140px" }} />
      </div>
    );
  }

  if (isError || !resp) {
    return <div className="hub-empty">Could not load financial data</div>;
  }

  const { signal, severity, requiredAction, sourceStatus, updatedAt, data } = resp;
  const fd = data as FinancialData;
  const recentCharges = fd?.recentCharges?.slice(0, 8) ?? [];
  const available = fd?.balance?.available ?? [];
  const pending = fd?.balance?.pending ?? [];
  const totalLast30Days = fd?.totalLast30Days ?? 0;
  const primaryCurrency = available[0]?.currency ?? "usd";
  const severityStyle = SEVERITY_STYLES[severity] || SEVERITY_STYLES.info;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Top bar */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
        <span style={{
          ...severityStyle,
          display: "inline-block",
          fontFamily: '"Courier New", monospace',
          fontSize: "10px",
          letterSpacing: "1.2px",
          textTransform: "uppercase" as const,
          padding: "3px 10px",
          borderRadius: "3px",
        }}>
          {severity}
        </span>
        <span style={{ fontSize: "13px", color: "#17323d", fontWeight: 400 }}>{signal}</span>
        <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "6px" }}>
          <span className={`hub-status-indicator ${sourceStatus === "connected" ? "live" : "offline"}`}>
            <span className="hub-status-dot" />
            {sourceStatus}
          </span>
          {updatedAt && (
            <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", color: "#6b7280" }}>
              {new Date(updatedAt).toLocaleTimeString()}
            </span>
          )}
        </span>
      </div>

      {/* Action */}
      {requiredAction && (
        <div style={{
          padding: "12px 16px",
          border: "1px solid rgba(173,96,8,0.15)",
          background: "rgba(245,158,11,0.04)",
          borderRadius: "6px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1.5px", textTransform: "uppercase" as const, color: "#92600a", fontWeight: 700, flexShrink: 0 }}>
            Action
          </span>
          <span style={{ fontSize: "13px", color: "#374151", fontWeight: 400 }}>{requiredAction}</span>
        </div>
      )}

      {/* Balance cards */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px" }}>
        {available.length > 0 && (
          <div style={{
            padding: "16px",
            border: "1px solid rgba(34,197,94,0.18)",
            borderRadius: "8px",
            background: "rgba(34,197,94,0.04)",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}>
            <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1px", textTransform: "uppercase", color: "#15803d", fontWeight: 600 }}>
              Available
            </span>
            <span style={{ fontSize: "24px", fontWeight: 600, color: "#15803d", lineHeight: 1 }}>
              {formatCurrency(available[0].amount, available[0].currency)}
            </span>
          </div>
        )}
        {pending.length > 0 && (
          <div style={{
            padding: "16px",
            border: "1px solid rgba(245,158,11,0.18)",
            borderRadius: "8px",
            background: "rgba(245,158,11,0.04)",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}>
            <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1px", textTransform: "uppercase", color: "#92600a", fontWeight: 600 }}>
              Pending
            </span>
            <span style={{ fontSize: "24px", fontWeight: 600, color: "#92600a", lineHeight: 1 }}>
              {formatCurrency(pending[0].amount, pending[0].currency)}
            </span>
          </div>
        )}
        <div style={{
          padding: "16px",
          border: "1px solid rgba(99,102,241,0.18)",
          borderRadius: "8px",
          background: "rgba(99,102,241,0.04)",
          display: "flex",
          flexDirection: "column",
          gap: "4px",
        }}>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1px", textTransform: "uppercase", color: "#4338ca", fontWeight: 600 }}>
            Last 30 Days
          </span>
          <span style={{ fontSize: "24px", fontWeight: 600, color: "#4338ca", lineHeight: 1 }}>
            {formatCurrency(totalLast30Days, primaryCurrency)}
          </span>
        </div>
      </div>

      {/* Recent charges */}
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1.5px", textTransform: "uppercase", color: "#6b7280" }}>
          Recent Charges
        </span>
        {recentCharges.length === 0 ? (
          <div className="hub-empty">No recent charges</div>
        ) : (
          <div style={{
            border: "1px solid rgba(0,0,0,0.06)",
            borderRadius: "6px",
            overflow: "hidden",
          }}>
            {recentCharges.map((charge, i) => (
              <div key={charge.id} style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 14px",
                background: i % 2 === 0 ? "rgba(0,0,0,0.02)" : "transparent",
                borderBottom: i < recentCharges.length - 1 ? "1px solid rgba(0,0,0,0.04)" : "none",
                gap: "12px",
              }}>
                <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: "1px" }}>
                  <span style={{ fontSize: "13px", color: "#10222a", fontWeight: 400, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {charge.description || "(no description)"}
                  </span>
                  <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", color: "#9ca3af" }}>
                    {new Date(charge.created * 1000).toLocaleDateString()}
                  </span>
                </div>
                <span style={{
                  fontFamily: '"Courier New", monospace',
                  fontSize: "13px",
                  color: "#10222a",
                  fontWeight: 600,
                  flexShrink: 0,
                }}>
                  {formatCurrency(charge.amount, charge.currency)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Future sections placeholder */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
        {["Subscriptions Due", "Receipts to Capture"].map((label) => (
          <div
            key={label}
            style={{
              padding: "14px",
              border: "1px dashed rgba(0,0,0,0.1)",
              borderRadius: "6px",
              background: "rgba(0,0,0,0.01)",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              opacity: 0.5,
            }}
          >
            <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1px", textTransform: "uppercase", color: "#9ca3af" }}>
              {label}
            </span>
            <span style={{ fontSize: "11px", color: "#9ca3af" }}>Coming soon</span>
          </div>
        ))}
      </div>
    </div>
  );
}
