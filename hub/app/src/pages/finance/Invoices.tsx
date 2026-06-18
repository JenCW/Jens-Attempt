// Placeholder Invoices page — backend route not yet built.
// Once hub-api adds GET /finance/invoices, swap this fetch in.

export default function FinanceInvoices() {
  return (
    <div className="hub-section-card">
      <p className="hub-subsection-label">Invoices</p>
      <p style={{ color: "rgba(16,34,42,0.7)", marginBottom: 8 }}>
        Invoice list coming in the next finance backend pass.
      </p>
      <p style={{ fontSize: 13, color: "rgba(16,34,42,0.5)" }}>
        Data source: Stripe invoices API via hub-api <code>/finance/invoices</code> (not yet wired). For now,
        check Stripe directly:{" "}
        <a
          href="https://dashboard.stripe.com/invoices"
          target="_blank"
          rel="noreferrer"
          style={{ color: "var(--accent-light)" }}
        >
          dashboard.stripe.com/invoices
        </a>
        .
      </p>
    </div>
  );
}
