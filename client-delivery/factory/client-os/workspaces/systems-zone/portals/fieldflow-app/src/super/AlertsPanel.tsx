import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { api } from "../lib/api";
import TopBar from "../components/TopBar";

type Alert = {
  id: string;
  type: "no_confirm_2hr" | "dispatch_failed" | "ai_fallback_used";
  payload: Record<string, unknown>;
  read_at: string | null;
  created_at: string;
};

type AlertsResp = { ok: boolean; alerts: Alert[] };

const LABEL: Record<Alert["type"], string> = {
  no_confirm_2hr: "No confirmation after 2 hours",
  dispatch_failed: "Dispatch failed",
  ai_fallback_used: "AI backup plan used",
};

export default function AlertsPanel() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["alerts"],
    queryFn: () => api.get<AlertsResp>("/api/alerts"),
    refetchInterval: 30_000,
  });

  const markRead = useMutation({
    mutationFn: (id: string) => api.post(`/api/alerts/${id}/read`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["alerts"] }),
  });

  return (
    <div className="min-h-screen bg-cream">
      <TopBar title="Alerts" back />
      <div className="px-4 py-5 max-w-xl mx-auto space-y-3 pb-24">
        {isLoading ? (
          <p className="text-ink/50 text-sm">Loading…</p>
        ) : data?.alerts?.length ? (
          data.alerts.map((a) => (
            <button
              key={a.id}
              onClick={() => !a.read_at && markRead.mutate(a.id)}
              className={`block w-full text-left p-4 rounded-2xl border ${
                a.read_at
                  ? "bg-cream border-ink/10 text-ink/60"
                  : "bg-white border-ink/10 shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-medium">{LABEL[a.type] || a.type}</p>
                <p className="text-xs text-ink/50">
                  {formatDistanceToNow(new Date(a.created_at), { addSuffix: true })}
                </p>
              </div>
              {a.payload?.pending_trades ? (
                <p className="text-xs text-ink/60">
                  Waiting on: {(a.payload.pending_trades as string[]).join(", ")}
                </p>
              ) : null}
            </button>
          ))
        ) : (
          <p className="text-ink/50 text-sm">No alerts — nice.</p>
        )}
      </div>
    </div>
  );
}
