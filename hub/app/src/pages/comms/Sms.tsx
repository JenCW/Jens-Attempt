import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";

// SMS page — count from /intelligence/communication.
// Future: full SMS thread list from Twilio via hub-api.

interface CommsResp {
  ok: boolean;
  data: {
    sms: { recentCount: number };
  };
}

export default function CommsSms() {
  const { data: resp, isLoading, isError } = useQuery<CommsResp>({
    queryKey: ["intelligence", "communication"],
    queryFn: () => fetchApi("/intelligence/communication"),
  });

  if (isLoading) return <div className="hub-skeleton" style={{ height: 120 }} />;
  if (isError || !resp) return <div className="hub-empty">Could not load SMS data.</div>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="hub-section-card">
        <p className="hub-subsection-label">Recent SMS Activity</p>
        <div style={{ fontSize: "2.5rem", fontWeight: 600, color: "#10222a", lineHeight: 1 }}>
          {resp.data.sms.recentCount}
        </div>
        <div style={{ fontSize: 13, color: "rgba(16,34,42,0.5)", marginTop: 4 }}>
          SMS in last activity window
        </div>
      </div>

      <div className="hub-section-card">
        <p className="hub-subsection-label">Thread List</p>
        <p style={{ color: "rgba(16,34,42,0.5)", fontSize: 14 }}>
          SMS thread view coming in next pass. Backend route <code>/comms/sms</code> pending.
        </p>
      </div>
    </div>
  );
}
