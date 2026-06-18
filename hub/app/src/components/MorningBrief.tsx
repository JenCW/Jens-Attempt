import type { CSSProperties } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";

interface MorningBriefData {
  overnightRuns: { success: number; error: number; total: number };
  pendingTasks: number;
  overdueTasks: number;
  systemsLive: number;
  systemsTotal: number;
  overnightLeads: number;
  needsAttention: string[];
}

interface MorningBriefResponse {
  ok: boolean;
  signal: string;
  severity: "info" | "warning" | "action";
  updatedAt: string | null;
  data: MorningBriefData;
}

interface MarketLandscapeResponse {
  ok: boolean;
  data: {
    websiteAnalysis: {
      sitemapLive: boolean;
      robotsLive: boolean;
      status: string;
    };
    competitiveAnalysis: {
      researchCount: number;
      latestResearchFiles: string[];
    };
    marketAnalysis: {
      signalsCount: number;
      newLeads24h: number;
      marketResearchCount: number;
    };
  };
}

const SEVERITY_STYLES: Record<string, CSSProperties> = {
  info:    { border: "1px solid rgba(16,34,42,0.18)", background: "rgba(16,34,42,0.04)", color: "#17323d" },
  warning: { border: "1px solid rgba(173,96,8,0.3)", background: "rgba(245,158,11,0.08)", color: "#92600a" },
  action:  { border: "1px solid rgba(220,80,80,0.35)", background: "rgba(220,80,80,0.06)", color: "#c44040" },
};

export default function MorningBrief() {
  const { data: resp, isLoading, isError } = useQuery<MorningBriefResponse>({
    queryKey: ["morning-brief"],
    queryFn: () => fetchApi("/morning-brief"),
  });
  const { data: landscape } = useQuery<MarketLandscapeResponse>({
    queryKey: ["intelligence", "market-landscape"],
    queryFn: () => fetchApi("/intelligence/market-landscape"),
  });

  if (isLoading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div className="hub-skeleton" style={{ height: "20px", width: "60%" }} />
        <div className="hub-skeleton" style={{ height: "48px" }} />
        <div className="hub-skeleton" style={{ height: "120px" }} />
      </div>
    );
  }

  if (isError || !resp) {
    return <div className="hub-empty">Could not load morning brief</div>;
  }

  const { signal, severity, updatedAt, data } = resp;
  const mb = data as MorningBriefData;
  const severityStyle = SEVERITY_STYLES[severity] || SEVERITY_STYLES.info;
  const websiteHealthy = landscape?.data?.websiteAnalysis?.status === "healthy";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Signal bar */}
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
        <span style={{ fontSize: "14px", color: "#10222a", fontWeight: 500 }}>{signal}</span>
        {updatedAt && (
          <span style={{ marginLeft: "auto", fontFamily: '"Courier New", monospace', fontSize: "9px", color: "#6b7280" }}>
            {new Date(updatedAt).toLocaleTimeString()}
          </span>
        )}
      </div>

      {/* Big number cards — the 4 things Jen looks at first */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px" }}>
        <div style={{
          padding: "14px",
          border: `1px solid ${(mb?.overnightLeads ?? 0) > 0 ? "rgba(13,148,136,0.2)" : "rgba(0,0,0,0.06)"}`,
          borderRadius: "8px",
          background: (mb?.overnightLeads ?? 0) > 0 ? "rgba(13,148,136,0.04)" : "rgba(0,0,0,0.02)",
          display: "flex",
          flexDirection: "column",
          gap: "4px",
        }}>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1px", textTransform: "uppercase", color: "#0d7377", fontWeight: 600 }}>
            New Leads
          </span>
          <span style={{ fontSize: "28px", fontWeight: 600, color: (mb?.overnightLeads ?? 0) > 0 ? "#0d7377" : "#9ca3af", lineHeight: 1 }}>
            {mb?.overnightLeads ?? 0}
          </span>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", color: "#6b7280" }}>last 24h</span>
        </div>

        <div style={{
          padding: "14px",
          border: `1px solid ${(mb?.overdueTasks ?? 0) > 0 ? "rgba(220,80,80,0.2)" : "rgba(0,0,0,0.06)"}`,
          borderRadius: "8px",
          background: (mb?.overdueTasks ?? 0) > 0 ? "rgba(220,80,80,0.04)" : "rgba(0,0,0,0.02)",
          display: "flex",
          flexDirection: "column",
          gap: "4px",
        }}>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1px", textTransform: "uppercase", color: (mb?.overdueTasks ?? 0) > 0 ? "#c44040" : "#6b7280", fontWeight: 600 }}>
            Overdue
          </span>
          <span style={{ fontSize: "28px", fontWeight: 600, color: (mb?.overdueTasks ?? 0) > 0 ? "#c44040" : "#9ca3af", lineHeight: 1 }}>
            {mb?.overdueTasks ?? 0}
          </span>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", color: "#6b7280" }}>tasks</span>
        </div>

        <div style={{
          padding: "14px",
          border: "1px solid rgba(0,0,0,0.06)",
          borderRadius: "8px",
          background: "rgba(0,0,0,0.02)",
          display: "flex",
          flexDirection: "column",
          gap: "4px",
        }}>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1px", textTransform: "uppercase", color: "#6b7280", fontWeight: 600 }}>
            Pending
          </span>
          <span style={{ fontSize: "28px", fontWeight: 600, color: (mb?.pendingTasks ?? 0) > 0 ? "#10222a" : "#9ca3af", lineHeight: 1 }}>
            {mb?.pendingTasks ?? 0}
          </span>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", color: "#6b7280" }}>tasks</span>
        </div>

        <div style={{
          padding: "14px",
          border: `1px solid ${mb?.systemsLive === mb?.systemsTotal ? "rgba(34,197,94,0.2)" : "rgba(220,80,80,0.2)"}`,
          borderRadius: "8px",
          background: mb?.systemsLive === mb?.systemsTotal ? "rgba(34,197,94,0.04)" : "rgba(220,80,80,0.04)",
          display: "flex",
          flexDirection: "column",
          gap: "4px",
        }}>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1px", textTransform: "uppercase", color: mb?.systemsLive === mb?.systemsTotal ? "#15803d" : "#c44040", fontWeight: 600 }}>
            Systems
          </span>
          <span style={{ fontSize: "28px", fontWeight: 600, color: mb?.systemsLive === mb?.systemsTotal ? "#15803d" : "#c44040", lineHeight: 1 }}>
            {mb?.systemsLive ?? 0}/{mb?.systemsTotal ?? 0}
          </span>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", color: "#6b7280" }}>live</span>
        </div>
      </div>

      {/* Overnight runs */}
      <div style={{
        border: "1px solid rgba(0,0,0,0.06)",
        borderRadius: "8px",
        background: "rgba(0,0,0,0.02)",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
      }}>
        <span style={{ fontFamily: '"Poppins", sans-serif', fontSize: "13px", fontWeight: 600, color: "#10222a" }}>
          Overnight Runs
        </span>
        <div style={{ display: "flex", gap: "16px", alignItems: "baseline" }}>
          <span style={{ fontSize: "22px", fontWeight: 600, color: "#10222a", lineHeight: 1 }}>
            {mb?.overnightRuns?.total ?? 0}
          </span>
          <span style={{ fontSize: "13px", color: "#15803d", fontWeight: 500 }}>
            {mb?.overnightRuns?.success ?? 0} ok
          </span>
          {(mb?.overnightRuns?.error ?? 0) > 0 && (
            <span style={{ fontSize: "13px", color: "#c44040", fontWeight: 500 }}>
              {mb.overnightRuns.error} failed
            </span>
          )}
        </div>
      </div>

      {/* Market signals grid */}
      <div style={{
        border: "1px solid rgba(0,0,0,0.06)",
        borderRadius: "8px",
        background: "rgba(0,0,0,0.02)",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}>
        <span style={{ fontFamily: '"Poppins", sans-serif', fontSize: "13px", fontWeight: 600, color: "#10222a" }}>
          Market & Competitive
        </span>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
          <div style={{
            padding: "10px",
            border: `1px solid ${websiteHealthy ? "rgba(34,197,94,0.15)" : "rgba(220,80,80,0.15)"}`,
            borderRadius: "6px",
            background: websiteHealthy ? "rgba(34,197,94,0.03)" : "rgba(220,80,80,0.03)",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}>
            <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "0.8px", textTransform: "uppercase", color: websiteHealthy ? "#15803d" : "#c44040", fontWeight: 600 }}>
              Website
            </span>
            <span style={{ fontSize: "14px", fontWeight: 600, color: websiteHealthy ? "#15803d" : "#c44040", lineHeight: 1 }}>
              {websiteHealthy ? "Healthy" : "Check"}
            </span>
          </div>

          <div style={{
            padding: "10px",
            border: "1px solid rgba(99,102,241,0.15)",
            borderRadius: "6px",
            background: "rgba(99,102,241,0.03)",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}>
            <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "0.8px", textTransform: "uppercase", color: "#4338ca", fontWeight: 600 }}>
              Competitive
            </span>
            <span style={{ fontSize: "18px", fontWeight: 600, color: "#4338ca", lineHeight: 1 }}>
              {landscape?.data?.competitiveAnalysis?.researchCount ?? 0}
            </span>
            <span style={{ fontFamily: '"Courier New", monospace', fontSize: "8px", color: "#6b7280" }}>reports</span>
          </div>

          <div style={{
            padding: "10px",
            border: "1px solid rgba(13,148,136,0.15)",
            borderRadius: "6px",
            background: "rgba(13,148,136,0.03)",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}>
            <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "0.8px", textTransform: "uppercase", color: "#0d7377", fontWeight: 600 }}>
              Signals
            </span>
            <span style={{ fontSize: "18px", fontWeight: 600, color: "#0d7377", lineHeight: 1 }}>
              {landscape?.data?.marketAnalysis?.signalsCount ?? 0}
            </span>
            <span style={{ fontFamily: '"Courier New", monospace', fontSize: "8px", color: "#6b7280" }}>market signals</span>
          </div>
        </div>
      </div>

      {/* Needs attention */}
      {mb?.needsAttention?.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1.5px", textTransform: "uppercase", color: "#c44040", fontWeight: 600 }}>
            Needs Attention
          </span>
          {mb.needsAttention.map((item, i) => (
            <div key={i} style={{
              padding: "10px 12px",
              border: "1px solid rgba(220,80,80,0.15)",
              background: "rgba(220,80,80,0.03)",
              borderRadius: "4px",
              fontSize: "12px",
              color: "#c44040",
              fontWeight: 400,
            }}>
              {item}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
