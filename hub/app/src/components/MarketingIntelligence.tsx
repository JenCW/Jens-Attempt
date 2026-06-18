import type { CSSProperties } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";

interface WorkflowRun {
  executionId: string;
  workflowName: string;
  status: string;
  startedAt: string | null;
}

interface MarketingData {
  workflowRuns: {
    totalRuns: number;
    successRuns: number;
    errorRuns: number;
    lastRunAt: string | null;
    recent: WorkflowRun[];
  };
  linkedinDraftsCount: number;
  pendingPosts: number;
  readyToPublish?: number;
  publishedPosts?: number;
  blogLibraryCount?: number;
  queueCounts?: Record<string, number>;
  platformCounts?: Record<string, number>;
  signalCount?: number;
  lastSignalScanAt?: string | null;
  latestContentWeek: string | null;
  agentTelemetry?: {
    id: string;
    name: string;
    ok: boolean;
    severity: string;
    signal: string;
    updatedAt: string | null;
    summary: Record<string, unknown> | null;
  };
  interventionQueue?: {
    schemaVersion?: string;
    lane?: string;
    health?: string;
    queue: string;
    urgentCount: number;
    highCount: number;
    totalExceptions: number;
    nextAction: string;
    counts?: {
      urgentCount?: number;
      highCount?: number;
      atRiskCount?: number;
      totalExceptions?: number;
    };
    items: Array<{
      id: string;
      queue: string;
      priority: string;
      title: string;
      reason: string;
      nextAction: string;
      atRisk?: boolean;
    }>;
  };
}

interface IntelligenceResponse {
  ok: boolean;
  signal: string;
  severity: "info" | "warning" | "action";
  requiredAction: string;
  sourceStatus: string;
  updatedAt: string | null;
  data: Record<string, unknown>;
}

const SEVERITY_STYLES: Record<string, CSSProperties> = {
  info:    { border: "1px solid rgba(16,34,42,0.18)", background: "rgba(16,34,42,0.04)", color: "#17323d" },
  warning: { border: "1px solid rgba(173,96,8,0.3)", background: "rgba(245,158,11,0.08)", color: "#92600a" },
  action:  { border: "1px solid rgba(220,80,80,0.35)", background: "rgba(220,80,80,0.06)", color: "#c44040" },
};

const RUN_COLORS: Record<string, string> = {
  success: "#15803d",
  error: "#c44040",
  running: "#92600a",
};

function n(value: unknown): number {
  const v = Number(value);
  return Number.isFinite(v) ? v : 0;
}

export default function MarketingIntelligence() {
  const { data: resp, isLoading, isError } = useQuery<IntelligenceResponse>({
    queryKey: ["intelligence", "marketing"],
    queryFn: () => fetchApi("/intelligence/marketing"),
  });

  if (isLoading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div className="hub-skeleton" style={{ height: "20px", width: "60%" }} />
        <div className="hub-skeleton" style={{ height: "48px" }} />
        <div className="hub-skeleton" style={{ height: "180px" }} />
      </div>
    );
  }

  if (isError || !resp) {
    return <div className="hub-empty">Could not load marketing data</div>;
  }

  const { signal, severity, requiredAction, sourceStatus, updatedAt, data } = resp;
  const md = data as unknown as MarketingData;
  const runs = md?.workflowRuns?.recent?.slice(0, 5) ?? [];
  const platformCounts = Object.entries(md?.platformCounts ?? {});
  const queueCounts = md?.queueCounts ?? {};
  const severityStyle = SEVERITY_STYLES[severity] || SEVERITY_STYLES.info;

  const calendarLanes = [
    { label: "Pending", value: n(queueCounts.pending ?? md?.pendingPosts ?? 0), color: "#92600a", bg: "rgba(245,158,11,0.06)", border: "rgba(245,158,11,0.18)" },
    { label: "Approved", value: n(queueCounts.approved ?? md?.readyToPublish ?? 0), color: "#0d7377", bg: "rgba(13,148,136,0.06)", border: "rgba(13,148,136,0.18)" },
    { label: "Scheduled", value: n(queueCounts.reviewed ?? 0), color: "#1d4ed8", bg: "rgba(59,130,246,0.06)", border: "rgba(59,130,246,0.18)" },
    { label: "Posted", value: n(queueCounts.published ?? md?.publishedPosts ?? 0), color: "#15803d", bg: "rgba(34,197,94,0.06)", border: "rgba(34,197,94,0.18)" },
  ];

  const mediaItems = [
    { label: "Videos", value: n(platformCounts.find(([k]) => k.toLowerCase() === "video")?.[1] ?? queueCounts.video ?? 0), icon: "🎬" },
    { label: "Shorts", value: n(platformCounts.find(([k]) => k.toLowerCase() === "story")?.[1] ?? queueCounts.story ?? 0), icon: "⚡" },
    { label: "Blogs", value: n(md?.blogLibraryCount ?? queueCounts.blog ?? 0), icon: "📝" },
    { label: "Social", value: n((md?.pendingPosts ?? 0) + (md?.readyToPublish ?? 0)), icon: "📱" },
  ];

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

      {/* Next action */}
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

      {/* Content Calendar lanes */}
      <div style={{
        border: "1px solid rgba(59,130,246,0.12)",
        borderRadius: "8px",
        background: "rgba(59,130,246,0.02)",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}>
        <span style={{ fontFamily: '"Poppins", sans-serif', fontSize: "13px", fontWeight: 600, color: "#10222a" }}>
          Content Calendar
        </span>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px" }}>
          {calendarLanes.map((lane) => (
            <div
              key={lane.label}
              style={{
                border: `1px solid ${lane.border}`,
                background: lane.bg,
                borderRadius: "6px",
                padding: "12px",
                display: "flex",
                flexDirection: "column",
                gap: "4px",
                textAlign: "center",
              }}
            >
              <span style={{
                fontFamily: '"Courier New", monospace',
                fontSize: "9px",
                letterSpacing: "1px",
                textTransform: "uppercase",
                color: lane.color,
                fontWeight: 600,
              }}>
                {lane.label}
              </span>
              <span style={{ fontSize: "24px", fontWeight: 600, color: lane.value > 0 ? lane.color : "#9ca3af", lineHeight: 1 }}>
                {lane.value}
              </span>
            </div>
          ))}
        </div>
        {md?.latestContentWeek && (
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", color: "#6b7280" }}>
            Latest content week: {new Date(md.latestContentWeek).toLocaleDateString()}
          </span>
        )}
      </div>

      {/* Media To Create */}
      <div style={{
        border: "1px solid rgba(168,85,247,0.12)",
        borderRadius: "8px",
        background: "rgba(168,85,247,0.02)",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}>
        <span style={{ fontFamily: '"Poppins", sans-serif', fontSize: "13px", fontWeight: 600, color: "#10222a" }}>
          Media To Create
        </span>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px" }}>
          {mediaItems.map((item) => (
            <div
              key={item.label}
              style={{
                border: "1px solid rgba(0,0,0,0.06)",
                borderRadius: "6px",
                background: "rgba(0,0,0,0.02)",
                padding: "12px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <span style={{ fontSize: "20px" }}>{item.icon}</span>
              <span style={{ fontSize: "22px", fontWeight: 600, color: item.value > 0 ? "#10222a" : "#9ca3af", lineHeight: 1 }}>
                {item.value}
              </span>
              <span style={{
                fontFamily: '"Courier New", monospace',
                fontSize: "9px",
                letterSpacing: "0.8px",
                textTransform: "uppercase",
                color: "#6b7280",
              }}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Platform breakdown */}
      {platformCounts.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
          {platformCounts.map(([platform, count]) => (
            <span
              key={platform}
              style={{
                border: "1px solid rgba(0,0,0,0.08)",
                background: "rgba(0,0,0,0.03)",
                color: "#374151",
                borderRadius: "12px",
                padding: "4px 10px",
                fontSize: "10px",
                fontFamily: '"Courier New", monospace',
                letterSpacing: "0.5px",
                textTransform: "uppercase",
              }}
            >
              {platform}: {count}
            </span>
          ))}
        </div>
      )}

      {/* Signals + Strategy */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
        <div style={{
          border: "1px solid rgba(13,148,136,0.15)",
          borderRadius: "6px",
          background: "rgba(13,148,136,0.03)",
          padding: "14px",
          display: "flex",
          flexDirection: "column",
          gap: "4px",
        }}>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1px", textTransform: "uppercase", color: "#0d7377", fontWeight: 600 }}>
            Signals
          </span>
          <span style={{ fontSize: "22px", fontWeight: 600, color: (md?.signalCount ?? 0) > 0 ? "#0d7377" : "#9ca3af", lineHeight: 1 }}>
            {md?.signalCount ?? 0}
          </span>
          {md?.lastSignalScanAt && (
            <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", color: "#6b7280" }}>
              Scanned {new Date(md.lastSignalScanAt).toLocaleString()}
            </span>
          )}
        </div>
        <div style={{
          border: "1px solid rgba(99,102,241,0.15)",
          borderRadius: "6px",
          background: "rgba(99,102,241,0.03)",
          padding: "14px",
          display: "flex",
          flexDirection: "column",
          gap: "4px",
        }}>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1px", textTransform: "uppercase", color: "#4338ca", fontWeight: 600 }}>
            Blog Library
          </span>
          <span style={{ fontSize: "22px", fontWeight: 600, color: (md?.blogLibraryCount ?? 0) > 0 ? "#4338ca" : "#9ca3af", lineHeight: 1 }}>
            {md?.blogLibraryCount ?? 0}
          </span>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", color: "#6b7280" }}>
            articles published
          </span>
        </div>
      </div>

      {/* Intervention queue */}
      {md?.interventionQueue && (
        <div style={{
          border: "1px solid rgba(220,80,80,0.15)",
          borderRadius: "6px",
          background: "rgba(220,80,80,0.03)",
          padding: "14px",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}>
          <span style={{ fontFamily: '"Poppins", sans-serif', fontSize: "12px", fontWeight: 600, color: "#c44040" }}>
            Needs Attention
          </span>
          {md.interventionQueue.items?.slice(0, 3).map((item) => (
            <div
              key={item.id}
              style={{
                background: "rgba(255,255,255,0.6)",
                border: "1px solid rgba(0,0,0,0.06)",
                borderRadius: "4px",
                padding: "8px 10px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: "12px", color: "#10222a", fontWeight: 500 }}>{item.title}</span>
                <span style={{ fontSize: "9px", fontFamily: '"Courier New", monospace', color: item.priority === "urgent" ? "#c44040" : "#92600a", textTransform: "uppercase", fontWeight: 600 }}>
                  {item.priority}
                </span>
              </div>
              <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "2px" }}>{item.reason}</div>
            </div>
          ))}
        </div>
      )}

      {/* Recent runs */}
      {runs.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1.5px", textTransform: "uppercase", color: "#6b7280" }}>
            Recent Runs
          </span>
          {runs.map((run) => (
            <div key={run.executionId} style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "8px 10px",
              border: "1px solid rgba(0,0,0,0.06)",
              borderRadius: "4px",
              background: "rgba(0,0,0,0.02)",
            }}>
              <span style={{ fontSize: "12px", color: "#374151", fontWeight: 400, flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {run.workflowName}
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0, marginLeft: "10px" }}>
                <span style={{
                  fontSize: "9px",
                  fontFamily: '"Courier New", monospace',
                  fontWeight: 600,
                  color: RUN_COLORS[run.status.toLowerCase()] ?? "#374151",
                  textTransform: "uppercase",
                }}>
                  {run.status}
                </span>
                {run.startedAt && (
                  <span style={{ fontSize: "9px", fontFamily: '"Courier New", monospace', color: "#9ca3af" }}>
                    {new Date(run.startedAt).toLocaleTimeString()}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Agent telemetry */}
      {md?.agentTelemetry && (
        <div style={{
          padding: "12px 14px",
          border: "1px solid rgba(0,0,0,0.06)",
          borderRadius: "6px",
          background: "rgba(0,0,0,0.02)",
          display: "flex",
          flexDirection: "column",
          gap: "4px",
        }}>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1.5px", textTransform: "uppercase", color: "#6b7280" }}>
            Marketing Agent
          </span>
          <span style={{ fontSize: "12px", color: "#374151" }}>{md.agentTelemetry.signal}</span>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", color: "#9ca3af" }}>
            {md.agentTelemetry.updatedAt
              ? `Last run ${new Date(md.agentTelemetry.updatedAt).toLocaleString()}`
              : "No run recorded"}
          </span>
        </div>
      )}
    </div>
  );
}
