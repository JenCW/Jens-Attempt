// Placeholder Churn page — backend route not yet built.
// Future: read churn signals from business-os/finance/writeback/churn.json or Stripe subscription events.

export default function FinanceChurn() {
  return (
    <div className="hub-section-card">
      <p className="hub-subsection-label">Churn Signals</p>
      <p style={{ color: "rgba(16,34,42,0.7)", fontSize: 14, marginBottom: 8 }}>
        Active subscriptions, cancellations, downgrades. Backend route pending.
      </p>
      <p style={{ fontSize: 13, color: "rgba(16,34,42,0.5)" }}>
        Data source: Stripe subscription events + business-os/finance/writeback/churn.json (not yet wired).
      </p>
    </div>
  );
}
