# Directive: Deterministic Workspaces — Where Predictability Matters

**Status:** active
**Owner:** Jennifer Cortez-Walters
**Created:** 2026-05-04
**Scope:** Every surface that touches money, customer data, deploys, or live third-party APIs runs on deterministic code — scripts, MCP routes, or n8n workflows — and the agent calls those tools instead of inventing its own path.

---

## Outcome

Every charge, database write, email send, SMS, deployment, calendar booking, and schema migration runs through deterministic code with logs, error handling, and idempotency. The agent never freelances on these surfaces. Every outcome is repeatable, traceable, and auditable. Failures raise loudly. Nothing silently succeeds half-way.

## Inputs

- Env vars from the Render env group `BrandedFlow_Environment_Group` — never hardcoded, never requested from Jennifer manually.
- Validated payloads — data checked against the relevant schema before any write or send.
- Idempotency keys — passed on any Stripe charge, Airtable create, or message send that could be retried.
- Airtable base IDs and table schemas from the canonical Airtable master base (`appYXzdeB0MUlwqFN`).
- Explicit Jennifer approval for any action classified irreversible.

## Outputs

What deterministic code actually writes or triggers:

- **Stripe** — charges, invoices, subscription records
- **Airtable** — row creates, field updates, schema migrations in client or master bases
- **Render deploys** — MCP server, BF-Signal, n8n, client portal API
- **Netlify publishes** — company website, hub, client portal, client websites
- **Twilio SMS** — outbound messages to subs, superintendents, homeowners
- **Resend / SendGrid / Outlook** — transactional emails, client update emails, signed-off sequences
- **Cal.com** — booking creation and cancellation
- **Schema migrations** — Neon PostgreSQL table changes

Every one of these writes a log entry. None of them run without the relevant env var present. Failures return errors — they do not fail silently.

## Boundary conditions

**Must be deterministic — agent calls the tool, never improvises:**

- Any action that costs money (Stripe charges, paid SMS, paid email sends)
- Any write to a real customer's data (Airtable rows, Neon rows, portal state)
- Any deployment to a live site or service (Render, Netlify)
- Any message sent to a real person outside the business — homeowners, subs, partners, referrals, prospects, branded+Flow's own sales leads
- Any calendar booking created on behalf of a real person
- Any schema migration on a production database
- Any content publish that has Jennifer's sign-off and is going live

**Free to be agentic — the agent can draft, decide, and produce directly:**

- Drafts of any kind (copy, email sequences, brand docs, landing pages, proposals)
- Internal analysis, planning, and strategy work
- Brand work, positioning documents, research
- Generating test data or sample output for review
- Any work inside `business-os/` that is reversible and not going live

The dividing line is simple: if the action is irreversible, involves real money, touches a real person's data, or sends something through a third-party API in production — use the deterministic path. If it's a draft or internal document, the agent produces it directly.

All deterministic execution lives in `_platform/mcp-server/`, `_platform/mcps/`, `_platform/n8n/`, and `_platform/scripts/`. The agent calls these tools. It does not write its own version of a Stripe charge or Airtable write inline.

Canonical tool endpoints:
- MCP server: `https://brandedflow.onrender.com/run`
- n8n: `https://n8n-automation-r6iy.onrender.com`

## Verification

- Every deterministic call produces a log entry with the surface name, timestamp, input payload hash, and success or error state.
- Idempotency keys are used on any call that could retry (Stripe, Airtable creates, message sends).
- Errors raise and surface to the agent — no silent catch-and-continue.
- Each deterministic surface has at least one test that validates the call shape and error path before it touches production.
- No agent-written direct API calls appear in production paths. If a surface is missing a deterministic route, that gap is flagged before proceeding — not worked around.
- Jennifer's explicit approval is confirmed before any irreversible action runs, regardless of how the call is routed.

## Related skills

None yet.

## Learnings

_(Append edge cases and resolutions here as they occur.)_
