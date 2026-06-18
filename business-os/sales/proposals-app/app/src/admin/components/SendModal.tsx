import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchAdminApi } from "@/lib/api";
import type { Document } from "@/lib/types";
import { X, Send } from "lucide-react";

interface Props {
  doc: Document;
  adminKey: string;
  onClose: () => void;
}

export default function SendModal({ doc, adminKey, onClose }: Props) {
  const qc = useQueryClient();
  const APP_URL = import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL.replace("-api", "").replace("onrender.com", "brandedandflow.com")
    : window.location.origin;

  const link = `${APP_URL}/p/${doc.slug}`;

  const send = useMutation({
    mutationFn: () =>
      fetchAdminApi(`/admin/documents/${doc.id}/send`, adminKey, { method: "POST" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["documents"] });
      qc.invalidateQueries({ queryKey: ["document", doc.id] });
      onClose();
    },
  });

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-[#111] border border-admin-border rounded w-full max-w-md p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-admin-text font-medium">Send to client</h2>
            <p className="text-admin-muted text-sm mt-1">{doc.client_email}</p>
          </div>
          <button onClick={onClose} className="text-admin-muted hover:text-admin-text transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="mb-6">
          <p className="text-xs text-admin-muted mb-2">Client link</p>
          <div className="flex gap-2">
            <input
              readOnly
              value={link}
              className="admin-input flex-1 text-xs"
            />
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(link)}
              className="px-3 py-2 text-xs bg-admin-surface border border-admin-border text-admin-muted hover:text-admin-text transition-colors rounded"
            >
              Copy
            </button>
          </div>
        </div>

        <p className="text-admin-muted text-sm mb-6">
          This will send an email to <strong className="text-admin-text">{doc.client_name}</strong> with
          a link to view the {doc.type}. The document status will be updated to "sent".
        </p>

        {send.error && (
          <p className="text-red-400 text-sm mb-4">{(send.error as Error).message}</p>
        )}

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 text-sm border border-admin-border text-admin-muted hover:text-admin-text transition-colors rounded"
          >
            Cancel
          </button>
          <button
            onClick={() => send.mutate()}
            disabled={send.isPending}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm bg-white text-ink hover:bg-white/90 transition-colors rounded disabled:opacity-50"
          >
            <Send size={14} />
            {send.isPending ? "Sending..." : "Send email"}
          </button>
        </div>
      </div>
    </div>
  );
}
