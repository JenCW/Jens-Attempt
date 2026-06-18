import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Plus } from "lucide-react";
import { salesApi } from "@/lib/sales-api";

// Ported 1:1 from hub/sales-agent/src/pages/Composer.tsx.

interface GenerateResponse {
  businessName: string;
  contactName: string;
  contactEmail: string;
  subject: string;
  body: string;
  linkedinConnectNote: string;
  linkedinDm: string;
  linkedinFollowUp: string;
}

export default function SalesComposer() {
  const [businessName, setBusinessName] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [city, setCity] = useState("");
  const [personalizationPoint, setPersonalizationPoint] = useState("");
  const [tone, setTone] = useState("direct and helpful");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [linkedinConnectNote, setLinkedinConnectNote] = useState("");
  const [linkedinDm, setLinkedinDm] = useState("");
  const [linkedinFollowUp, setLinkedinFollowUp] = useState("");
  const [generating, setGenerating] = useState(false);
  const [status, setStatus] = useState("");

  async function handleGenerate() {
    if (!businessName.trim() || !contactEmail.trim()) {
      setStatus("Business name and contact email required.");
      return;
    }
    setGenerating(true);
    setStatus("");
    try {
      const result = await salesApi<GenerateResponse>("/composer/generate", {
        method: "POST",
        body: JSON.stringify({ businessName, contactName, contactEmail, city, personalizationPoint, tone }),
      });
      setSubject(result.subject);
      setBody(result.body);
      setLinkedinConnectNote(result.linkedinConnectNote);
      setLinkedinDm(result.linkedinDm);
      setLinkedinFollowUp(result.linkedinFollowUp);
    } catch {
      setStatus("Generation failed. Check API connection.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleAddToQueue() {
    if (!subject.trim() || !body.trim()) {
      setStatus("Write or generate outreach first.");
      return;
    }
    try {
      await salesApi("/queue/generate", {
        method: "POST",
        body: JSON.stringify({
          businessName,
          contactName,
          contactEmail,
          subject,
          body,
          linkedinConnectNote,
          linkedinDm,
          linkedinFollowUp,
          source: "composer",
        }),
      });
      setStatus("Added to approval queue.");
      setBusinessName("");
      setContactName("");
      setContactEmail("");
      setCity("");
      setPersonalizationPoint("");
      setSubject("");
      setBody("");
      setLinkedinConnectNote("");
      setLinkedinDm("");
      setLinkedinFollowUp("");
    } catch {
      setStatus("Failed to add to queue.");
    }
  }

  return (
    <div className="bf-agent-skin">
      <div className="page">
        <motion.div
          className="page-header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <h1 className="page-headline">Compose</h1>
          <p className="page-subhead">Draft outreach to a specific prospect.</p>
        </motion.div>

        <motion.div
          className="composer-layout"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        >
          <div>
            <div style={{ marginBottom: "var(--space-3)" }}>
              <div className="strategy-doc-label">Subject</div>
              <input
                type="text"
                className="composer-textarea"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject line — specific, not salesy"
                style={{ minHeight: "auto" }}
              />
            </div>

            <div>
              <div className="strategy-doc-label">Body</div>
              <textarea
                className="composer-textarea"
                placeholder="Write as Jen — direct, specific, low-pressure, one idea, one CTA. No hype, no fake familiarity."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                style={{ minHeight: 240 }}
              />
              <div className="char-count">{body.length} chars</div>
            </div>

            <div style={{ marginTop: "var(--space-5)" }}>
              <div className="strategy-doc-label">LinkedIn Connect Note</div>
              <textarea
                className="composer-textarea"
                placeholder="Short, no pitch."
                value={linkedinConnectNote}
                onChange={(e) => setLinkedinConnectNote(e.target.value)}
                style={{ minHeight: 92 }}
              />
            </div>

            <div style={{ marginTop: "var(--space-4)" }}>
              <div className="strategy-doc-label">LinkedIn First DM</div>
              <textarea
                className="composer-textarea"
                placeholder="Shorter than email. One clear idea."
                value={linkedinDm}
                onChange={(e) => setLinkedinDm(e.target.value)}
                style={{ minHeight: 140 }}
              />
            </div>

            <div style={{ marginTop: "var(--space-4)" }}>
              <div className="strategy-doc-label">LinkedIn Follow-Up</div>
              <textarea
                className="composer-textarea"
                placeholder="Add one new useful angle."
                value={linkedinFollowUp}
                onChange={(e) => setLinkedinFollowUp(e.target.value)}
                style={{ minHeight: 120 }}
              />
            </div>

            <div style={{ marginTop: "var(--space-5)", display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
              <button className="btn btn-primary" onClick={handleAddToQueue}>
                <Plus size={14} />
                Add to Queue
              </button>
              {status && (
                <span style={{ fontSize: "var(--text-xs)", color: "var(--gray-500)" }}>{status}</span>
              )}
            </div>
          </div>

          <div>
            <div className="card" style={{ position: "sticky", top: "var(--space-6)" }}>
              <div
                style={{
                  fontSize: "var(--text-xs)",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "var(--gray-400)",
                  marginBottom: "var(--space-4)",
                }}
              >
                Prospect Info
              </div>

              {[
                { label: "Business name", value: businessName, set: setBusinessName, placeholder: "e.g. Coastal Custom Homes" },
                { label: "Contact name", value: contactName, set: setContactName, placeholder: "e.g. Mike" },
                { label: "Contact email", value: contactEmail, set: setContactEmail, placeholder: "mike@example.com" },
                { label: "City", value: city, set: setCity, placeholder: "Newport Beach, CA" },
                { label: "Personalization point", value: personalizationPoint, set: setPersonalizationPoint, placeholder: "Something specific to reference" },
                { label: "Tone", value: tone, set: setTone, placeholder: "direct and helpful" },
              ].map((field) => (
                <div key={field.label} style={{ marginBottom: "var(--space-3)" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "var(--text-xs)",
                      fontWeight: 600,
                      color: "var(--gray-500)",
                      marginBottom: "var(--space-1)",
                    }}
                  >
                    {field.label}
                  </label>
                  <input
                    type="text"
                    value={field.value}
                    onChange={(e) => field.set(e.target.value)}
                    placeholder={field.placeholder}
                    style={{
                      width: "100%",
                      padding: "var(--space-2) var(--space-3)",
                      border: "var(--border)",
                      borderRadius: "var(--radius-md)",
                      fontSize: "var(--text-sm)",
                      color: "var(--black)",
                      background: "var(--white)",
                    }}
                  />
                </div>
              ))}

              <button
                className="btn btn-primary w-full"
                onClick={handleGenerate}
                disabled={generating}
                style={{ width: "100%", justifyContent: "center", marginTop: "var(--space-3)" }}
              >
                <Sparkles size={14} />
                {generating ? "Generating..." : "Generate Draft"}
              </button>

              <div className="divider" />

              <div style={{ fontSize: "var(--text-xs)", color: "var(--gray-400)", lineHeight: 1.5 }}>
                <strong style={{ color: "var(--gray-600)" }}>Voice reminder:</strong> Jen's voice is direct, specific,
                low-pressure. One idea. One CTA. No fake familiarity, no hype, no urgency. Email and LinkedIn should
                feel like the same person wrote them.
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
