import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Eye, ExternalLink, FileText } from "lucide-react";
import { proposalsApi, PROPOSALS_PUBLIC_URL } from "@/lib/proposals-api";

// Ported from portals/proposals-app/app/src/admin/Dashboard.tsx, re-skinned
// for hub. Detail + Editor link out to the standalone proposals-app for now
// (full inline editor port deferred — see plan).

interface DocumentListItem {
  id: string;
  slug: string;
  type: "proposal" | "contract";
  status: "draft" | "sent" | "viewed" | "signed" | "paid" | "archived";
  title: string;
  client_name: string;
  client_email: string;
  client_company?: string;
  total_amount: number;
  created_at: string;
  sent_at?: string;
  view_count: number;
}

const STATUS_COLOR: Record<DocumentListItem["status"], string> = {
  draft: "rgba(16,34,42,0.5)",
  sent: "#117D81",
  viewed: "#d97706",
  signed: "#0e7490",
  paid: "#16a34a",
  archived: "rgba(16,34,42,0.35)",
};

function formatCurrency(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(
    cents / 100
  );
}

function formatDate(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function ProposalsDashboard() {
  const [docs, setDocs] = useState<DocumentListItem[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    proposalsApi<DocumentListItem[]>("/admin/documents")
      .then((data) => {
        setDocs(data);
        setLoading(false);
      })
      .catch((e: Error) => {
        setError(e.message);
        setLoading(false);
      });
  }, []);

  const active = docs?.filter((d) => d.status !== "archived") ?? [];
  const paidCount = docs?.filter((d) => d.status === "paid").length ?? 0;

  return (
    <div className="bf-agent-skin">
      <div className="page">
        <motion.div
          className="page-header"
          style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <div>
            <h1 className="page-headline">Documents</h1>
            <p className="page-subhead">
              {loading ? "Loading…" : `${active.length} active — ${paidCount} paid`}
            </p>
          </div>
          <a href={`${PROPOSALS_PUBLIC_URL}/admin/new`} target="_blank" rel="noreferrer" className="btn btn-primary">
            <Plus size={14} />
            New Document
          </a>
        </motion.div>

        {error && (
          <div
            className="card"
            style={{ color: "#b91c1c", maxWidth: 640, marginBottom: "var(--space-4)" }}
          >
            Failed to load documents: {error}
          </div>
        )}

        {loading && !error && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton" style={{ height: 64, borderRadius: "var(--radius-md)" }} />
            ))}
          </div>
        )}

        {!loading && !error && active.length === 0 && (
          <div className="empty-state" style={{ maxWidth: 640 }}>
            <div className="empty-state-icon"><FileText size={32} /></div>
            <div className="empty-state-title">No documents yet.</div>
            <div className="empty-state-desc">
              Create your first one in the proposals app.
            </div>
            <a
              href={`${PROPOSALS_PUBLIC_URL}/admin/new`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary btn-sm"
              style={{ marginTop: "var(--space-4)" }}
            >
              New Document
            </a>
          </div>
        )}

        {!loading && !error && active.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {active.map((doc, i) => (
              <motion.a
                key={doc.id}
                href={`${PROPOSALS_PUBLIC_URL}/admin/${doc.id}`}
                target="_blank"
                rel="noreferrer"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "var(--space-4)",
                  background: "var(--white)",
                  border: "var(--border)",
                  borderRadius: "var(--radius-md)",
                  padding: "var(--space-3) var(--space-4)",
                  textDecoration: "none",
                  color: "inherit",
                  transition: "border-color 0.15s ease",
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", marginBottom: 2 }}>
                    <span
                      style={{
                        fontFamily: '"Courier New", monospace',
                        fontSize: 10,
                        letterSpacing: 1.5,
                        textTransform: "uppercase",
                        color: "var(--gray-500)",
                      }}
                    >
                      {doc.type}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        textTransform: "uppercase",
                        letterSpacing: 0.5,
                        padding: "1px 8px",
                        borderRadius: 4,
                        background: `${STATUS_COLOR[doc.status]}22`,
                        color: STATUS_COLOR[doc.status],
                      }}
                    >
                      {doc.status}
                    </span>
                  </div>
                  <div style={{ fontWeight: 600, color: "var(--black)" }}>{doc.title}</div>
                  <div style={{ fontSize: "var(--text-xs)", color: "var(--gray-500)" }}>
                    {doc.client_name}
                    {doc.client_company ? ` — ${doc.client_company}` : ""} · {doc.client_email}
                  </div>
                </div>

                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div style={{ fontWeight: 600, color: "var(--black)" }}>{formatCurrency(doc.total_amount)}</div>
                  <div style={{ fontSize: "var(--text-xs)", color: "var(--gray-500)" }}>
                    {doc.sent_at ? `Sent ${formatDate(doc.sent_at)}` : `Created ${formatDate(doc.created_at)}`}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0, color: "var(--gray-400)" }}>
                  {doc.view_count > 0 && (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: "var(--text-xs)" }}>
                      <Eye size={12} />
                      {doc.view_count}
                    </span>
                  )}
                  <ExternalLink size={14} />
                </div>
              </motion.a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
