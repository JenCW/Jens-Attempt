// Placeholder AR/AP page — backend route not yet built.
// Future: pull receivables + payables from QuickBooks / Stripe / Airtable.

export default function FinanceArAp() {
  return (
    <div className="hub-card-grid two-col">
      <div className="hub-section-card">
        <p className="hub-subsection-label">Accounts Receivable</p>
        <p style={{ color: "rgba(16,34,42,0.7)", fontSize: 14 }}>
          Outstanding invoices waiting to be paid. Backend route pending.
        </p>
      </div>
      <div className="hub-section-card">
        <p className="hub-subsection-label">Accounts Payable</p>
        <p style={{ color: "rgba(16,34,42,0.7)", fontSize: 14 }}>
          Bills + subscriptions Jen owes. Backend route pending.
        </p>
      </div>
    </div>
  );
}
