import type { CSSProperties } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";

interface Lead {
  id: string;
  name: string;
  email: string | null;
  status: string;
  stage?: string;
  source: string | null;
  qualificationScore: number | null;
  score?: number | null;
  scoreBase?: number | null;
  scoreAi?: number | null;
  scoreTotal?: number | null;
  scoreConfidence?: number | null;
  replyStatus?: string | null;
  meetingBooked?: boolean;
  meetingBookedAt?: string | null;
  bookingUrl?: string | null;
  proposalId?: string | null;
  proposalSlug?: string | null;
  proposalStatus?: string | null;
  handoffStatus?: string | null;
  clientId?: string | null;
  createdAt: string | null;
  updatedAt?: string | null;
  blockedReasons?: string[];
}

interface SalesData {
  leads: Lead[];
  statusCounts: Record<string, number>;
  stageCounts?: Record<string, number>;
  recentCount: number;
  newCount: number;
  approvalQueueCount?: number;
  blockedCount?: number;
  freshnessMinutes?: number | null;
  nextBestAction?: string;
  scoredCount?: number;
  replyCount?: number;
  bookedCount?: number;
  proposalCount?: number;
  handoffCount?: number;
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

const BOARD_PIPELINE = [
  { label: "New", key: "new" },
  { label: "Prospected", key: "prospected" },
  { label: "Enriched", key: "enriched" },
  { label: "Scored", key: "scored" },
];

const BOARD_OUTREACH = [
  { label: "Drafted", key: "drafted" },
  { label: "Approved", key: "approved" },
  { label: "Sent", key: "sent" },
  { label: "Replied", key: "replied" },
  { label: "F/U Wk 1", key: "follow up 1" },
  { label: "F/U Wk 2", key: "follow up 2" },
  { label: "F/U Wk 3", key: "follow up 3" },
  { label: "F/U Wk 4", key: "follow up 4" },
];

const BOARD_OUTCOMES = [
  { label: "Booked", key: "booked" },
  { label: "Proposal Sent", key: "proposal sent" },
  { label: "Signed", key: "signed" },
  { label: "Closed Won", key: "closed" },
];

const STAGE_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  new:              { bg: "rgba(201,168,76,0.08)", border: "rgba(201,168,76,0.25)", text: "#92600a" },
  prospected:       { bg: "rgba(201,168,76,0.06)", border: "rgba(201,168,76,0.2)", text: "#92600a" },
  enriched:         { bg: "rgba(13,148,136,0.06)", border: "rgba(13,148,136,0.2)", text: "#0d7377" },
  scored:           { bg: "rgba(13,148,136,0.08)", border: "rgba(13,148,136,0.25)", text: "#0d7377" },
  drafted:          { bg: "rgba(99,102,241,0.06)", border: "rgba(99,102,241,0.2)", text: "#4338ca" },
  approved:         { bg: "rgba(59,130,246,0.06)", border: "rgba(59,130,246,0.2)", text: "#1d4ed8" },
  sent:             { bg: "rgba(59,130,246,0.08)", border: "rgba(59,130,246,0.25)", text: "#1d4ed8" },
  replied:          { bg: "rgba(14,165,233,0.08)", border: "rgba(14,165,233,0.25)", text: "#0369a1" },
  "follow up 1":    { bg: "rgba(156,163,175,0.06)", border: "rgba(156,163,175,0.2)", text: "#4b5563" },
  "follow up 2":    { bg: "rgba(156,163,175,0.06)", border: "rgba(156,163,175,0.2)", text: "#4b5563" },
  "follow up 3":    { bg: "rgba(156,163,175,0.06)", border: "rgba(156,163,175,0.2)", text: "#4b5563" },
  "follow up 4":    { bg: "rgba(156,163,175,0.06)", border: "rgba(156,163,175,0.2)", text: "#4b5563" },
  booked:           { bg: "rgba(168,85,247,0.06)", border: "rgba(168,85,247,0.2)", text: "#7c3aed" },
  "proposal sent":  { bg: "rgba(168,85,247,0.08)", border: "rgba(168,85,247,0.25)", text: "#7c3aed" },
  signed:           { bg: "rgba(34,197,94,0.08)", border: "rgba(34,197,94,0.25)", text: "#15803d" },
  closed:           { bg: "rgba(34,197,94,0.1)", border: "rgba(34,197,94,0.3)", text: "#15803d" },
};

function normalizeStage(value: string | undefined | null): string {
  return String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

function stageColor(key: string) {
  return STAGE_COLORS[key] ?? { bg: "rgba(0,0,0,0.03)", border: "rgba(0,0,0,0.08)", text: "#4b5563" };
}

function normalizeInterventionQueue(input: SalesData["interventionQueue"]) {
  const items = Array.isArray(input?.items) ? input.items : [];
  const urgentCount = Number(input?.counts?.urgentCount ?? input?.urgentCount ?? 0);
  const highCount = Number(input?.counts?.highCount ?? input?.highCount ?? 0);
  const atRiskCount = Number(input?.counts?.atRiskCount ?? urgentCount + highCount);
  const totalExceptions = Number(input?.counts?.totalExceptions ?? input?.totalExceptions ?? atRiskCount);
  return { urgentCount, highCount, atRiskCount, totalExceptions, nextAction: input?.nextAction || "No action needed", items };
}

function BoardLane({
  title,
  stages,
  statusCounts,
  leadsByStage,
  accent,
}: {
  title: string;
  stages: { label: string; key: string }[];
  statusCounts: Record<string, number>;
  leadsByStage: Record<string, Lead[]>;
  accent: string;
}) {
  const total = stages.reduce((sum, s) => sum + Number(statusCounts[s.label] ?? statusCounts[s.key] ?? 0), 0);

  return (
    <div style={{
      border: `1px solid ${accent}20`,
      borderRadius: "8px",
      background: `${accent}04`,
      padding: "16px",
      display: "flex",
      flexDirection: "column",
      gap: "12px",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{
          fontFamily: '"Poppins", sans-serif',
          fontSize: "13px",
          fontWeight: 600,
          color: "#10222a",
          letterSpacing: "0.3px",
        }}>
          {title}
        </span>
        <span style={{
          fontFamily: '"Courier New", monospace',
          fontSize: "11px",
          color: "#4b5563",
          background: "rgba(0,0,0,0.04)",
          padding: "2px 8px",
          borderRadius: "10px",
        }}>
          {total}
        </span>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: `repeat(${stages.length}, 1fr)`,
        gap: "8px",
      }}>
        {stages.map(({ label, key }) => {
          const count = Number(statusCounts[label] ?? statusCounts[key] ?? 0);
          const leads = (leadsByStage[key] ?? []).slice(0, 2);
          const colors = stageColor(key);

          return (
            <div
              key={key}
              style={{
                border: `1px solid ${colors.border}`,
                borderRadius: "6px",
                background: colors.bg,
                padding: "10px",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                minHeight: "90px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{
                  fontFamily: '"Courier New", monospace',
                  fontSize: "9px",
                  letterSpacing: "0.8px",
                  textTransform: "uppercase",
                  color: colors.text,
                  fontWeight: 600,
                }}>
                  {label}
                </span>
                <span style={{
                  fontSize: "18px",
                  fontWeight: 600,
                  color: count > 0 ? colors.text : "#9ca3af",
                  lineHeight: 1,
                }}>
                  {count}
                </span>
              </div>

              {leads.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  {leads.map((lead) => (
                    <div
                      key={lead.id}
                      style={{
                        background: "rgba(255,255,255,0.7)",
                        border: "1px solid rgba(0,0,0,0.06)",
                        borderRadius: "4px",
                        padding: "6px 8px",
                      }}
                    >
                      <div style={{
                        fontSize: "11px",
                        color: "#10222a",
                        fontWeight: 500,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}>
                        {lead.name}
                      </div>
                      <div style={{
                        fontSize: "9px",
                        color: "#6b7280",
                        fontFamily: '"Courier New", monospace',
                      }}>
                        {lead.source || "—"}
                        {lead.scoreTotal != null ? ` · ${lead.scoreTotal}` : ""}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function SalesOutreach() {
  const { data: resp, isLoading, isError } = useQuery<IntelligenceResponse>({
    queryKey: ["intelligence", "sales"],
    queryFn: () => fetchApi("/intelligence/sales"),
  });

  if (isLoading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div className="hub-skeleton" style={{ height: "20px", width: "60%" }} />
        <div className="hub-skeleton" style={{ height: "48px" }} />
        <div className="hub-skeleton" style={{ height: "200px" }} />
      </div>
    );
  }

  if (isError || !resp) {
    return <div className="hub-empty">Could not load sales data</div>;
  }

  const { signal, severity, requiredAction, sourceStatus, updatedAt, data } = resp;
  const sd = data as unknown as SalesData;
  const leads = sd?.leads ?? [];
  const statusCounts = sd?.stageCounts ?? sd?.statusCounts ?? {};
  const nextBestAction = sd?.nextBestAction || requiredAction;
  const interventionQueue = sd?.interventionQueue;
  const normalizedQueue = normalizeInterventionQueue(interventionQueue);
  const severityStyle = SEVERITY_STYLES[severity] || SEVERITY_STYLES.info;

  const leadsByStage = leads.reduce<Record<string, Lead[]>>((acc, lead) => {
    const key = normalizeStage(lead.stage || lead.status);
    if (!key) return acc;
    if (!acc[key]) acc[key] = [];
    acc[key].push(lead);
    return acc;
  }, {});

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Top bar: severity + signal + source */}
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

      {/* Next action callout */}
      <div style={{
        padding: "12px 16px",
        border: "1px solid rgba(173,96,8,0.15)",
        background: "rgba(245,158,11,0.04)",
        borderRadius: "6px",
        display: "flex",
        alignItems: "center",
        gap: "10px",
      }}>
        <span style={{
          fontFamily: '"Courier New", monospace',
          fontSize: "9px",
          letterSpacing: "1.5px",
          textTransform: "uppercase" as const,
          color: "#92600a",
          fontWeight: 700,
          flexShrink: 0,
        }}>
          Next
        </span>
        <span style={{ fontSize: "13px", color: "#374151", fontWeight: 400 }}>{nextBestAction}</span>
      </div>

      {/* Key metrics row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))", gap: "8px" }}>
        {[
          { label: "Queue", value: sd?.approvalQueueCount ?? 0, color: "#92600a" },
          { label: "Scored", value: sd?.scoredCount ?? 0, color: "#0d7377" },
          { label: "Replies", value: sd?.replyCount ?? 0, color: "#0369a1" },
          { label: "Booked", value: sd?.bookedCount ?? 0, color: "#7c3aed" },
          { label: "Proposals", value: sd?.proposalCount ?? 0, color: "#7c3aed" },
          { label: "Handoffs", value: sd?.handoffCount ?? 0, color: "#15803d" },
        ].map(({ label, value, color }) => (
          <div
            key={label}
            style={{
              padding: "10px 12px",
              border: "1px solid rgba(0,0,0,0.06)",
              borderRadius: "6px",
              background: "rgba(0,0,0,0.02)",
              display: "flex",
              flexDirection: "column",
              gap: "3px",
            }}
          >
            <span style={{
              fontFamily: '"Courier New", monospace',
              fontSize: "9px",
              letterSpacing: "1px",
              textTransform: "uppercase",
              color: "#6b7280",
            }}>
              {label}
            </span>
            <span style={{ fontSize: "20px", fontWeight: 600, color: Number(value) > 0 ? color : "#9ca3af", lineHeight: 1 }}>
              {value}
            </span>
          </div>
        ))}
      </div>

      {/* Intervention queue (if present) */}
      {interventionQueue && (
        <div style={{
          border: "1px solid rgba(220,80,80,0.15)",
          borderRadius: "6px",
          background: "rgba(220,80,80,0.03)",
          padding: "14px",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{
              fontFamily: '"Poppins", sans-serif',
              fontSize: "12px",
              fontWeight: 600,
              color: "#c44040",
            }}>
              Needs Attention
            </span>
            <div style={{ display: "flex", gap: "6px" }}>
              {normalizedQueue.urgentCount > 0 && (
                <span style={{
                  background: "rgba(220,80,80,0.1)",
                  color: "#c44040",
                  borderRadius: "10px",
                  padding: "2px 8px",
                  fontSize: "10px",
                  fontFamily: '"Courier New", monospace',
                  fontWeight: 600,
                }}>
                  {normalizedQueue.urgentCount} urgent
                </span>
              )}
              {normalizedQueue.atRiskCount > 0 && (
                <span style={{
                  background: "rgba(245,158,11,0.1)",
                  color: "#92600a",
                  borderRadius: "10px",
                  padding: "2px 8px",
                  fontSize: "10px",
                  fontFamily: '"Courier New", monospace',
                }}>
                  {normalizedQueue.atRiskCount} at risk
                </span>
              )}
            </div>
          </div>
          {normalizedQueue.items.slice(0, 3).map((item) => (
            <div
              key={item.id}
              style={{
                background: "rgba(255,255,255,0.6)",
                border: "1px solid rgba(0,0,0,0.06)",
                borderRadius: "4px",
                padding: "8px 10px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
                <span style={{ fontSize: "12px", color: "#10222a", fontWeight: 500 }}>{item.title}</span>
                <span style={{
                  fontSize: "9px",
                  fontFamily: '"Courier New", monospace',
                  color: item.priority === "urgent" ? "#c44040" : "#92600a",
                  textTransform: "uppercase",
                  fontWeight: 600,
                }}>
                  {item.priority}
                </span>
              </div>
              <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "2px" }}>{item.reason}</div>
            </div>
          ))}
        </div>
      )}

      {/* Three board lanes */}
      <BoardLane
        title="Pipeline"
        stages={BOARD_PIPELINE}
        statusCounts={statusCounts}
        leadsByStage={leadsByStage}
        accent="#d97706"
      />

      <BoardLane
        title="Outreach"
        stages={BOARD_OUTREACH}
        statusCounts={statusCounts}
        leadsByStage={leadsByStage}
        accent="#3b82f6"
      />

      <BoardLane
        title="Outcomes"
        stages={BOARD_OUTCOMES}
        statusCounts={statusCounts}
        leadsByStage={leadsByStage}
        accent="#8b5cf6"
      />

      {/* Agent telemetry footer */}
      {sd?.agentTelemetry && (
        <div style={{
          padding: "12px 14px",
          border: "1px solid rgba(0,0,0,0.06)",
          borderRadius: "6px",
          background: "rgba(0,0,0,0.02)",
          display: "flex",
          flexDirection: "column",
          gap: "4px",
        }}>
          <span style={{
            fontFamily: '"Courier New", monospace',
            fontSize: "9px",
            letterSpacing: "1.5px",
            textTransform: "uppercase",
            color: "#6b7280",
          }}>
            Sales Agent
          </span>
          <span style={{ fontSize: "12px", color: "#374151", fontWeight: 400 }}>
            {sd.agentTelemetry.signal}
          </span>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", color: "#9ca3af" }}>
            {sd.agentTelemetry.updatedAt
              ? `Last run ${new Date(sd.agentTelemetry.updatedAt).toLocaleString()}`
              : "No run recorded"}
          </span>
        </div>
      )}
    </div>
  );
}
