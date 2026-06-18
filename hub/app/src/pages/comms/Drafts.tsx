import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";

// Drafts page — tasks-pending count from /intelligence/communication.
// Future: pull actual draft list from Outlook drafts folder via hub-api.

interface CommsResp {
  ok: boolean;
  data: {
    tasks: { pending: number; completed: number };
  };
}

export default function CommsDrafts() {
  const { data: resp, isLoading, isError } = useQuery<CommsResp>({
    queryKey: ["intelligence", "communication"],
    queryFn: () => fetchApi("/intelligence/communication"),
  });

  if (isLoading) return <div className="hub-skeleton" style={{ height: 120 }} />;
  if (isError || !resp) return <div className="hub-empty">Could not load drafts.</div>;

  const { pending, completed } = resp.data.tasks;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="hub-card-grid two-col">
        <div className="hub-section-card">
          <p className="hub-subsection-label">Pending</p>
          <div style={{ fontSize: "2.5rem", fontWeight: 600, color: "#10222a", lineHeight: 1 }}>{pending}</div>
          <div style={{ fontSize: 13, color: "rgba(16,34,42,0.5)", marginTop: 4 }}>communication tasks open</div>
        </div>
        <div className="hub-section-card">
          <p className="hub-subsection-label">Completed</p>
          <div style={{ fontSize: "2.5rem", fontWeight: 600, color: "#10222a", lineHeight: 1 }}>{completed}</div>
          <div style={{ fontSize: 13, color: "rgba(16,34,42,0.5)", marginTop: 4 }}>tasks closed</div>
        </div>
      </div>

      <div className="hub-section-card">
        <p className="hub-subsection-label">Draft List</p>
        <p style={{ color: "rgba(16,34,42,0.5)", fontSize: 14 }}>
          Reply-draft list view coming in next pass. Backend route <code>/comms/drafts</code> pending — will read
          from Outlook drafts folder + business-os/administration writeback.
        </p>
      </div>
    </div>
  );
}
