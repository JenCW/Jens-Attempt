import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { api } from "../lib/api";
import TopBar from "../components/TopBar";
import StatusDot from "../components/StatusDot";
import type { Dispatch, Recipient } from "../lib/types";

type DispatchesResp = { ok: boolean; dispatches: Dispatch[] };

function recipientState(r: Recipient) {
  if (r.delivery_status === "failed") return "failed" as const;
  if (r.response === "got_it") return "confirmed" as const;
  if (r.response === "cant_do_it") return "declined" as const;
  return "pending" as const;
}

export default function DispatchHistory() {
  const { projectId } = useParams();
  const { data, isLoading, error } = useQuery({
    queryKey: ["dispatches", projectId],
    queryFn: () => api.get<DispatchesResp>(`/api/dispatches?project_id=${projectId}`),
    refetchInterval: 10_000,
    enabled: !!projectId,
  });

  return (
    <div className="min-h-screen bg-cream">
      <TopBar title="Dispatches" back />
      <div className="px-4 py-5 max-w-xl mx-auto space-y-4 pb-24">
        {isLoading ? (
          <p className="text-ink/50 text-sm">Loading…</p>
        ) : error ? (
          <p className="text-red-600 text-sm">{(error as Error).message}</p>
        ) : data?.dispatches?.length ? (
          data.dispatches.map((d) => (
            <div key={d.id} className="bg-white rounded-2xl p-5 border border-ink/5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs text-ink/50">
                  {d.sent_at
                    ? formatDistanceToNow(new Date(d.sent_at), { addSuffix: true })
                    : "draft"}
                </p>
                {d.urgency ? (
                  <span className="text-[10px] tracking-wider uppercase text-ink/50">
                    {d.urgency.replace("_", " ")}
                  </span>
                ) : null}
              </div>
              <p className="text-sm mb-4 leading-relaxed">{d.cleaned_text || d.raw_text}</p>
              <div className="space-y-2">
                {(d.recipients || []).map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between py-1.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <StatusDot state={recipientState(r)} />
                      <span className="text-sm truncate">{r.trade_name}</span>
                    </div>
                    <span className="text-xs text-ink/50 shrink-0">
                      {r.response === "got_it"
                        ? "Got it"
                        : r.response === "cant_do_it"
                        ? "Can't do it"
                        : r.delivery_status === "failed"
                        ? "Delivery failed"
                        : "Waiting"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))
        ) : (
          <p className="text-ink/50 text-sm">No dispatches yet.</p>
        )}
      </div>
    </div>
  );
}
