import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Play, RefreshCw } from "lucide-react";
import { fetchApi } from "@/lib/api";

type AgentSeverity = "ok" | "warn" | "error" | "info";

interface AgentRow {
  id: string;
  name: string;
  ok: boolean;
  severity: AgentSeverity;
  signal: string;
  updatedAt: string | null;
}

interface AgentStatusResponse {
  ok: boolean;
  signal: string;
  severity: AgentSeverity;
  summary: {
    total: number;
    failing: string[];
    warnings: string[];
  };
  running: { agentId: string; startedAt: string } | null;
  scheduler?: {
    enabled: boolean;
    targets: Array<{
      id: string;
      intervalMinutes: number;
      nextRunAt: string | null;
      lastRunAt: string | null;
      lastResult: string | null;
    }>;
  };
  agents: AgentRow[];
}

function severityClass(severity: AgentSeverity) {
  if (severity === "error") return "text-[#A03A2A]";
  if (severity === "warn") return "text-[#8B6A1F]";
  return "text-[color:var(--muted)]";
}

export function AgentControl() {
  const queryClient = useQueryClient();

  const statusQuery = useQuery({
    queryKey: ["agents", "status"],
    queryFn: () => fetchApi<AgentStatusResponse>("/agents/status"),
    refetchInterval: 15000,
  });

  const runMutation = useMutation({
    mutationFn: ({ agentId }: { agentId: string }) =>
      fetchApi<{ ok: boolean; message: string; results: Array<{ id: string; ok: boolean; signal: string }> }>(
        "/agents/run",
        {
          method: "POST",
          body: JSON.stringify({ agentId }),
        }
      ),
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: ["agents", "status"] });
    },
  });

  const data = statusQuery.data;
  const isBusy = runMutation.isPending || !!data?.running;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-md border border-[color:var(--line)] bg-[#f7f2e8] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[color:var(--ink)] transition-colors hover:bg-[#f0e7d4] disabled:opacity-50"
          onClick={() => runMutation.mutate({ agentId: "all" })}
          disabled={isBusy}
        >
          {runMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
          Run All Agents
        </button>

        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-md border border-[color:var(--line)] bg-white/85 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[color:var(--muted)] transition-colors hover:bg-white disabled:opacity-50"
          onClick={() => statusQuery.refetch()}
          disabled={statusQuery.isFetching}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${statusQuery.isFetching ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      <div className="rounded-md border border-[color:var(--line)] bg-white/80 px-3 py-2 text-sm">
        <p className="font-medium text-[color:var(--ink-soft)]">
          {data?.signal || "Loading agent status..."}
        </p>
        {data?.running ? (
          <p className="text-xs text-[color:var(--muted)]">
            Run in progress: {data.running.agentId} started at{" "}
            {new Date(data.running.startedAt).toLocaleTimeString()}
          </p>
        ) : null}
        {data?.scheduler?.enabled ? (
          <p className="text-xs text-[color:var(--muted)]">
            Autonomous mode on: {data.scheduler.targets.map((t) => `${t.id} every ${t.intervalMinutes}m`).join(" · ")}
          </p>
        ) : (
          <p className="text-xs text-[color:var(--muted)]">Autonomous mode off</p>
        )}
        {runMutation.data?.message ? (
          <p className="text-xs text-[color:var(--muted)]">{runMutation.data.message}</p>
        ) : null}
        {runMutation.error ? (
          <p className="text-xs text-[#A03A2A]">{(runMutation.error as Error).message}</p>
        ) : null}
      </div>

      <ul className="space-y-2">
        {(data?.agents || []).map((agent) => (
          <li
            key={agent.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[color:var(--line)] bg-white/75 px-3 py-2"
          >
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-[color:var(--ink-soft)]">{agent.name}</p>
              <p className={`text-xs ${severityClass(agent.severity)}`}>{agent.signal}</p>
              <p className="text-[10px] uppercase tracking-[0.08em] text-[color:var(--muted)]">
                {agent.updatedAt ? `Updated ${new Date(agent.updatedAt).toLocaleString()}` : "No run yet"}
              </p>
              {(() => {
                const schedule = data?.scheduler?.targets.find((t) => t.id === agent.id);
                if (!schedule) return null;
                return (
                  <p className="text-[10px] uppercase tracking-[0.08em] text-[color:var(--muted)]">
                    Next auto-run {schedule.nextRunAt ? new Date(schedule.nextRunAt).toLocaleTimeString() : "pending"}
                  </p>
                );
              })()}
            </div>

            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-md border border-[color:var(--line)] bg-[#f7f2e8] px-2.5 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[color:var(--ink)] transition-colors hover:bg-[#f0e7d4] disabled:opacity-50"
              onClick={() => runMutation.mutate({ agentId: agent.id })}
              disabled={isBusy}
            >
              <Play className="h-3 w-3" />
              Run
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
