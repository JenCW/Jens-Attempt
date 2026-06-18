import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Edit2, X, ChevronDown, ChevronUp } from "lucide-react";
import { format } from "date-fns";
import { marketingApi } from "@/lib/marketing-api";
import { PlatformBadge } from "@/components/marketing/PlatformBadge";

// Ported 1:1 from hub/marketing-agent/src/pages/ApprovalQueue.tsx.

interface QueuePost {
  id: string;
  platform: "linkedin" | "twitter" | "instagram" | "facebook" | "blog";
  content: string;
  scheduledAt?: string | null;
  scheduledFor?: string | null;
  status: "draft" | "pending" | "approved" | "approved-pending-publish" | "published" | "rejected";
  reasoning?: string;
}

interface QueueResponse {
  queue: QueuePost[];
}

const CHAR_LIMITS: Record<string, number> = {
  linkedin: 3000,
  twitter: 280,
  instagram: 2200,
  facebook: 63206,
  blog: 20000,
};

function getScheduleLabel(post: QueuePost) {
  const dateValue = post.scheduledAt || post.scheduledFor;
  return dateValue ? format(new Date(dateValue), "MMM d · h:mm a") : "Unscheduled";
}

export default function MarketingApprovalQueue() {
  const [queue, setQueue] = useState<QueuePost[]>([]);
  const [reviewed, setReviewed] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [editContent, setEditContent] = useState("");
  const [editing, setEditing] = useState(false);
  const [reasoningOpen, setReasoningOpen] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    marketingApi<QueueResponse>("/queue")
      .then((data) => {
        const items = data.queue ?? [];
        setQueue(items);
        setTotal(items.length);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const current = queue[0] ?? null;

  function startEdit() {
    if (!current) return;
    setEditContent(current.content);
    setEditing(true);
  }

  async function handleAction(action: "approve" | "reject" | "edit") {
    if (!current || exiting) return;
    const body: Record<string, string> =
      action === "edit" ? { action: "edit", content: editContent } : { action };

    setExiting(true);
    try {
      await marketingApi(`/queue/${current.id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
    } catch {
      // proceed optimistically
    }

    setTimeout(() => {
      setQueue((prev) => prev.slice(1));
      setReviewed((r) => r + 1);
      setEditing(false);
      setReasoningOpen(false);
      setExiting(false);
    }, 320);
  }

  const progress = total > 0 ? (reviewed / total) * 100 : 0;

  return (
    <div className="bf-agent-skin">
      <div className="page">
        <motion.div
          className="page-header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <h1 className="page-headline">Approval Queue</h1>
          <p className="page-subhead">Review AI-generated posts before they go live.</p>
        </motion.div>

        {total > 0 && (
          <div style={{ maxWidth: 640, marginBottom: "var(--space-8)" }}>
            <div style={{ fontSize: "var(--text-xs)", color: "var(--gray-500)", marginBottom: 4 }}>
              {reviewed} of {total} reviewed
            </div>
            <div style={{ height: 4, background: "var(--gray-100)", borderRadius: 2, overflow: "hidden" }}>
              <div style={{ width: `${progress}%`, height: "100%", background: "var(--black)", transition: "width 0.3s ease" }} />
            </div>
          </div>
        )}

        {loading ? (
          <div className="skeleton" style={{ height: 320, maxWidth: 640, borderRadius: "var(--radius-lg)" }} />
        ) : (
          <AnimatePresence mode="wait">
            {current ? (
              <motion.div
                key={current.id}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: exiting ? 0 : 1, x: exiting ? -40 : 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                style={{ maxWidth: 640 }}
              >
                <div className="queue-card">
                  <div className="queue-card-header">
                    <PlatformBadge platform={current.platform} />
                    <span style={{ fontSize: "var(--text-xs)", color: "var(--gray-400)" }}>
                      Scheduled: {getScheduleLabel(current)}
                    </span>
                  </div>

                  <div className="queue-card-body">
                    {editing ? (
                      <>
                        <textarea
                          className="composer-textarea"
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          style={{ minHeight: 160 }}
                          autoFocus
                        />
                        <div
                          className="char-count"
                          style={{
                            color:
                              editContent.length > CHAR_LIMITS[current.platform]
                                ? "#b91c1c"
                                : editContent.length > CHAR_LIMITS[current.platform] * 0.9
                                ? "#d97706"
                                : undefined,
                          }}
                        >
                          {editContent.length} / {CHAR_LIMITS[current.platform]}
                        </div>
                      </>
                    ) : (
                      <div className="queue-card-content">{current.content}</div>
                    )}

                    {current.reasoning && (
                      <div style={{ marginTop: "var(--space-4)" }}>
                        <button
                          className="queue-reasoning-toggle"
                          style={{ background: "none", color: "var(--gray-500)", fontSize: "var(--text-xs)" }}
                          onClick={() => setReasoningOpen((o) => !o)}
                        >
                          Why this post?
                          {reasoningOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                        </button>
                        <AnimatePresence>
                          {reasoningOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              style={{ overflow: "hidden" }}
                            >
                              <div
                                style={{
                                  marginTop: "var(--space-2)",
                                  padding: "var(--space-3) var(--space-4)",
                                  background: "var(--gray-50)",
                                  border: "var(--border)",
                                  borderRadius: "var(--radius-md)",
                                  fontSize: "var(--text-sm)",
                                  color: "var(--gray-600)",
                                }}
                              >
                                {current.reasoning}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )}

                    <div className="queue-card-actions" style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", marginTop: "var(--space-4)" }}>
                      {editing ? (
                        <>
                          <button className="btn btn-primary" onClick={() => handleAction("edit")}>
                            <Check size={14} />
                            Save & Approve
                          </button>
                          <button className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
                        </>
                      ) : (
                        <>
                          <button className="btn btn-primary" onClick={() => handleAction("approve")}>
                            <Check size={14} />
                            Approve
                          </button>
                          <button className="btn btn-outline" onClick={startEdit}>
                            <Edit2 size={14} />
                            Edit
                          </button>
                          <button className="btn btn-danger-ghost" onClick={() => handleAction("reject")}>
                            <X size={14} />
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="empty-state"
                style={{ maxWidth: 640 }}
              >
                <div className="empty-state-icon">
                  <Check size={32} />
                </div>
                <div className="empty-state-title">Queue is clear.</div>
                <div className="empty-state-desc">Agent will generate new posts on schedule.</div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
