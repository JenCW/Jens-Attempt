"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import type { Question, Questionnaire, SubmittedAnswer } from "@/lib/questionnaires/types";

import styles from "./intake.module.css";

type AnswerState = Record<string, SubmittedAnswer | undefined>;

const STORAGE_KEY_PREFIX = "bf-intake-draft:";

export function QuestionnaireForm({ questionnaire }: { questionnaire: Questionnaire }) {
  const router = useRouter();
  const storageKey = useMemo(() => `${STORAGE_KEY_PREFIX}${questionnaire.slug}`, [questionnaire.slug]);

  const [answers, setAnswers] = useState<AnswerState>({});
  const [honeypot, setHoneypot] = useState("");
  const [startedAt] = useState(() => new Date().toISOString());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [draftLoaded, setDraftLoaded] = useState(false);

  // Restore draft from localStorage on mount.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) setAnswers(JSON.parse(raw));
    } catch {
      // ignore
    }
    setDraftLoaded(true);
  }, [storageKey]);

  // Save draft to localStorage on every change.
  useEffect(() => {
    if (!draftLoaded) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(answers));
    } catch {
      // quota or private mode — ignore
    }
  }, [answers, storageKey, draftLoaded]);

  function setText(qId: string, type: "text" | "textarea", value: string) {
    setAnswers((prev) => ({ ...prev, [qId]: { type, value } }));
  }

  function setRadio(qId: string, value: string) {
    setAnswers((prev) => {
      const existing = prev[qId];
      const other = existing && existing.type === "radio" ? existing.other : undefined;
      return { ...prev, [qId]: { type: "radio", value, other } };
    });
  }

  function setRadioOther(qId: string, other: string) {
    setAnswers((prev) => {
      const existing = prev[qId];
      const value = existing && existing.type === "radio" ? existing.value : "";
      return { ...prev, [qId]: { type: "radio", value, other } };
    });
  }

  function toggleCheckbox(qId: string, value: string, max?: number) {
    setAnswers((prev) => {
      const existing = prev[qId];
      const current = existing && existing.type === "checkbox" ? existing.values : [];
      const other = existing && existing.type === "checkbox" ? existing.other : undefined;
      const isOn = current.includes(value);
      let next: string[];
      if (isOn) {
        next = current.filter((v) => v !== value);
      } else if (max && current.length >= max) {
        return prev;
      } else {
        next = [...current, value];
      }
      return { ...prev, [qId]: { type: "checkbox", values: next, other } };
    });
  }

  function setCheckboxOther(qId: string, other: string) {
    setAnswers((prev) => {
      const existing = prev[qId];
      const values = existing && existing.type === "checkbox" ? existing.values : [];
      return { ...prev, [qId]: { type: "checkbox", values, other } };
    });
  }

  function validate(): Record<string, string> {
    const errs: Record<string, string> = {};
    for (const sec of questionnaire.sections) {
      for (const q of sec.questions) {
        if (!q.required) continue;
        const a = answers[q.id];
        if (!a) {
          errs[q.id] = "This one needs an answer.";
          continue;
        }
        if ((a.type === "text" || a.type === "textarea") && !a.value.trim()) {
          errs[q.id] = "This one needs an answer.";
        }
        if (a.type === "radio" && !a.value && !a.other) {
          errs[q.id] = "Pick one.";
        }
        if (a.type === "checkbox") {
          const count = a.values.length + (a.other ? 1 : 0);
          if (q.minSelect && count < q.minSelect) {
            errs[q.id] = `Pick at least ${q.minSelect}.`;
          }
        }
      }
    }
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const errs = validate();
    if (Object.keys(errs).length) {
      setFieldErrors(errs);
      const firstErrId = Object.keys(errs)[0];
      const el = document.getElementById(`q-${firstErrId}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setFieldErrors({});

    setSubmitting(true);
    try {
      const res = await fetch("/api/intake/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: questionnaire.slug,
          recipient: questionnaire.recipient,
          answers,
          startedAt,
          submittedAt: new Date().toISOString(),
          honeypot,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error ?? `Submission failed (${res.status})`);
      }

      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
      router.push(`/intake/${questionnaire.slug}/thank-you`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again in a moment.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-label={`Questionnaire for ${questionnaire.recipient.name}`}>
      {draftLoaded && Object.keys(answers).length > 0 && (
        <p className={styles.savedNote}>Draft restored — your previous answers are loaded</p>
      )}

      {/* Honeypot — bots fill this; humans never see it */}
      <div className={styles.honeypot} aria-hidden="true">
        <label>
          Don&apos;t fill this in:
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </label>
      </div>

      {questionnaire.sections.map((sec) => (
        <section key={sec.id} className={styles.section} aria-labelledby={`sec-${sec.id}`}>
          <p className={styles.secEyebrow}>{sec.eyebrow}</p>
          <h2 id={`sec-${sec.id}`} className={styles.secTitle}>
            {sec.title}
            {sec.subtitle && <span className={styles.secSubtitle}> {sec.subtitle}</span>}
          </h2>
          {sec.opener && <p className={styles.secOpener}>{sec.opener}</p>}

          {sec.questions.map((q, idx) => (
            <QuestionField
              key={q.id}
              q={q}
              index={idx + 1}
              sectionEyebrow={sec.eyebrow}
              answer={answers[q.id]}
              error={fieldErrors[q.id]}
              onText={(v) => setText(q.id, "text", v)}
              onTextarea={(v) => setText(q.id, "textarea", v)}
              onRadio={(v) => setRadio(q.id, v)}
              onRadioOther={(v) => setRadioOther(q.id, v)}
              onToggleCheckbox={(v) => toggleCheckbox(q.id, v, q.maxSelect)}
              onCheckboxOther={(v) => setCheckboxOther(q.id, v)}
            />
          ))}
        </section>
      ))}

      {error && (
        <div className={styles.errorBox} role="alert">
          {error}
        </div>
      )}

      <div className={styles.submitArea}>
        <p className={styles.submitNote}>That&apos;s all. Submit when you&apos;re ready.</p>
        <button type="submit" className={styles.submitBtn} disabled={submitting}>
          {submitting ? "Sending…" : "Send it back"}
        </button>
      </div>
    </form>
  );
}

function QuestionField({
  q,
  index,
  sectionEyebrow,
  answer,
  error,
  onText,
  onTextarea,
  onRadio,
  onRadioOther,
  onToggleCheckbox,
  onCheckboxOther,
}: {
  q: Question;
  index: number;
  sectionEyebrow: string;
  answer: SubmittedAnswer | undefined;
  error: string | undefined;
  onText: (v: string) => void;
  onTextarea: (v: string) => void;
  onRadio: (v: string) => void;
  onRadioOther: (v: string) => void;
  onToggleCheckbox: (v: string) => void;
  onCheckboxOther: (v: string) => void;
}) {
  const sectionNum = sectionEyebrow.split(" ")[0];
  const qNum = `Q.${sectionNum}.${String(index).padStart(2, "0")}`;
  const labelId = `q-label-${q.id}`;

  return (
    <div className={styles.question} id={`q-${q.id}`}>
      <p className={styles.qNum}>{qNum}</p>
      <p className={styles.qText} id={labelId}>
        {q.text}
      </p>
      {q.help && <p className={styles.qHelp}>{q.help}</p>}

      {q.type === "text" && (
        <input
          type="text"
          className={styles.input}
          aria-labelledby={labelId}
          aria-required={q.required}
          aria-invalid={!!error}
          placeholder={q.placeholder ?? ""}
          value={answer && answer.type === "text" ? answer.value : ""}
          onChange={(e) => onText(e.target.value)}
        />
      )}

      {q.type === "textarea" && (
        <textarea
          className={`${styles.textarea} ${q.textareaSize === "tall" ? styles.textareaTall : ""}`}
          aria-labelledby={labelId}
          aria-required={q.required}
          aria-invalid={!!error}
          placeholder={q.placeholder ?? ""}
          value={answer && answer.type === "textarea" ? answer.value : ""}
          onChange={(e) => onTextarea(e.target.value)}
        />
      )}

      {q.type === "radio" && q.options && (
        <>
          <div
            className={`${styles.opts} ${q.options.length > 4 ? styles.optsSingle : ""}`}
            role="radiogroup"
            aria-labelledby={labelId}
          >
            {q.options.map((opt) => {
              const checked = answer && answer.type === "radio" && answer.value === opt.value;
              return (
                <label key={opt.value} className={`${styles.opt} ${checked ? styles.optChecked : ""}`}>
                  <input
                    type="radio"
                    name={q.id}
                    value={opt.value}
                    checked={!!checked}
                    onChange={() => onRadio(opt.value)}
                  />
                  {opt.label}
                </label>
              );
            })}
          </div>
          {q.allowOther && (
            <>
              <p className={styles.otherLabel}>{q.otherLabel ?? "Or something else"}</p>
              <input
                type="text"
                className={styles.input}
                aria-label={`${q.text} — other`}
                placeholder=""
                value={answer && answer.type === "radio" ? (answer.other ?? "") : ""}
                onChange={(e) => onRadioOther(e.target.value)}
              />
            </>
          )}
        </>
      )}

      {q.type === "checkbox" && q.options && (
        <>
          <div
            className={`${styles.opts} ${q.options.length > 12 ? styles.optsThree : ""}`}
            role="group"
            aria-labelledby={labelId}
          >
            {q.options.map((opt) => {
              const checked =
                answer && answer.type === "checkbox" && answer.values.includes(opt.value);
              const atMax =
                !!q.maxSelect &&
                answer &&
                answer.type === "checkbox" &&
                answer.values.length >= q.maxSelect &&
                !checked;
              return (
                <label key={opt.value} className={`${styles.opt} ${checked ? styles.optChecked : ""}`}>
                  <input
                    type="checkbox"
                    value={opt.value}
                    checked={!!checked}
                    disabled={atMax}
                    onChange={() => onToggleCheckbox(opt.value)}
                  />
                  {opt.label}
                </label>
              );
            })}
          </div>
          {q.allowOther && (
            <>
              <p className={styles.otherLabel}>{q.otherLabel ?? "Or write your own"}</p>
              <input
                type="text"
                className={styles.input}
                aria-label={`${q.text} — other`}
                value={answer && answer.type === "checkbox" ? (answer.other ?? "") : ""}
                onChange={(e) => onCheckboxOther(e.target.value)}
              />
            </>
          )}
        </>
      )}

      {error && <p className={styles.fieldError} role="alert">{error}</p>}
    </div>
  );
}
