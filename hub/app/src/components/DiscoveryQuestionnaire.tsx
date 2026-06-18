import { useState } from "react";

const API_BASE = "/.netlify/functions";

interface Question {
  id: number;
  text: string;
  type: "open" | "choice";
  options?: string[];
}

interface Section {
  title: string;
  questions: Question[];
}

interface QuestionnaireResult {
  ok: boolean;
  market: string;
  totalQuestions: number;
  sections: Section[];
  recordId?: string;
  generatedAt: string;
  error?: string;
}

export function DiscoveryQuestionnaire() {
  const [market, setMarket] = useState("");
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState<QuestionnaireResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [leadEmail, setLeadEmail] = useState("");
  const [leadName, setLeadName] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<string | null>(null);

  async function generate() {
    if (!market.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`${API_BASE}/questionnaire-generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ market: market.trim(), notes: notes.trim() || undefined }),
      });
      const data: QuestionnaireResult = await res.json();
      if (!data.ok) throw new Error(data.error || "Generation failed");
      setResult(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function toMarkdown(): string {
    if (!result) return "";
    let md = `# Discovery Questionnaire — ${result.market}\n\n`;
    md += `Thanks for taking the time. Be specific. Don't write the marketing version — write the version you'd tell someone over a beer.\n\n---\n\n`;
    for (const section of result.sections) {
      md += `## ${section.title}\n\n`;
      for (const q of section.questions) {
        if (q.type === "choice" && q.options?.length) {
          md += `**${q.id}. ${q.text}**\n`;
          for (const opt of q.options) {
            md += `- ${opt}\n`;
          }
          md += "\n";
        } else {
          md += `**${q.id}. ${q.text}**\n\n`;
        }
      }
      md += "---\n\n";
    }
    md += `That's it. Send back when you're done — even if some answers are rougher than others, I'd rather have your real voice than polished filler.\n`;
    return md;
  }

  async function copyToClipboard() {
    const md = toMarkdown();
    await navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function downloadMarkdown() {
    const md = toMarkdown();
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `discovery-questionnaire-${result?.market.toLowerCase().replace(/\s+/g, "-") || "draft"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      {/* Input form */}
      <div style={{ marginBottom: "1.5rem" }}>
        <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 600, fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-secondary, #888)" }}>
          Market / Industry
        </label>
        <input
          type="text"
          value={market}
          onChange={(e) => setMarket(e.target.value)}
          placeholder="e.g. Mortgage lending, Hispanic market in Southern California"
          style={{
            width: "100%",
            padding: "0.75rem 1rem",
            fontSize: "0.95rem",
            borderRadius: "8px",
            border: "1px solid var(--border, #333)",
            background: "var(--bg-card, #1a1a1a)",
            color: "var(--text-primary, #fff)",
            outline: "none",
          }}
          onKeyDown={(e) => e.key === "Enter" && generate()}
        />
      </div>

      <div style={{ marginBottom: "1.5rem" }}>
        <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 600, fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-secondary, #888)" }}>
          Extra Notes (optional)
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Anything specific you want the questionnaire to dig into..."
          rows={3}
          style={{
            width: "100%",
            padding: "0.75rem 1rem",
            fontSize: "0.95rem",
            borderRadius: "8px",
            border: "1px solid var(--border, #333)",
            background: "var(--bg-card, #1a1a1a)",
            color: "var(--text-primary, #fff)",
            outline: "none",
            resize: "vertical",
          }}
        />
      </div>

      <button
        onClick={generate}
        disabled={loading || !market.trim()}
        style={{
          padding: "0.75rem 2rem",
          fontSize: "0.95rem",
          fontWeight: 600,
          borderRadius: "8px",
          border: "none",
          background: loading ? "var(--border, #333)" : "var(--gold, #c9a84c)",
          color: loading ? "var(--text-secondary, #888)" : "#000",
          cursor: loading ? "wait" : "pointer",
          transition: "all 0.2s",
        }}
      >
        {loading ? "Generating..." : "Generate Questionnaire"}
      </button>

      {/* Error */}
      {error && (
        <div style={{ marginTop: "1rem", padding: "0.75rem 1rem", borderRadius: "8px", background: "#3a1c1c", color: "#f87171", fontSize: "0.9rem" }}>
          {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <div style={{ marginTop: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
            <h4 style={{ margin: 0, fontSize: "1.1rem" }}>
              {result.totalQuestions} questions — {result.market}
            </h4>
            <button onClick={copyToClipboard} style={{ padding: "0.4rem 1rem", fontSize: "0.85rem", borderRadius: "6px", border: "1px solid var(--border, #333)", background: "transparent", color: "var(--text-primary, #fff)", cursor: "pointer" }}>
              {copied ? "Copied!" : "Copy as Markdown"}
            </button>
            <button onClick={downloadMarkdown} style={{ padding: "0.4rem 1rem", fontSize: "0.85rem", borderRadius: "6px", border: "1px solid var(--border, #333)", background: "transparent", color: "var(--text-primary, #fff)", cursor: "pointer" }}>
              Download .md
            </button>
          </div>

          {/* Send via email */}
          <div style={{ marginTop: "1.5rem", padding: "1.25rem", borderRadius: "8px", border: "1px solid var(--border, #333)", background: "var(--bg-card, #1a1a1a)" }}>
            <p style={{ margin: "0 0 0.75rem", fontWeight: 600, fontSize: "0.9rem" }}>Send to Lead</p>
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "flex-end" }}>
              <div style={{ flex: "1 1 180px" }}>
                <label style={{ display: "block", marginBottom: "0.25rem", fontSize: "0.8rem", color: "var(--text-secondary, #888)" }}>Name</label>
                <input type="text" value={leadName} onChange={(e) => setLeadName(e.target.value)} placeholder="Their name" style={{ width: "100%", padding: "0.5rem 0.75rem", fontSize: "0.9rem", borderRadius: "6px", border: "1px solid var(--border, #333)", background: "var(--bg-card, #111)", color: "var(--text-primary, #fff)", outline: "none" }} />
              </div>
              <div style={{ flex: "2 1 250px" }}>
                <label style={{ display: "block", marginBottom: "0.25rem", fontSize: "0.8rem", color: "var(--text-secondary, #888)" }}>Email</label>
                <input type="email" value={leadEmail} onChange={(e) => setLeadEmail(e.target.value)} placeholder="lead@example.com" style={{ width: "100%", padding: "0.5rem 0.75rem", fontSize: "0.9rem", borderRadius: "6px", border: "1px solid var(--border, #333)", background: "var(--bg-card, #111)", color: "var(--text-primary, #fff)", outline: "none" }} />
              </div>
              <button
                onClick={async () => {
                  if (!leadEmail.includes("@") || !result) return;
                  setSending(true);
                  setSent(null);
                  try {
                    const res = await fetch(`${API_BASE}/questionnaire-send`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ to: leadEmail, leadName, market: result.market, recordId: result.recordId }),
                    });
                    const data = await res.json();
                    if (!data.ok) throw new Error(data.error || "Send failed");
                    setSent(`Sent to ${leadEmail}`);
                  } catch (err: unknown) {
                    setError(err instanceof Error ? err.message : "Send failed");
                  } finally {
                    setSending(false);
                  }
                }}
                disabled={sending || !leadEmail.includes("@")}
                style={{ padding: "0.5rem 1.5rem", fontSize: "0.9rem", fontWeight: 600, borderRadius: "6px", border: "none", background: sending ? "var(--border, #333)" : "var(--gold, #c9a84c)", color: sending ? "var(--text-secondary, #888)" : "#000", cursor: sending ? "wait" : "pointer", whiteSpace: "nowrap" }}
              >
                {sending ? "Sending..." : "Send Email"}
              </button>
            </div>
            {sent && <p style={{ margin: "0.5rem 0 0", fontSize: "0.85rem", color: "#4ade80" }}>{sent}</p>}
          </div>

          {result.sections.map((section, si) => (
            <div key={si} style={{ marginBottom: "2rem" }}>
              <h5 style={{ fontSize: "0.95rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--gold, #c9a84c)", marginBottom: "0.75rem" }}>
                {section.title}
              </h5>
              {section.questions.map((q) => (
                <div key={q.id} style={{ marginBottom: "1rem", paddingLeft: "0.5rem", borderLeft: "2px solid var(--border, #333)" }}>
                  <p style={{ margin: "0 0 0.25rem", fontSize: "0.95rem" }}>
                    <strong>{q.id}.</strong> {q.text}
                  </p>
                  {q.type === "choice" && q.options && (
                    <ul style={{ margin: "0.25rem 0 0", paddingLeft: "1.5rem", fontSize: "0.85rem", color: "var(--text-secondary, #888)" }}>
                      {q.options.map((opt, oi) => (
                        <li key={oi}>{opt}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
