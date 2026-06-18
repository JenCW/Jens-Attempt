import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { AlertTriangle, Send, Check, Loader2 } from "lucide-react";
import { fetchApi } from "@/lib/api";

interface Idea {
  id: string;
  rawText: string;
  category: string;
  status: string;
  tags: string[];
  aiNotes: string;
  confidence: number | null;
  source: string;
  createdAt: string | null;
}

interface SecondBrainData {
  ok: boolean;
  needsReview: Idea[];
  byCategory: Record<string, Idea[]>;
  todayCount: number;
  error?: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  idea: "Ideas",
  task: "Tasks",
  reference: "Reference",
  question: "Questions",
  insight: "Insights",
};

const listVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, x: -6 },
  show: { opacity: 1, x: 0, transition: { duration: 0.25, ease: "easeOut" } },
};

function formatAge(dateStr: string | null) {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const h = Math.floor(diff / 3_600_000);
  if (h < 1) return "just now";
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

type CaptureState = "idle" | "sending" | "sent" | "error";

export function SecondBrain() {
  const [text, setText] = useState("");
  const [captureState, setCaptureState] = useState<CaptureState>("idle");
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["second-brain"],
    queryFn: () => fetchApi<SecondBrainData>("/second-brain"),
    refetchInterval: 60_000,
  });

  const handleCapture = async () => {
    const trimmed = text.trim();
    if (!trimmed || captureState === "sending") return;
    setCaptureState("sending");
    try {
      await fetchApi("/second-brain/capture", {
        method: "POST",
        body: JSON.stringify({ text: trimmed, source: "hub" }),
      });
      setText("");
      setCaptureState("sent");
      queryClient.invalidateQueries({ queryKey: ["second-brain"] });
      setTimeout(() => setCaptureState("idle"), 2200);
    } catch {
      setCaptureState("error");
      setTimeout(() => setCaptureState("idle"), 3000);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleCapture();
    }
  };

  if (isLoading) {
    return (
      <div className="sb-loading">
        <div className="hub-skeleton" style={{ height: 20, width: "45%" }} />
        <div className="hub-skeleton" style={{ height: 16, width: "65%", marginTop: 8 }} />
        <div className="hub-skeleton" style={{ height: 16, width: "55%", marginTop: 8 }} />
      </div>
    );
  }

  const { needsReview = [], byCategory = {}, todayCount = 0 } = data || {};

  return (
    <div className="sb-root">
      {/* Quick capture */}
      <div className="sb-capture-wrap">
        <textarea
          placeholder="Capture a thought, idea, or task... (Enter to send)"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={2}
          className="sb-capture-input"
          disabled={captureState === "sending"}
        />
        <div className="sb-capture-footer">
          <span className="sb-capture-hint">
            {todayCount > 0 ? `${todayCount} captured today` : "Nothing captured today yet"}
          </span>
          <button
            type="button"
            onClick={handleCapture}
            disabled={!text.trim() || captureState === "sending"}
            className={`sb-capture-btn ${captureState}`}
          >
            {captureState === "sending" && <Loader2 size={13} className="sb-spin" />}
            {captureState === "sent" && <><Check size={13} />Captured</>}
            {captureState === "error" && "Error — retry"}
            {captureState === "idle" && <><Send size={13} />Capture</>}
          </button>
        </div>
      </div>

      {/* Needs review queue */}
      {needsReview.length > 0 && (
        <div className="sb-review-block">
          <div className="sb-review-header">
            <AlertTriangle size={13} />
            <span>Needs Review ({needsReview.length})</span>
          </div>
          <motion.ul
            initial="hidden"
            animate="show"
            variants={listVariants}
            style={{ listStyle: "none" }}
          >
            {needsReview.map((idea) => (
              <motion.li key={idea.id} variants={itemVariants} className="sb-review-item">
                <p className="sb-idea-text">{idea.rawText}</p>
                {idea.aiNotes && <p className="sb-idea-notes">{idea.aiNotes}</p>}
                <div className="sb-idea-meta">
                  <span className="sb-category-tag">{idea.category}</span>
                  {idea.confidence !== null && (
                    <span className="sb-confidence">
                      {Math.round((idea.confidence ?? 0) * 100)}% confidence
                    </span>
                  )}
                  <span className="sb-age">{formatAge(idea.createdAt)}</span>
                </div>
              </motion.li>
            ))}
          </motion.ul>
        </div>
      )}

      {/* Processed ideas by category */}
      {Object.keys(byCategory).length > 0 && (
        <div className="sb-processed-block">
          {Object.entries(byCategory).map(([category, ideas]) => (
            <div key={category} className="sb-category-group">
              <p className="sb-category-label">
                {CATEGORY_LABELS[category] ?? category}
                <span className="sb-category-count">{ideas.length}</span>
              </p>
              <ul style={{ listStyle: "none" }}>
                {ideas.slice(0, 5).map((idea) => (
                  <li key={idea.id} className="sb-processed-item">
                    <p className="sb-idea-text">{idea.aiNotes || idea.rawText}</p>
                    <div className="sb-idea-meta">
                      {(idea.tags || []).map((tag) => (
                        <span key={tag} className="sb-tag">#{tag}</span>
                      ))}
                      <span className="sb-age">{formatAge(idea.createdAt)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {needsReview.length === 0 && Object.keys(byCategory).length === 0 && (
        <p className="hub-empty">
          No ideas captured yet. Use the box above or your iPhone Shortcut.
        </p>
      )}
    </div>
  );
}
