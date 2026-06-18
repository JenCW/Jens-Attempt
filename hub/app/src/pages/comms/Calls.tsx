import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";

// Calls page — Retell receptionist status from /intelligence/communication.
// Future: pull call log list from Retell API via hub-api.

interface CommsResp {
  ok: boolean;
  data: {
    receptionist: { live: boolean; agentName: string | null };
  };
}

export default function CommsCalls() {
  const { data: resp, isLoading, isError } = useQuery<CommsResp>({
    queryKey: ["intelligence", "communication"],
    queryFn: () => fetchApi("/intelligence/communication"),
  });

  if (isLoading) return <div className="hub-skeleton" style={{ height: 120 }} />;
  if (isError || !resp) return <div className="hub-empty">Could not load receptionist status.</div>;

  const { live, agentName } = resp.data.receptionist;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="hub-section-card">
        <p className="hub-subsection-label">Receptionist</p>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: live ? "#16a34a" : "rgba(16,34,42,0.3)",
            }}
          />
          <div>
            <div style={{ fontWeight: 600, color: "#10222a" }}>{agentName ?? "—"}</div>
            <div style={{ fontSize: 13, color: "rgba(16,34,42,0.5)" }}>
              {live ? "Live and answering" : "Not active"}
            </div>
          </div>
        </div>
      </div>

      <div className="hub-section-card">
        <p className="hub-subsection-label">Recent Calls</p>
        <p style={{ color: "rgba(16,34,42,0.5)", fontSize: 14 }}>
          Call log list coming in the next pass. Backend route <code>/comms/calls</code> pending.
        </p>
      </div>
    </div>
  );
}
