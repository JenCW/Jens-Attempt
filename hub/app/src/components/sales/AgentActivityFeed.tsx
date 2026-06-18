import { formatDistanceToNow } from "date-fns";

// Ported 1:1 from hub/sales-agent/src/components/AgentActivityFeed.tsx.
// Renders inside .bf-agent-skin so .activity-* classes are scoped + styled.

export interface AgentActivity {
  agent: string;
  action: string;
  timestamp: string;
  status: "completed" | "running" | "failed" | "skipped";
}

interface AgentActivityFeedProps {
  items: AgentActivity[];
  limit?: number;
}

export function AgentActivityFeed({ items, limit = 5 }: AgentActivityFeedProps) {
  const displayed = items.slice(0, limit);

  if (displayed.length === 0) {
    return (
      <div className="empty-state" style={{ padding: "var(--space-8)", border: "none" }}>
        <p style={{ fontSize: "var(--text-sm)", color: "var(--gray-500)" }}>
          No agent activity yet.
        </p>
      </div>
    );
  }

  return (
    <div className="activity-feed">
      {displayed.map((item, i) => (
        <div key={i} className="activity-item">
          <div className="activity-dot-col">
            <div className={`activity-dot ${item.status}`} />
            {i < displayed.length - 1 && <div className="activity-line" />}
          </div>
          <div className="activity-content">
            <div>
              <span className="activity-agent">{item.agent}</span>{" "}
              <span className="activity-action">{item.action}</span>
            </div>
            <div className="activity-time">
              {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
