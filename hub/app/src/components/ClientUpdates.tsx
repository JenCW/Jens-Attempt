import type { CSSProperties } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";

interface Client {
  id: string;
  name: string;
  industry: string;
  status: string;
  phase: string;
  lastActivity: string | null;
}

interface ClientsData {
  activeClients: Client[];
  totalActive: number;
  pipelineCount: number;
  needsAction: string[];
}

interface ClientsResponse {
  ok: boolean;
  signal: string;
  severity: "info" | "warning" | "action";
  requiredAction: string;
  sourceStatus: string;
  updatedAt: string | null;
  data: ClientsData;
}

const SEVERITY_STYLES: Record<string, CSSProperties> = {
  info:    { border: "1px solid rgba(16,34,42,0.18)", background: "rgba(16,34,42,0.04)", color: "#17323d" },
  warning: { border: "1px solid rgba(173,96,8,0.3)", background: "rgba(245,158,11,0.08)", color: "#92600a" },
  action:  { border: "1px solid rgba(220,80,80,0.35)", background: "rgba(220,80,80,0.06)", color: "#c44040" },
};

const PHASE_CONFIG: Record<string, { color: string; bg: string; border: string; order: number }> = {
  Onboarding:   { color: "#7c3aed", bg: "rgba(168,85,247,0.06)", border: "rgba(168,85,247,0.2)", order: 1 },
  Research:     { color: "#1d4ed8", bg: "rgba(59,130,246,0.06)", border: "rgba(59,130,246,0.2)", order: 2 },
  "Brand OS":   { color: "#92600a", bg: "rgba(245,158,11,0.06)", border: "rgba(245,158,11,0.2)", order: 3 },
  Website:      { color: "#0d7377", bg: "rgba(13,148,136,0.06)", border: "rgba(13,148,136,0.2)", order: 4 },
  CRM:          { color: "#c2410c", bg: "rgba(249,115,22,0.06)", border: "rgba(249,115,22,0.2)", order: 5 },
  "Field Flow": { color: "#0369a1", bg: "rgba(14,165,233,0.06)", border: "rgba(14,165,233,0.2)", order: 6 },
  "Legacy Loop":{ color: "#15803d", bg: "rgba(34,197,94,0.06)", border: "rgba(34,197,94,0.2)", order: 7 },
  Active:       { color: "#15803d", bg: "rgba(34,197,94,0.06)", border: "rgba(34,197,94,0.2)", order: 8 },
};

const LIFECYCLE_STAGES = ["Onboarding", "Research", "Brand OS", "Website", "CRM", "Field Flow", "Legacy Loop"];

function phaseOf(phase: string) {
  return PHASE_CONFIG[phase] ?? { color: "#6b7280", bg: "rgba(0,0,0,0.03)", border: "rgba(0,0,0,0.08)", order: 99 };
}

export default function ClientUpdates() {
  const { data: resp, isLoading, isError } = useQuery<ClientsResponse>({
    queryKey: ["intelligence", "clients"],
    queryFn: () => fetchApi("/intelligence/clients"),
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
    return <div className="hub-empty">Could not load client data</div>;
  }

  const { signal, severity, requiredAction, sourceStatus, updatedAt, data } = resp;
  const cd = data as ClientsData;
  const clients = cd?.activeClients ?? [];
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

      {/* Action callout */}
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

      {/* Counts */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
        <div style={{
          padding: "14px",
          border: "1px solid rgba(13,148,136,0.15)",
          borderRadius: "6px",
          background: "rgba(13,148,136,0.03)",
          display: "flex",
          flexDirection: "column",
          gap: "4px",
        }}>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1px", textTransform: "uppercase", color: "#0d7377", fontWeight: 600 }}>
            Active Clients
          </span>
          <span style={{ fontSize: "28px", fontWeight: 600, color: (cd?.totalActive ?? 0) > 0 ? "#0d7377" : "#9ca3af", lineHeight: 1 }}>
            {cd?.totalActive ?? 0}
          </span>
        </div>
        <div style={{
          padding: "14px",
          border: "1px solid rgba(99,102,241,0.15)",
          borderRadius: "6px",
          background: "rgba(99,102,241,0.03)",
          display: "flex",
          flexDirection: "column",
          gap: "4px",
        }}>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1px", textTransform: "uppercase", color: "#4338ca", fontWeight: 600 }}>
            In Pipeline
          </span>
          <span style={{ fontSize: "28px", fontWeight: 600, color: (cd?.pipelineCount ?? 0) > 0 ? "#4338ca" : "#9ca3af", lineHeight: 1 }}>
            {cd?.pipelineCount ?? 0}
          </span>
        </div>
      </div>

      {/* Lifecycle progress bar */}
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
          Delivery Lifecycle
        </span>
        <div style={{ display: "flex", gap: "4px" }}>
          {LIFECYCLE_STAGES.map((stage) => {
            const config = phaseOf(stage);
            const count = clients.filter((c) => c.phase === stage).length;
            return (
              <div
                key={stage}
                style={{
                  flex: 1,
                  padding: "8px 4px",
                  background: count > 0 ? config.bg : "rgba(0,0,0,0.02)",
                  border: `1px solid ${count > 0 ? config.border : "rgba(0,0,0,0.04)"}`,
                  borderRadius: "4px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <span style={{
                  fontFamily: '"Courier New", monospace',
                  fontSize: "8px",
                  letterSpacing: "0.5px",
                  textTransform: "uppercase",
                  color: count > 0 ? config.color : "#9ca3af",
                  fontWeight: 600,
                  textAlign: "center",
                  lineHeight: 1.2,
                }}>
                  {stage}
                </span>
                <span style={{
                  fontSize: "16px",
                  fontWeight: 600,
                  color: count > 0 ? config.color : "#d1d5db",
                  lineHeight: 1,
                }}>
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Client cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1.5px", textTransform: "uppercase", color: "#6b7280" }}>
          Active Clients
        </span>
        {clients.length === 0 ? (
          <div className="hub-empty">No active clients</div>
        ) : (
          clients.map((client) => {
            const config = phaseOf(client.phase);
            return (
              <div
                key={client.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 14px",
                  border: `1px solid ${config.border}`,
                  borderLeft: `3px solid ${config.color}`,
                  borderRadius: "6px",
                  background: config.bg,
                  gap: "12px",
                }}
              >
                <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "14px", color: "#10222a", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {client.name}
                  </span>
                  <span style={{ fontFamily: '"Courier New", monospace', fontSize: "10px", color: "#6b7280" }}>
                    {client.industry}
                    {client.lastActivity ? ` · ${new Date(client.lastActivity).toLocaleDateString()}` : ""}
                  </span>
                </div>
                <span style={{
                  fontFamily: '"Courier New", monospace',
                  fontSize: "9px",
                  letterSpacing: "0.8px",
                  textTransform: "uppercase",
                  padding: "3px 10px",
                  borderRadius: "10px",
                  border: `1px solid ${config.border}`,
                  background: "rgba(255,255,255,0.5)",
                  color: config.color,
                  fontWeight: 600,
                  flexShrink: 0,
                }}>
                  {client.phase}
                </span>
              </div>
            );
          })
        )}
      </div>

      {/* Needs action items */}
      {cd?.needsAction?.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1.5px", textTransform: "uppercase", color: "#c44040", fontWeight: 600 }}>
            Issues
          </span>
          {cd.needsAction.map((item, i) => (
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
