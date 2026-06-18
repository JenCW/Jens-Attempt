import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Edit2, X, ChevronDown, ChevronUp } from 'lucide-react';
import { format } from 'date-fns';
import { api } from '../lib/api';
import { PlatformBadge } from '../components/PlatformBadge';

interface QueuePost {
  id: string;
  platform: 'linkedin' | 'twitter' | 'instagram' | 'facebook' | 'blog';
  content: string;
  scheduledAt?: string | null;
  scheduledFor?: string | null;
  status: 'draft' | 'pending' | 'approved' | 'approved-pending-publish' | 'published' | 'rejected';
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
  return dateValue ? format(new Date(dateValue), 'MMM d · h:mm a') : 'Unscheduled';
}

export default function ApprovalQueue() {
  const [queue, setQueue] = useState<QueuePost[]>([]);
  const [reviewed, setReviewed] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [editContent, setEditContent] = useState('');
  const [editing, setEditing] = useState(false);
  const [reasoningOpen, setReasoningOpen] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    api<QueueResponse>('/queue')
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

  async function handleAction(action: 'approve' | 'reject' | 'edit') {
    if (!current || exiting) return;
    const body: Record<string, string> =
      action === 'edit' ? { action: 'edit', content: editContent } : { action };

    setExiting(true);
    try {
      await api(`/queue/${current.id}`, {
        method: 'PATCH',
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

      {/* Progress */}
      {total > 0 && (
        <div style={{ maxWidth: 640, marginBottom: 'var(--space-8)' }}>
          <div className="queue-progress-label">
            {reviewed} of {total} reviewed
          </div>
          <div className="queue-progress-bar">
            <div className="queue-progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {loading ? (
        <div className="skeleton" style={{ height: 320, maxWidth: 640, borderRadius: 'var(--radius-lg)' }} />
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
                  <span
                    style={{
                      fontSize: 'var(--text-xs)',
                      color: 'var(--gray-400)',
                    }}
                  >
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
                        className={`char-count ${editContent.length > CHAR_LIMITS[current.platform] ? 'over' : editContent.length > CHAR_LIMITS[current.platform] * 0.9 ? 'warning' : ''}`}
                      >
                        {editContent.length} / {CHAR_LIMITS[current.platform]}
                      </div>
                    </>
                  ) : (
                    <div className="queue-card-content">{current.content}</div>
                  )}

                  {/* Reasoning */}
                  {current.reasoning && (
                    <div className="queue-reasoning">
                      <button
                        className="queue-reasoning-toggle"
                        onClick={() => setReasoningOpen((o) => !o)}
                      >
                        Why this post?
                        {reasoningOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                      </button>
                      <AnimatePresence>
                        {reasoningOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            style={{ overflow: 'hidden' }}
                          >
                            <div className="queue-reasoning-body">{current.reasoning}</div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  <div className="queue-card-actions">
                    {editing ? (
                      <>
                        <button
                          className="btn btn-primary"
                          onClick={() => handleAction('edit')}
                        >
                          <Check size={14} />
                          Save &amp; Approve
                        </button>
                        <button
                          className="btn btn-ghost"
                          onClick={() => setEditing(false)}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="btn btn-primary"
                          onClick={() => handleAction('approve')}
                        >
                          <Check size={14} />
                          Approve
                        </button>
                        <button
                          className="btn btn-outline"
                          onClick={startEdit}
                        >
                          <Edit2 size={14} />
                          Edit
                        </button>
                        <button
                          className="btn btn-danger-ghost"
                          onClick={() => handleAction('reject')}
                        >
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
              <div className="empty-state-desc">
                Agent will generate new posts on schedule.
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
