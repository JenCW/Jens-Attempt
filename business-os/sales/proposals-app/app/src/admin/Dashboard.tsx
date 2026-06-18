import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { fetchAdminApi } from "@/lib/api";
import type { DocumentListItem } from "@/lib/types";
import StatusBadge from "./components/StatusBadge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Plus, Eye, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard({ adminKey }: { adminKey: string }) {
  const navigate = useNavigate();
  const { data: docs, isLoading, error } = useQuery({
    queryKey: ["documents"],
    queryFn: () => fetchAdminApi<DocumentListItem[]>("/admin/documents", adminKey),
  });

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-16 bg-admin-surface rounded" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-red-400 text-sm">
        Failed to load: {(error as Error).message}
      </div>
    );
  }

  const active = docs?.filter((d) => d.status !== "archived") ?? [];

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-medium text-admin-text">Documents</h1>
          <p className="text-admin-muted text-sm mt-1">
            {active.length} active — {docs?.filter((d) => d.status === "paid").length ?? 0} paid
          </p>
        </div>
        <button
          onClick={() => navigate("/admin/new")}
          className="flex items-center gap-2 bg-white text-ink px-4 py-2 text-sm font-medium hover:bg-white/90 transition-colors"
        >
          <Plus size={14} />
          New Document
        </button>
      </div>

      {active.length === 0 ? (
        <div className="text-center py-24 text-admin-muted">
          <FileText className="mx-auto mb-4 opacity-30" size={32} />
          <p className="text-sm">No documents yet.</p>
          <button
            onClick={() => navigate("/admin/new")}
            className="mt-4 text-white text-sm underline-offset-4 hover:underline"
          >
            Create your first one →
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {active.map((doc, i) => (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="flex items-center gap-4 bg-admin-surface border border-admin-border rounded px-4 py-3 hover:border-white/15 transition-colors cursor-pointer group"
              onClick={() => navigate(`/admin/${doc.id}`)}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-0.5">
                  <span className="text-caps text-admin-muted">{doc.type}</span>
                  <StatusBadge status={doc.status} />
                </div>
                <p className="text-admin-text text-sm font-medium truncate">{doc.title}</p>
                <p className="text-admin-muted text-xs truncate">
                  {doc.client_name}
                  {doc.client_company ? ` — ${doc.client_company}` : ""} · {doc.client_email}
                </p>
              </div>

              <div className="text-right flex-shrink-0 hidden sm:block">
                <p className="text-admin-text text-sm font-medium">{formatCurrency(doc.total_amount)}</p>
                <p className="text-admin-muted text-xs">
                  {doc.sent_at ? `Sent ${formatDate(doc.sent_at)}` : `Created ${formatDate(doc.created_at)}`}
                </p>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                {doc.view_count > 0 && (
                  <span className="flex items-center gap-1 text-xs text-admin-muted">
                    <Eye size={12} />
                    {doc.view_count}
                  </span>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    window.open(`/p/${doc.slug}`, "_blank");
                  }}
                  className="p-1 text-admin-muted hover:text-admin-text transition-colors"
                  title="Open client view"
                >
                  <ExternalLink size={14} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function FileText({ className, size }: { className?: string; size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size ?? 24}
      height={size ?? 24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <line x1="10" y1="9" x2="8" y2="9" />
    </svg>
  );
}
