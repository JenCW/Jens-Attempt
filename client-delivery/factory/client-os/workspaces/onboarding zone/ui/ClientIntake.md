# Research Questionnaire Form — Parked Component

**Status:** Parked — not wired into any app right now. Preserved here so it doesn't get forgotten.

**Where this is going:** `portals/client-portal-app/` (app does not exist yet). When that app is built, drop this component in, swap the client selector dropdown for a JWT-derived client_id, and wire it to the client-portal-api endpoints instead of hub-api.

**History:** Built 2026-04-21 and briefly lived in the internal hub at `hub/app/src/components/ClientIntake.tsx`. Removed from the hub because the hub is for Jen, not for clients. Moved here to wait for the client-portal-app to be built.

---

## What this component does

Dynamic React form that:

1. Fetches the question schema (`/intake/schema`) — 29 questions across 10 sections, defined in `../schema/questionnaire-schema.json`.
2. Fetches the list of available clients (`/intake/clients`) — scans `clients/*/client-profile.json`.
3. Renders every question in the right UI type (short text, long text, single-select dropdown, multi-select pill buttons, email, phone).
4. Validates required fields live as the user types.
5. Supports dry-run validation before save.
6. Submits to `/intake/submit`, which calls the `submit-client-questionnaire` MCP, which writes `clients/{id}/02_intake/questionnaire.json` and marks the `research-questionnaire` milestone complete.

---

## What needs to change when it moves to the client portal

1. **Drop the client selector.** The dropdown exists because the hub is internal and Jen picks a client manually. In the client portal, the client is the authenticated user — the JWT carries their `client_id` and the backend pins the submission to that id. Remove the `<label>Client</label>` block entirely.
2. **Drop the "submitted by" field.** Same reason — the authenticated user is known.
3. **Swap API paths.** Change `/intake/schema`, `/intake/clients`, `/intake/submit` from hub-api → client-portal-api. The endpoints have the same shape; just different server. Client-portal-api will need new routes: `GET /client/questionnaire/schema`, `POST /client/questionnaire/submit`. Use JWT-derived `client_id`, not from body.
4. **Replace `@/lib/api` import.** Hub-specific helper. Replace with the client-portal-app's equivalent.
5. **Restyle if needed.** Current styling uses zinc+cyan (hub theme). Client portal may have different brand tokens.

---

## Backend endpoints that support this form (still live in hub-api)

These 4 endpoints in `portals/hub-api/index.js` were built for this form. They still work but nothing in the hub calls them now that the form is removed. Leaving them in place — they'll be templates for the client-portal-api endpoints:

- `GET /intake/schema` — returns `schema/questionnaire-schema.json`
- `GET /intake/clients` — lists clients with their onboarding stage
- `GET /intake/status/:client_id` — calls `validate-onboarding` MCP
- `POST /intake/submit` — calls `submit-client-questionnaire` MCP

When the client-portal-app ships, either:
- Mirror these endpoints into client-portal-api (simpler, two servers serve the same contract), OR
- Remove them from hub-api entirely (cleaner, only client-portal-api handles intake).

---

## Component source (TSX)

```tsx
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, AlertTriangle, FileText, Loader2 } from "lucide-react";
import { fetchApi } from "@/lib/api";

type QuestionType =
  | "short_text"
  | "long_text"
  | "single_select"
  | "multi_select"
  | "email"
  | "phone";

interface Question {
  id: string;
  label: string;
  type: QuestionType;
  required?: boolean;
  help?: string;
  options?: string[];
}

interface Section {
  id: string;
  title: string;
  questions: Question[];
}

interface Schema {
  version: string;
  title: string;
  description: string;
  sections: Section[];
}

interface ClientRow {
  client_id: string;
  business_name: string | null;
  stage: string | null;
}

type Answer = string | string[];

interface SubmitResult {
  ok: boolean;
  signal?: string;
  required_action?: string;
  reason?: string;
  errors?: string[];
  artifact_path?: string;
  from_stage?: string;
  to_stage?: string;
  message?: string;
}

export function ClientIntake() {
  const [schema, setSchema] = useState<Schema | null>(null);
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [clientId, setClientId] = useState<string>("");
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [submittedBy, setSubmittedBy] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    Promise.all([
      fetchApi<Schema>("/intake/schema"),
      fetchApi<{ clients: ClientRow[] }>("/intake/clients"),
    ])
      .then(([s, c]) => {
        if (!mounted) return;
        setSchema(s);
        setClients(c.clients);
      })
      .catch((e) => mounted && setLoadError(e.message))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  const flatQuestions = useMemo(() => {
    if (!schema) return [] as Question[];
    return schema.sections.flatMap((s) => s.questions);
  }, [schema]);

  const requiredMissing = useMemo(() => {
    return flatQuestions
      .filter((q) => q.required)
      .filter((q) => {
        const v = answers[q.id];
        if (Array.isArray(v)) return v.length === 0;
        return !v || String(v).trim() === "";
      })
      .map((q) => q.id);
  }, [answers, flatQuestions]);

  function setAnswer(id: string, value: Answer) {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  }

  function toggleMulti(id: string, option: string) {
    const cur = (answers[id] as string[]) || [];
    setAnswer(
      id,
      cur.includes(option) ? cur.filter((o) => o !== option) : [...cur, option]
    );
  }

  async function submit(dryRun = false) {
    if (!clientId) {
      setResult({ ok: false, message: "Pick a client first" });
      return;
    }
    setSubmitting(true);
    setResult(null);
    try {
      const r = await fetchApi<SubmitResult>("/intake/submit", {
        method: "POST",
        body: JSON.stringify({
          client_id: clientId,
          answers,
          submitted_by: submittedBy || null,
          dryRun,
        }),
      });
      setResult(r);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Submit failed";
      setResult({ ok: false, message });
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-3 p-6 text-zinc-300">
        <Loader2 className="size-5 animate-spin" /> Loading questionnaire…
      </div>
    );
  }
  if (loadError || !schema) {
    return (
      <div className="rounded-lg border border-red-700/50 bg-red-950/30 p-6 text-red-200">
        Could not load questionnaire schema. {loadError}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex items-center gap-3">
          <FileText className="size-6 text-cyan-400" />
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-50">
            {schema.title}
          </h2>
        </div>
        <p className="max-w-3xl text-sm text-zinc-400">{schema.description}</p>
        <p className="text-xs uppercase tracking-wider text-zinc-500">
          Schema v{schema.version} · {flatQuestions.length} questions
        </p>
      </header>

      <section className="grid gap-4 rounded-xl border border-zinc-800 bg-zinc-950/40 p-5 md:grid-cols-2">
        <label className="space-y-2 text-sm">
          <span className="text-zinc-300">Client</span>
          <select
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-100 focus:border-cyan-500 focus:outline-none"
          >
            <option value="">— select client —</option>
            {clients.map((c) => (
              <option key={c.client_id} value={c.client_id}>
                {c.business_name || c.client_id}
                {c.stage ? ` · ${c.stage}` : ""}
              </option>
            ))}
          </select>
          <p className="text-xs text-zinc-500">
            Client folder must exist with client-profile.json. Create via the
            onboarding workflow first.
          </p>
        </label>
        <label className="space-y-2 text-sm">
          <span className="text-zinc-300">Submitted by (optional)</span>
          <input
            value={submittedBy}
            onChange={(e) => setSubmittedBy(e.target.value)}
            placeholder="e.g. Jen Cortez-Walters or builder name"
            className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-100 focus:border-cyan-500 focus:outline-none"
          />
        </label>
      </section>

      {schema.sections.map((section) => (
        <motion.section
          key={section.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-5 rounded-xl border border-zinc-800 bg-zinc-950/40 p-6"
        >
          <h3 className="text-lg font-semibold uppercase tracking-wider text-cyan-300">
            {section.title}
          </h3>
          <div className="space-y-5">
            {section.questions.map((q) => (
              <QuestionField
                key={q.id}
                question={q}
                value={answers[q.id]}
                onChange={(v) => setAnswer(q.id, v)}
                onToggleMulti={(opt) => toggleMulti(q.id, opt)}
                missing={requiredMissing.includes(q.id)}
              />
            ))}
          </div>
        </motion.section>
      ))}

      <footer className="sticky bottom-0 -mx-4 flex flex-col gap-3 border-t border-zinc-800 bg-zinc-950/95 p-4 backdrop-blur md:-mx-6 md:flex-row md:items-center md:justify-between">
        <div className="text-sm text-zinc-400">
          {requiredMissing.length === 0 ? (
            <span className="inline-flex items-center gap-2 text-emerald-400">
              <CheckCircle2 className="size-4" /> All required answered
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 text-amber-400">
              <AlertTriangle className="size-4" /> {requiredMissing.length}{" "}
              required field{requiredMissing.length === 1 ? "" : "s"} missing
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={submitting || !clientId}
            onClick={() => submit(true)}
            className="rounded-md border border-zinc-700 px-4 py-2 text-sm text-zinc-200 hover:bg-zinc-800 disabled:opacity-40"
          >
            Validate (dry run)
          </button>
          <button
            type="button"
            disabled={submitting || !clientId || requiredMissing.length > 0}
            onClick={() => submit(false)}
            className="rounded-md bg-cyan-500 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-cyan-400 disabled:opacity-40"
          >
            {submitting ? "Saving…" : "Save questionnaire"}
          </button>
        </div>
      </footer>

      {result && (
        <div
          className={`rounded-lg border p-4 text-sm ${
            result.ok
              ? "border-emerald-700/50 bg-emerald-950/30 text-emerald-100"
              : "border-red-700/50 bg-red-950/30 text-red-100"
          }`}
        >
          <div className="font-medium">
            {result.ok ? "Saved" : "Rejected"}
            {result.signal ? ` · ${result.signal}` : ""}
          </div>
          {result.reason && <div className="mt-1">{result.reason}</div>}
          {result.required_action && (
            <div className="mt-1 text-xs uppercase tracking-wider opacity-80">
              Next: {result.required_action}
            </div>
          )}
          {result.from_stage && result.to_stage && (
            <div className="mt-1 text-xs">
              Stage: {result.from_stage} → {result.to_stage}
            </div>
          )}
          {result.artifact_path && (
            <div className="mt-1 text-xs opacity-80">
              Saved to: {result.artifact_path}
            </div>
          )}
          {result.errors && result.errors.length > 0 && (
            <ul className="mt-2 list-inside list-disc space-y-1 text-xs">
              {result.errors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          )}
          {result.message && !result.reason && (
            <div className="mt-1">{result.message}</div>
          )}
        </div>
      )}
    </div>
  );
}

interface FieldProps {
  question: Question;
  value: Answer | undefined;
  onChange: (v: Answer) => void;
  onToggleMulti: (option: string) => void;
  missing: boolean;
}

function QuestionField({ question, value, onChange, onToggleMulti, missing }: FieldProps) {
  const baseInput =
    "w-full rounded-md border bg-zinc-900 px-3 py-2 text-zinc-100 focus:outline-none";
  const borderClass = missing
    ? "border-amber-600 focus:border-amber-400"
    : "border-zinc-700 focus:border-cyan-500";

  return (
    <div className="space-y-1.5">
      <label className="text-sm text-zinc-200">
        {question.label}
        {question.required && <span className="ml-1 text-amber-400">*</span>}
      </label>
      {question.help && (
        <p className="text-xs text-zinc-500">{question.help}</p>
      )}

      {question.type === "short_text" && (
        <input
          value={(value as string) || ""}
          onChange={(e) => onChange(e.target.value)}
          className={`${baseInput} ${borderClass}`}
        />
      )}

      {question.type === "long_text" && (
        <textarea
          value={(value as string) || ""}
          onChange={(e) => onChange(e.target.value)}
          rows={4}
          className={`${baseInput} ${borderClass} min-h-[100px]`}
        />
      )}

      {question.type === "email" && (
        <input
          type="email"
          value={(value as string) || ""}
          onChange={(e) => onChange(e.target.value)}
          className={`${baseInput} ${borderClass}`}
        />
      )}

      {question.type === "phone" && (
        <input
          type="tel"
          value={(value as string) || ""}
          onChange={(e) => onChange(e.target.value)}
          className={`${baseInput} ${borderClass}`}
        />
      )}

      {question.type === "single_select" && (
        <select
          value={(value as string) || ""}
          onChange={(e) => onChange(e.target.value)}
          className={`${baseInput} ${borderClass}`}
        >
          <option value="">— select —</option>
          {(question.options || []).map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      )}

      {question.type === "multi_select" && (
        <div className="flex flex-wrap gap-2">
          {(question.options || []).map((o) => {
            const selected = ((value as string[]) || []).includes(o);
            return (
              <button
                key={o}
                type="button"
                onClick={() => onToggleMulti(o)}
                className={`rounded-full border px-3 py-1.5 text-xs transition ${
                  selected
                    ? "border-cyan-400 bg-cyan-500/20 text-cyan-100"
                    : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
                }`}
              >
                {o}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
```

---

## Activation checklist (when the client-portal-app is ready)

- [ ] Create `portals/client-portal-app/` as a Vite + React app (mirror `hub/app/` setup)
- [ ] Paste the TSX above into `src/components/ClientIntake.tsx`
- [ ] Remove the client-selector dropdown and "submitted by" input
- [ ] Replace `@/lib/api` import with the client-portal-app's API helper
- [ ] Add endpoint handlers in `portals/client-portal-api/index.js`:
  - `GET /client/questionnaire/schema` — returns `workspaces/onboarding/schema/questionnaire-schema.json`
  - `POST /client/questionnaire/submit` — reads `client_id` from JWT, calls `submit-client-questionnaire` MCP
- [ ] Add a route in the client-portal-app that renders `<ClientIntake />`
- [ ] Test submitting as a real authenticated client
- [ ] Remove `/intake/*` endpoints from hub-api (or leave as internal-only tools)
- [ ] Update `INDEX.md` to move this from "parked" to "live in client-portal-app"
- [ ] Update `directive.md` Learnings with the activation date
