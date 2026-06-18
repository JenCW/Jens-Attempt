import { useMemo } from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";

interface MorningBriefResponse {
  ok: boolean;
  signal: string;
  severity: "info" | "warning" | "action";
  updatedAt: string | null;
  data: {
    overnightRuns: { success: number; error: number; total: number };
    pendingTasks: number;
    overdueTasks: number;
    systemsLive: number;
    systemsTotal: number;
    overnightLeads: number;
    needsAttention: string[];
  };
}

interface TaskItem {
  id: string;
  title: string;
  completed?: boolean;
  done?: boolean;
  dueDate?: string;
  date?: string;
}

interface UpdatesResponse {
  ok: boolean;
  receptionist?: { recent?: Array<{ status?: string; workflowName?: string; startedAt?: string }> };
  manusDaily?: { recent?: Array<{ status?: string; workflowName?: string; startedAt?: string }> };
}

interface WorkspaceResponse {
  ok: boolean;
  branch: string;
  workspace: {
    changedCount: number;
    stagedCount: number;
    unstagedCount: number;
    untrackedCount: number;
  };
  sync: {
    ahead: number;
    behind: number;
    unsynced: number;
  };
  commitsLast24h: number;
}

function ymd(date: Date) {
  return date.toISOString().slice(0, 10);
}

function startCase(input: string) {
  return input
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

function isDone(task: TaskItem) {
  return Boolean(task.completed ?? task.done);
}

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

export default function AgentCommandCenter() {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const todayKey = ymd(today);
  const yesterdayKey = ymd(yesterday);

  const brief = useQuery<MorningBriefResponse>({
    queryKey: ["morning-brief", "agent-command"],
    queryFn: () => fetchApi("/morning-brief"),
  });

  const updates = useQuery<UpdatesResponse>({
    queryKey: ["intelligence", "updates", "agent-command"],
    queryFn: () => fetchApi("/intelligence/updates"),
  });

  const [todayTasks, yesterdayTasks] = useQueries({
    queries: [
      {
        queryKey: ["tasks", todayKey],
        queryFn: () => fetchApi<TaskItem[]>(`/tasks?date=${todayKey}`),
      },
      {
        queryKey: ["tasks", yesterdayKey],
        queryFn: () => fetchApi<TaskItem[]>(`/tasks?date=${yesterdayKey}`),
      },
    ],
  });

  const workspace = useQuery<WorkspaceResponse>({
    queryKey: ["intelligence", "workspace"],
    queryFn: () => fetchApi("/intelligence/workspace"),
  });

  const overnightRuns = useMemo(() => {
    const fromBrief = brief.data?.data?.overnightRuns;
    if (fromBrief) return fromBrief;

    const events = [
      ...(updates.data?.receptionist?.recent || []),
      ...(updates.data?.manusDaily?.recent || []),
    ];
    const total = events.length;
    const success = events.filter((event) => {
      const status = String(event.status || "").toLowerCase();
      return status.includes("success") || status.includes("completed");
    }).length;
    return { total, success, error: Math.max(0, total - success) };
  }, [brief.data, updates.data]);

  const outstanding = useMemo(
    () => (todayTasks.data || []).filter((task) => !isDone(task)).slice(0, 8),
    [todayTasks.data]
  );
  const completedYesterday = useMemo(
    () => (yesterdayTasks.data || []).filter((task) => isDone(task)).slice(0, 8),
    [yesterdayTasks.data]
  );

  const loading =
    brief.isLoading ||
    updates.isLoading ||
    todayTasks.isLoading ||
    yesterdayTasks.isLoading ||
    workspace.isLoading;
  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <div className="hub-skeleton" style={{ height: "42px" }} />
        <div className="hub-skeleton" style={{ height: "120px" }} />
        <div className="hub-skeleton" style={{ height: "120px" }} />
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
        {[
          { label: "Overnight Runs", value: String(overnightRuns.total || 0) },
          { label: "Success", value: String(overnightRuns.success || 0) },
          { label: "Errors", value: String(overnightRuns.error || 0) },
          { label: "Open Today", value: String(outstanding.length) },
          { label: "Uncommitted", value: String(workspace.data?.workspace?.changedCount || 0) },
          { label: "Unsynced", value: String(workspace.data?.sync?.unsynced || 0) },
        ].map((item) => (
          <div
            key={item.label}
            style={{
              minWidth: "98px",
              padding: "10px 12px",
              border: "1px solid var(--glass-border)",
              borderRadius: "4px",
              background: "var(--glass)",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              ...interactiveStyle,
            }}
            onClick={() => {
              if (item.label === "Overnight Runs" || item.label === "Success" || item.label === "Errors") openApi("/morning-brief");
              if (item.label === "Open Today") openApi(`/tasks?date=${todayKey}`);
              if (item.label === "Uncommitted" || item.label === "Unsynced") openApi("/intelligence/workspace");
            }}
            onMouseEnter={(event) => applyHover(event.currentTarget, true)}
            onMouseLeave={(event) => applyHover(event.currentTarget, false)}
          >
            <span style={{ fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1.3px", color: "var(--muted)", textTransform: "uppercase" }}>
              {item.label}
            </span>
            <span style={{ fontSize: "20px", lineHeight: 1, color: "var(--ink)" }}>{item.value}</span>
          </div>
        ))}
      </div>

      <div
        style={{
          border: "1px solid var(--glass-border)",
          borderRadius: "4px",
          background: "var(--glass)",
          padding: "10px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          gap: "8px",
          ...interactiveStyle,
        }}
        onClick={() => openApi("/intelligence/workspace")}
        onMouseEnter={(event) => applyHover(event.currentTarget, true)}
        onMouseLeave={(event) => applyHover(event.currentTarget, false)}
      >
        <div>
          <p style={{ margin: 0, fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1.2px", color: "var(--muted)", textTransform: "uppercase" }}>
            Branch
          </p>
          <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--ink-soft)" }}>
            {workspace.data?.branch || "unknown"}
          </p>
        </div>
        <div>
          <p style={{ margin: 0, fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1.2px", color: "var(--muted)", textTransform: "uppercase" }}>
            Staged / Unstaged
          </p>
          <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--ink-soft)" }}>
            {workspace.data?.workspace?.stagedCount || 0} / {workspace.data?.workspace?.unstagedCount || 0}
          </p>
        </div>
        <div>
          <p style={{ margin: 0, fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1.2px", color: "var(--muted)", textTransform: "uppercase" }}>
            Commits (24h)
          </p>
          <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--ink-soft)" }}>
            {workspace.data?.commitsLast24h || 0}
          </p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
        <div style={{ border: "1px solid var(--glass-border)", borderRadius: "4px", background: "var(--glass)", padding: "10px" }}>
          <p style={{ margin: "0 0 8px", fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1.3px", color: "var(--muted)", textTransform: "uppercase" }}>
            Outstanding Work
          </p>
          {outstanding.length === 0 ? (
            <div className="hub-empty">No open tasks for today.</div>
          ) : (
            outstanding.map((task) => (
              <div key={task.id} style={{ padding: "6px 0", borderTop: "1px solid rgba(255,255,255,0.06)", cursor: "pointer" }}
              onClick={() => openApi(`/tasks?date=${todayKey}`)}>
                <div style={{ fontSize: "12px", color: "var(--ink-soft)" }}>{task.title}</div>
              </div>
            ))
          )}
        </div>

        <div style={{ border: "1px solid var(--glass-border)", borderRadius: "4px", background: "var(--glass)", padding: "10px" }}>
          <p style={{ margin: "0 0 8px", fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1.3px", color: "var(--muted)", textTransform: "uppercase" }}>
            Completed Yesterday
          </p>
          {completedYesterday.length === 0 ? (
            <div className="hub-empty">No completed items found for yesterday.</div>
          ) : (
            completedYesterday.map((task) => (
              <div key={task.id} style={{ padding: "6px 0", borderTop: "1px solid rgba(255,255,255,0.06)", cursor: "pointer" }}
              onClick={() => openApi(`/tasks?date=${yesterdayKey}`)}>
                <div style={{ fontSize: "12px", color: "var(--ink-soft)" }}>{task.title}</div>
              </div>
            ))
          )}
        </div>
      </div>

      {(brief.data?.data?.needsAttention || []).length > 0 && (
        <div style={{ border: "1px solid rgba(220,80,80,0.3)", borderRadius: "4px", background: "rgba(220,80,80,0.07)", padding: "10px", cursor: "pointer" }}
        onClick={() => openApi("/morning-brief")}>
          <p style={{ margin: "0 0 8px", fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1.3px", color: "#e07070", textTransform: "uppercase" }}>
            Current Issues
          </p>
          {(brief.data?.data?.needsAttention || []).slice(0, 6).map((item) => (
            <div key={item} style={{ fontSize: "12px", color: "#f29a9a", padding: "3px 0" }}>
              {startCase(String(item))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
