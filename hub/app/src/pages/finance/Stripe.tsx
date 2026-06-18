import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";

// Stripe page — recent charges + balance from hub-api /intelligence/financial.

interface Charge {
  id: string;
  amount: number;
  currency: string;
  created: number;
  description: string | null;
}

interface BalanceEntry {
  amount: number;
  currency: string;
}

interface FinancialData {
  recentCharges: Charge[];
  balance: {
    available: BalanceEntry[];
    pending: BalanceEntry[];
  };
  totalLast30Days: number;
}

interface IntelligenceResponse {
  ok: boolean;
  data: FinancialData;
}

function fmtUSD(cents: number, currency = "usd") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: 2,
  }).format(cents / 100);
}

export default function FinanceStripe() {
  const { data: resp, isLoading, isError } = useQuery<IntelligenceResponse>({
    queryKey: ["intelligence", "financial"],
    queryFn: () => fetchApi("/intelligence/financial"),
  });

  if (isLoading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="hub-skeleton" style={{ height: 48 }} />
        <div className="hub-skeleton" style={{ height: 200 }} />
      </div>
    );
  }

  if (isError || !resp) return <div className="hub-empty">Could not load Stripe data.</div>;

  const { recentCharges, balance, totalLast30Days } = resp.data;
  const available = balance.available[0]?.amount ?? 0;
  const pending = balance.pending[0]?.amount ?? 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="hub-card-grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
        <div className="hub-section-card">
          <p className="hub-subsection-label">Available</p>
          <div style={{ fontSize: "1.75rem", fontWeight: 600, color: "#10222a" }}>{fmtUSD(available)}</div>
        </div>
        <div className="hub-section-card">
          <p className="hub-subsection-label">Pending</p>
          <div style={{ fontSize: "1.75rem", fontWeight: 600, color: "#10222a" }}>{fmtUSD(pending)}</div>
        </div>
        <div className="hub-section-card">
          <p className="hub-subsection-label">Last 30 days</p>
          <div style={{ fontSize: "1.75rem", fontWeight: 600, color: "#10222a" }}>{fmtUSD(totalLast30Days)}</div>
        </div>
      </div>

      <div className="hub-section-card">
        <p className="hub-subsection-label">Recent Charges</p>
        {recentCharges.length === 0 ? (
          <p style={{ color: "rgba(16,34,42,0.5)" }}>No recent charges.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {recentCharges.map((c) => (
              <div
                key={c.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "8px 0",
                  borderBottom: "1px solid rgba(16,34,42,0.08)",
                  fontSize: 14,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, color: "#10222a" }}>{c.description ?? "Charge"}</div>
                  <div style={{ fontSize: 12, color: "rgba(16,34,42,0.5)" }}>
                    {new Date(c.created * 1000).toLocaleDateString()}
                  </div>
                </div>
                <div style={{ fontWeight: 600, color: "#10222a" }}>{fmtUSD(c.amount, c.currency)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
