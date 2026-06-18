import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";

interface IntelligenceResponse {
  ok: boolean;
  signal: string;
  severity: "info" | "warning" | "action";
  requiredAction?: string;
  data?: Record<string, unknown>;
}

export function BusinessIntelligence() {
  const sales = useQuery<IntelligenceResponse>({
    queryKey: ["intelligence", "sales", "bi-layer"],
    queryFn: () => fetchApi("/intelligence/sales"),
  });

  const marketing = useQuery<IntelligenceResponse>({
    queryKey: ["intelligence", "marketing", "bi-layer"],
    queryFn: () => fetchApi("/intelligence/marketing"),
  });

  if (sales.isLoading || marketing.isLoading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <div className="hub-skeleton" style={{ height: "56px" }} />
        <div className="hub-skeleton" style={{ height: "56px" }} />
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "8px" }}>
      <div style={{ border: "1px solid var(--glass-border)", borderRadius: "4px", background: "var(--glass)", padding: "10px" }}>
        <p style={{ margin: 0, fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1.2px", color: "var(--muted)", textTransform: "uppercase" }}>
          Sales Signal
        </p>
        <p style={{ margin: "6px 0 0", fontSize: "12px", color: "var(--ink-soft)" }}>
          {sales.data?.signal || "No sales signal available"}
        </p>
      </div>
      <div style={{ border: "1px solid var(--glass-border)", borderRadius: "4px", background: "var(--glass)", padding: "10px" }}>
        <p style={{ margin: 0, fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1.2px", color: "var(--muted)", textTransform: "uppercase" }}>
          Marketing Signal
        </p>
        <p style={{ margin: "6px 0 0", fontSize: "12px", color: "var(--ink-soft)" }}>
          {marketing.data?.signal || "No marketing signal available"}
        </p>
      </div>
      <div style={{ border: "1px solid var(--glass-border)", borderRadius: "4px", background: "var(--glass)", padding: "10px" }}>
        <p style={{ margin: 0, fontFamily: '"Courier New", monospace', fontSize: "9px", letterSpacing: "1.2px", color: "var(--muted)", textTransform: "uppercase" }}>
          Immediate Focus
        </p>
        <p style={{ margin: "6px 0 0", fontSize: "12px", color: "var(--ink-soft)" }}>
          {sales.data?.requiredAction || marketing.data?.requiredAction || "No urgent action right now"}
        </p>
      </div>
    </div>
  );
}
