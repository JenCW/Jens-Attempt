import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchAdminApi } from "@/lib/api";
import type { Document } from "@/lib/types";
import StatusBadge from "./components/StatusBadge";
import SendModal from "./components/SendModal";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  ArrowLeft, Edit, Send, ExternalLink, Copy, RefreshCw,
  Eye, Clock, CheckCircle, DollarSign, Trash2
} from "lucide-react";

export default function DocumentDetail({ adminKey }: { adminKey: string }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [showSend, setShowSend] = useState(false);
  const [copied, setCopied] = useState(false);

  const { data: doc, isLoading, error } = useQuery({
    queryKey: ["document", id],
    queryFn: () => fetchAdminApi<Document>(`/admin/documents/${id}`, adminKey),
    refetchInterval: 30_000,
  });

  const convert = useMutation({
    mutationFn: () =>
      fetchAdminApi<Document>(`/admin/documents/${id}/convert`, adminKey, { method: "POST" }),
    onSuccess: (newDoc) => {
      qc.invalidateQueries({ queryKey: ["documents"] });
      navigate(`/admin/${newDoc.id}/edit`);
    },
  });

  const archive = useMutation({
    mutationFn: () =>
      fetchAdminApi(`/admin/documents/${id}`, adminKey, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["documents"] });
      navigate("/admin");
    },
  });

  if (isLoading) return <div className="p-8 text-admin-muted text-sm animate-pulse">Loading...</div>;
  if (error || !doc) return <div className="p-8 text-red-400 text-sm">Document not found</div>;

  const APP_URL = import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL.replace("-api", "").replace("onrender.com", "brandedandflow.com")
    : window.location.origin;
  const link = `${APP_URL}/p/${doc.slug}`;

  function copyLink() {
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const timeline = [
    { label: "Created", date: doc.created_at, icon: Clock },
    { label: "Sent", date: doc.sent_at, icon: Send },
    { label: "Viewed", date: doc.viewed_at, icon: Eye },
    { label: "Signed", date: doc.signed_at, icon: CheckCircle },
    { label: "Paid", date: doc.paid_at, icon: DollarSign },
  ];

  return (
    <div className="p-8 max-w-3xl">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <button
          onClick={() => navigate("/admin")}
          className="flex items-center gap-2 text-admin-muted hover:text-admin-text transition-colors text-sm"
        >
          <ArrowLeft size={14} />
          Dashboard
        </button>
      </div>

      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-caps text-admin-muted">{doc.type}</span>
            <StatusBadge status={doc.status} />
          </div>
          <h1 className="text-xl text-admin-text font-medium">{doc.title}</h1>
          <p className="text-admin-muted text-sm mt-1">
            {doc.client_name}{doc.client_company ? ` — ${doc.client_company}` : ""} · {doc.client_email}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate(`/admin/${id}/edit`)}
            className="flex items-center gap-2 px-3 py-2 text-sm border border-admin-border text-admin-muted hover:text-admin-text transition-colors rounded"
          >
            <Edit size={14} />
            Edit
          </button>
          <button
            onClick={() => window.open(`/p/${doc.slug}`, "_blank")}
            className="flex items-center gap-2 px-3 py-2 text-sm border border-admin-border text-admin-muted hover:text-admin-text transition-colors rounded"
          >
            <ExternalLink size={14} />
            Preview
          </button>
        </div>
      </div>

      {/* Client link */}
      <div className="bg-admin-surface border border-admin-border rounded p-4 mb-6">
        <p className="text-xs text-admin-muted mb-2">Client link</p>
        <div className="flex gap-2">
          <input readOnly value={link} className="admin-input flex-1 text-xs" />
          <button
            onClick={copyLink}
            className="px-3 py-2 text-xs bg-admin-surface border border-admin-border text-admin-muted hover:text-admin-text transition-colors rounded"
          >
            {copied ? "Copied!" : <Copy size={12} />}
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-admin-surface border border-admin-border rounded p-3 text-center">
          <p className="text-2xl font-medium text-admin-text">{doc.view_count}</p>
          <p className="text-xs text-admin-muted mt-1">Views</p>
        </div>
        <div className="bg-admin-surface border border-admin-border rounded p-3 text-center">
          <p className="text-lg font-medium text-admin-text">{formatCurrency(doc.total_amount)}</p>
          <p className="text-xs text-admin-muted mt-1">Total</p>
        </div>
        <div className="bg-admin-surface border border-admin-border rounded p-3 text-center">
          <p className="text-lg font-medium text-admin-text">{formatCurrency(doc.deposit_amount)}</p>
          <p className="text-xs text-admin-muted mt-1">Deposit</p>
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-admin-surface border border-admin-border rounded p-4 mb-6">
        <p className="text-caps text-admin-muted mb-4">Timeline</p>
        <div className="space-y-3">
          {timeline.map(({ label, date, icon: Icon }) => (
            <div key={label} className="flex items-center gap-3">
              <Icon size={14} className={date ? "text-white/60" : "text-white/15"} />
              <span className={`text-sm flex-1 ${date ? "text-admin-text" : "text-white/20"}`}>{label}</span>
              <span className="text-xs text-admin-muted">{formatDate(date)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        {["draft", "sent", "viewed"].includes(doc.status) && (
          <button
            onClick={() => setShowSend(true)}
            className="flex items-center gap-2 bg-white text-ink px-4 py-2 text-sm font-medium hover:bg-white/90 transition-colors"
          >
            <Send size={14} />
            {doc.sent_at ? "Re-send" : "Send to client"}
          </button>
        )}

        {doc.type === "proposal" && ["signed", "paid"].includes(doc.status) && (
          <button
            onClick={() => convert.mutate()}
            disabled={convert.isPending}
            className="flex items-center gap-2 px-4 py-2 text-sm border border-admin-border text-admin-muted hover:text-admin-text transition-colors disabled:opacity-50"
          >
            <RefreshCw size={14} />
            {convert.isPending ? "Converting..." : "Convert to contract"}
          </button>
        )}

        <button
          onClick={() => {
            if (confirm("Archive this document?")) archive.mutate();
          }}
          className="flex items-center gap-2 px-4 py-2 text-sm text-red-400/70 hover:text-red-400 border border-red-400/20 hover:border-red-400/40 transition-colors ml-auto"
        >
          <Trash2 size={14} />
          Archive
        </button>
      </div>

      {/* Internal notes */}
      {doc.internal_notes && (
        <div className="mt-6 bg-admin-surface border border-admin-border rounded p-4">
          <p className="text-caps text-admin-muted mb-2">Internal notes</p>
          <p className="text-admin-muted text-sm whitespace-pre-wrap">{doc.internal_notes}</p>
        </div>
      )}

      {showSend && (
        <SendModal doc={doc} adminKey={adminKey} onClose={() => setShowSend(false)} />
      )}
    </div>
  );
}
