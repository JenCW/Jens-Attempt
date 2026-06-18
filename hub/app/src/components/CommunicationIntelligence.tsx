import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";

interface RecentEmail {
  subject: string;
  from: string;
  receivedAt: string;
}

interface CommunicationData {
  emails: { count: number; unread: number; recent: RecentEmail[] };
  receptionist: { live: boolean; agentName: string };
  sms: { recentCount: number };
  tasks?: { pending?: number; completed?: number };
}

interface IntelligenceResponse {
  ok: boolean;
  signal: string;
  severity: "info" | "warning" | "action";
  requiredAction: string;
  sourceStatus: string;
  updatedAt: string | null;
  data: CommunicationData;
}

const SEVERITY_STYLES = {
  info:    { border: "1px solid rgba(16,34,42,0.2)", background: "rgba(16,34,42,0.06)", color: "#17323d" },
  warning: { border: "1px solid rgba(173,96,8,0.38)", background: "rgba(245,158,11,0.12)", color: "#7a3e00" },
  action:  { border: "1px solid rgba(220,80,80,0.4)", background: "rgba(220,80,80,0.08)", color: "#e07070" },
};

const interactiveStyle = {
  cursor: "pointer",
  transition: "transform 120ms ease, border-color 120ms ease, background 120ms ease",
} as const;

function openApi(path: string) {
  window.open(`/api${path}`, "_blank", "noopener,noreferrer");
}

function applyHover(el: HTMLDivElement, hover: boolean) {
  el.style.transform = hover ? "translateY(-1px)" : "translateY(0)";
  el.style.borderColor = hover ? "rgba(255,255,255,0.24)" : "var(--glass-border)";
  el.style.background = hover ? "rgba(255,255,255,0.06)" : "var(--glass)";
}

export default function CommunicationIntelligence() {
  const { data: resp, isLoading, isError } = useQuery<IntelligenceResponse>({
    queryKey: ["intelligence", "communication"],
    queryFn: () => fetchApi("/intelligence/communication"),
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
    return <div className="hub-empty">Could not load communication intelligence</div>;
  }

  const { signal, severity, requiredAction, sourceStatus, updatedAt, data } = resp;
  const emails = data?.emails ?? { count: 0, unread: 0, recent: [] };
  const receptionist = data?.receptionist ?? { live: false, agentName: "—" };
  const sms = data?.sms ?? { recentCount: 0 };
  const commTasks = data?.tasks ?? { pending: 0, completed: 0 };
  const recentEmails = emails.recent?.slice(0, 5) ?? [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* severity badge row */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <span style={{
          ...SEVERITY_STYLES[severity],
          display: "inline-block",
          fontFamily: '"Courier New", monospace',
          fontSize: "11px",
          letterSpacing: "1.5px",
          textTransform: "uppercase" as const,
          padding: "3px 8px",
          borderRadius: "2px",
        }}>
          {severity}
        </span>
        <span style={{ fontSize: "15px", color: "#17323d", fontWeight: 500 }}>{signal}</span>
      </div>

      {/* required action row */}
      <div style={{
        padding: "10px 14px",
        border: "1px solid rgba(201,168,76,0.15)",
        background: "rgba(201,168,76,0.04)",
        borderRadius: "3px",
        display: "flex",
        alignItems: "flex-start",
        gap: "8px",
      }}>
        <span style={{ fontFamily: '"Courier New", monospace', fontSize: "11px", letterSpacing: "1.5px", textTransform: "uppercase" as const, color: "#8a4b00", flexShrink: 0, paddingTop: "2px" }}>Action</span>
        <span style={{ fontSize: "15px", color: "#17323d", fontWeight: 500 }}>{requiredAction}</span>
      </div>

      {/* source status */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <span className={`hub-status-indicator ${sourceStatus === "connected" ? "live" : "offline"}`}>
          <span className="hub-status-dot" />
          {sourceStatus}
        </span>
        <span style={{ fontFamily: '"Courier New", monospace', fontSize: "11px", color: "#3d5662", letterSpacing: "0.5px" }}>
          source: communication stack
        </span>
        {updatedAt && (
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "11px", color: "#3d5662", letterSpacing: "0.5px" }}>
            {new Date(updatedAt).toLocaleTimeString()}
          </span>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: "8px" }}>
        {[
          { label: "New Emails", value: emails.unread || 0 },
          { label: "New Voicemails", value: receptionist.live ? 1 : 0 },
          { label: "New Messages", value: sms.recentCount || 0 },
          { label: "Tasks Pending", value: commTasks.pending || 0 },
          { label: "Tasks Completed", value: commTasks.completed || 0 },
        ].map((item) => (
          <div
            key={item.label}
            style={{
              border: "1px solid var(--glass-border)",
              borderRadius: "4px",
              background: "var(--glass)",
              padding: "10px",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              ...interactiveStyle,
            }}
            onClick={() => {
              if (item.label === "New Emails") openApi("/intelligence/communication");
              if (item.label === "New Voicemails") openApi("/intelligence/communication");
              if (item.label === "New Messages") openApi("/intelligence/communication");
              if (item.label === "Tasks Pending" || item.label === "Tasks Completed") openApi("/tasks");
            }}
            onMouseEnter={(event) => applyHover(event.currentTarget, true)}
            onMouseLeave={(event) => applyHover(event.currentTarget, false)}
          >
            <span style={{ fontFamily: '"Courier New", monospace', fontSize: "11px", letterSpacing: "1px", textTransform: "uppercase", color: "#2f4a56" }}>
              {item.label}
            </span>
            <span style={{ fontSize: "22px", lineHeight: 1, color: "#17323d", fontWeight: 600 }}>{item.value}</span>
          </div>
        ))}
      </div>

      {/* email digest */}
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "11px", letterSpacing: "1.5px", textTransform: "uppercase" as const, color: "#2f4a56" }}>Email</span>
          <div style={{ display: "flex", gap: "8px" }}>
            <span style={{
              fontFamily: '"Courier New", monospace',
              fontSize: "11px",
              letterSpacing: "0.5px",
              padding: "2px 8px",
              borderRadius: "20px",
              border: "1px solid var(--glass-border)",
              background: "var(--glass)",
              color: "#17323d",
            }}>
              {emails.count} total
            </span>
            {emails.unread > 0 && (
              <span style={{
                fontFamily: '"Courier New", monospace',
                fontSize: "11px",
                letterSpacing: "0.5px",
                padding: "2px 8px",
                borderRadius: "20px",
                border: "1px solid rgba(201,168,76,0.35)",
                background: "rgba(201,168,76,0.08)",
                color: "#8a4b00",
              }}>
                {emails.unread} unread
              </span>
            )}
          </div>
        </div>
        {recentEmails.length === 0 ? (
          <div className="hub-empty">No recent emails</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
            {recentEmails.map((email, i) => (
              <div key={i} style={{
                padding: "8px 12px",
                border: "1px solid var(--glass-border)",
                borderRadius: "3px",
                background: "var(--glass)",
                display: "flex",
                flexDirection: "column",
                gap: "2px",
                ...interactiveStyle,
              }}
              onClick={() => openApi("/intelligence/communication")}
              onMouseEnter={(event) => applyHover(event.currentTarget, true)}
              onMouseLeave={(event) => applyHover(event.currentTarget, false)}>
                <span style={{ fontSize: "12px", color: "var(--ink)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {email.subject || "(no subject)"}
                </span>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
                  <span style={{ fontFamily: '"Courier New", monospace', fontSize: "11px", color: "#3d5662", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {email.from}
                  </span>
                  <span style={{ fontFamily: '"Courier New", monospace', fontSize: "11px", color: "#3d5662", flexShrink: 0 }}>
                    {new Date(email.receivedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* receptionist */}
      <div style={{
        padding: "10px 14px",
        border: "1px solid var(--glass-border)",
        borderRadius: "3px",
        background: "var(--glass)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "10px",
        ...interactiveStyle,
      }}
      onClick={() => openApi("/intelligence/communication")}
      onMouseEnter={(event) => applyHover(event.currentTarget, true)}
      onMouseLeave={(event) => applyHover(event.currentTarget, false)}>
        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          <span style={{ fontFamily: '"Courier New", monospace', fontSize: "11px", letterSpacing: "1.5px", textTransform: "uppercase" as const, color: "#2f4a56" }}>AI Receptionist</span>
          <span style={{ fontSize: "15px", color: "#17323d", fontWeight: 500 }}>{receptionist.agentName}</span>
        </div>
        <span className={`hub-status-indicator ${receptionist.live ? "live" : "offline"}`}>
          <span className="hub-status-dot" />
          {receptionist.live ? "live" : "offline"}
        </span>
      </div>

      {/* sms */}
      <div style={{
        padding: "10px 14px",
        border: "1px solid var(--glass-border)",
        borderRadius: "3px",
        background: "var(--glass)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "10px",
        ...interactiveStyle,
      }}
      onClick={() => openApi("/intelligence/communication")}
      onMouseEnter={(event) => applyHover(event.currentTarget, true)}
      onMouseLeave={(event) => applyHover(event.currentTarget, false)}>
        <span style={{ fontFamily: '"Courier New", monospace', fontSize: "11px", letterSpacing: "1.5px", textTransform: "uppercase" as const, color: "#2f4a56" }}>SMS</span>
        <span style={{
          fontFamily: '"Courier New", monospace',
          fontSize: "11px",
          letterSpacing: "0.5px",
          padding: "2px 8px",
          borderRadius: "20px",
          border: "1px solid var(--glass-border)",
          background: "rgba(255,255,255,0.03)",
          color: "#17323d",
        }}>
          {sms.recentCount} recent
        </span>
      </div>
    </div>
  );
}
