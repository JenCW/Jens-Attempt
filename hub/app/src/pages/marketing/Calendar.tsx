import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, ChevronLeft, ChevronRight } from "lucide-react";
import { format, startOfWeek, addDays, isSameDay } from "date-fns";
import { marketingApi } from "@/lib/marketing-api";
import { PlatformBadge } from "@/components/marketing/PlatformBadge";

// Ported 1:1 from hub/marketing-agent/src/pages/Calendar.tsx.

interface CalendarPost {
  id: string;
  platform: "linkedin" | "twitter" | "instagram" | "facebook" | "blog";
  content: string;
  scheduledAt?: string | null;
  scheduledFor?: string | null;
  status: "draft" | "pending" | "approved" | "approved-pending-publish" | "published";
}

interface CalendarResponse {
  posts: CalendarPost[];
}

const PLATFORMS = ["linkedin", "twitter", "instagram", "facebook", "blog"] as const;
type Platform = (typeof PLATFORMS)[number];

const CHAR_LIMITS: Record<Platform, number> = {
  linkedin: 3000,
  twitter: 280,
  instagram: 2200,
  facebook: 63206,
  blog: 20000,
};

const PLATFORM_SHORT_LABELS: Record<Platform, string> = {
  linkedin: "LI",
  twitter: "TW",
  instagram: "IG",
  facebook: "FB",
  blog: "BG",
};

function getScheduledAt(post: CalendarPost) {
  return post.scheduledAt || post.scheduledFor || null;
}

function getWeekDays(anchor: Date) {
  const start = startOfWeek(anchor, { weekStartsOn: 1 });
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export default function MarketingCalendar() {
  const [posts, setPosts] = useState<CalendarPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [weekAnchor, setWeekAnchor] = useState(new Date());
  const [selectedPost, setSelectedPost] = useState<CalendarPost | null>(null);
  const [editContent, setEditContent] = useState("");
  const [editing, setEditing] = useState(false);

  const weekDays = getWeekDays(weekAnchor);

  useEffect(() => {
    marketingApi<CalendarResponse>("/calendar")
      .then((data) => {
        setPosts(data.posts ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function handleGenerate() {
    setGenerating(true);
    try {
      const result = await marketingApi<CalendarResponse>("/calendar/generate", { method: "POST" });
      setPosts((prev) => {
        const newIds = new Set((result.posts ?? []).map((p) => p.id));
        return [...prev.filter((p) => !newIds.has(p.id)), ...(result.posts ?? [])];
      });
    } catch {
      // fail silently
    } finally {
      setGenerating(false);
    }
  }

  function openPost(post: CalendarPost) {
    setSelectedPost(post);
    setEditContent(post.content);
    setEditing(false);
  }

  async function saveEdit() {
    if (!selectedPost) return;
    try {
      const updated = await marketingApi<CalendarPost>(`/queue/${selectedPost.id}`, {
        method: "PATCH",
        body: JSON.stringify({ action: "edit", content: editContent }),
      });
      setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setSelectedPost(updated);
      setEditing(false);
    } catch {
      // fail silently
    }
  }

  function getPostsForCell(platform: Platform, day: Date) {
    return posts.filter((p) => {
      const scheduledAt = getScheduledAt(p);
      const d = new Date(scheduledAt || "");
      if (Number.isNaN(d.getTime())) return false;
      return p.platform === platform && isSameDay(d, day);
    });
  }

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
            <h1 className="page-headline">Content Calendar</h1>
            <p className="page-subhead">Scheduled, pending, and drafted posts for the week.</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
              <button className="btn btn-outline btn-sm" onClick={() => setWeekAnchor((d) => addDays(d, -7))}>
                <ChevronLeft size={14} />
              </button>
              <span style={{ fontSize: "var(--text-sm)", color: "var(--gray-500)", minWidth: 140, textAlign: "center" }}>
                {format(weekDays[0], "MMM d")} – {format(weekDays[6], "MMM d, yyyy")}
              </span>
              <button className="btn btn-outline btn-sm" onClick={() => setWeekAnchor((d) => addDays(d, 7))}>
                <ChevronRight size={14} />
              </button>
            </div>
            <button className="btn btn-primary" onClick={handleGenerate} disabled={generating}>
              <Sparkles size={14} />
              {generating ? "Generating..." : "Generate Week"}
            </button>
          </div>
        </motion.div>

        {loading ? (
          <div className="skeleton" style={{ height: 400, borderRadius: "var(--radius-lg)" }} />
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <div
              className="calendar-week-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "60px repeat(7, minmax(0, 1fr))",
                gap: 4,
              }}
            >
              <div />
              {weekDays.map((day) => (
                <div
                  key={day.toISOString()}
                  style={{
                    padding: "8px 4px",
                    textAlign: "center",
                    fontSize: "var(--text-xs)",
                  }}
                >
                  <div style={{ fontWeight: 800, color: isSameDay(day, new Date()) ? "var(--black)" : "var(--gray-700)" }}>
                    {format(day, "EEE")}
                  </div>
                  <div style={{ fontWeight: 400, color: "var(--gray-400)", marginTop: 2 }}>{format(day, "d")}</div>
                </div>
              ))}

              {PLATFORMS.map((platform) => (
                <div key={platform} style={{ display: "contents" }}>
                  <div
                    key={`${platform}-label`}
                    style={{
                      padding: "8px 4px",
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: 1.2,
                      color: "var(--gray-500)",
                      textTransform: "uppercase",
                      textAlign: "center",
                    }}
                  >
                    {PLATFORM_SHORT_LABELS[platform]}
                  </div>
                  {weekDays.map((day) => {
                    const cellPosts = getPostsForCell(platform, day);
                    return (
                      <div
                        key={`${platform}-${day.toISOString()}`}
                        style={{
                          background: "var(--white)",
                          border: "var(--border)",
                          borderRadius: "var(--radius-sm)",
                          padding: 6,
                          minHeight: 64,
                        }}
                      >
                        {cellPosts.map((post) => (
                          <div
                            key={post.id}
                            onClick={() => openPost(post)}
                            title={post.content}
                            style={{
                              fontSize: 10,
                              padding: "2px 6px",
                              borderRadius: 4,
                              background: "var(--gray-100)",
                              marginBottom: 2,
                              cursor: "pointer",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {getScheduledAt(post) ? format(new Date(getScheduledAt(post)!), "h:mm a") : "unscheduled"} ·{" "}
                            {post.content.slice(0, 30)}…
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        <AnimatePresence>
          {selectedPost && (
            <>
              <motion.div className="slideover-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedPost(null)} />
              <motion.div
                className="slideover"
                initial={{ x: 480 }}
                animate={{ x: 0 }}
                exit={{ x: 480 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="slideover-header">
                  <div>
                    <div className="slideover-title">Post Preview</div>
                    <div style={{ marginTop: 4 }}>
                      <PlatformBadge platform={selectedPost.platform} />
                    </div>
                  </div>
                  <button className="btn btn-ghost btn-sm" onClick={() => setSelectedPost(null)}>
                    <X size={16} />
                  </button>
                </div>
                <div className="slideover-body">
                  <div style={{ fontSize: "var(--text-xs)", color: "var(--gray-400)", marginBottom: "var(--space-4)" }}>
                    Scheduled:{" "}
                    {getScheduledAt(selectedPost) ? format(new Date(getScheduledAt(selectedPost)!), "MMM d, yyyy h:mm a") : "Unscheduled"} ·{" "}
                    <span
                      style={{
                        textTransform: "capitalize",
                        fontWeight: 600,
                        color:
                          selectedPost.status === "approved" || selectedPost.status === "approved-pending-publish"
                            ? "var(--black)"
                            : "var(--gray-500)",
                      }}
                    >
                      {selectedPost.status}
                    </span>
                  </div>

                  {editing ? (
                    <>
                      <textarea
                        className="composer-textarea"
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        style={{ minHeight: 200 }}
                      />
                      <div className="char-count">
                        {editContent.length} / {CHAR_LIMITS[selectedPost.platform]}
                      </div>
                      <div style={{ display: "flex", gap: "var(--space-2)", marginTop: "var(--space-4)" }}>
                        <button className="btn btn-primary btn-sm" onClick={saveEdit}>Save</button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setEditing(false);
                            setEditContent(selectedPost.content);
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p style={{ fontSize: "var(--text-base)", lineHeight: 1.7, whiteSpace: "pre-wrap", marginBottom: "var(--space-6)" }}>
                        {selectedPost.content}
                      </p>
                      <button className="btn btn-outline btn-sm" onClick={() => setEditing(true)}>Edit</button>
                    </>
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
