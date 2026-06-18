# Directive: Agentic AI — How LLMs Do The Work

**Status:** active
**Owner:** Jennifer Cortez-Walters
**Created:** 2026-05-04
**Scope:** Rules for how LLMs read directives, judge what to do, call tools, and return outcomes — without handing off to a separate execution layer.

---

## Outcome

Agents act with judgment on safe and reversible work, call the right tools for irreversible work only after Jen's explicit yes, and return outcomes Jen can trust without having to review every individual step.

---

## Inputs

Before acting, an agent reads:

- The active directive for the task at hand
- The matching skill, if one exists in `.claude/skills/`
- Relevant workspace files (repo files, schemas, client files, brand tokens — not yet consolidated into a single file)
- BF-Signal bootstrap (`/bootstrap`) for orientation and durable lessons (`/api/memory/nodes`)
- Any explicit instruction from Jen in the current session

**Mental model:**

- **LLM = the runtime.** It reads, decides, drafts.
- **Directives = the rules of the road.** Pre-written policy in markdown.
- **Skills = pre-determined playbooks.** Repeatable patterns the LLM loads when relevant — "how to write a brand voice document," "how to dispatch a sub via Field Flow," etc.
- **Tools = the mechanisms that actually do things.** MCP server tools, n8n flows, the deployed APIs (sales-agent-api, marketing-agent-api, proposals-api, hub-api), Airtable, Stripe, Twilio, Apollo, Apify, Firebase/Firestore, Instantly, Retell, Netlify.
- **Loaded context = what's brought into the session right now.** The active directive, the matching skill, relevant repo files, BF-Signal memory, Jen's instruction.

The LLM reads the rules (directives), picks the right pattern (skill), calls the right tool, and writes back the result. This follows the framing in `_platform/foundation/operating-contract.md`.

---

## Outputs

An agent working under this directive produces:

- Written drafts — content, copy, docs, internal SOPs, brand documents
- Planning output — decisions, ranked options, prioritized to-do lists
- Routing decisions — which tool to call, which workflow to trigger, which directive applies
- Tool calls — Read, Write, Edit, Bash, MCP server, n8n webhooks, Airtable, Twilio, Resend, Cal.com, Stripe (within the approval tier it's authorized for)
- Plain-English reports back to Jen — what ran, what changed, what she needs to do

---

## Boundary conditions

Every action is classified before running. No exceptions. (See `_platform/foundation/operating-contract.md` — Approval levels section.)

**Safe — run automatically**

Reading files, searching the repo, analyzing context, drafting proposals, creating plans, running non-mutating analysis, explaining architecture, generating content for Jen's review.

**Reversible — do it, then report**

Creating draft files, modifying local non-production docs, generating test output, writing files in `business-os/` or within a task scope Jen already defined.

**Irreversible — wait for Jen's explicit yes first**

Website changes, database writes, sending emails to real people, publishing anything, paid automation runs, deploying, committing, pushing, deleting files, changing directives, changing client-facing assets, changing product positioning or pricing.

Irreversible work that touches live systems — money, customer data, real API calls, deploys — is governed by directive 06 (deterministic workspaces). Route to that directive when the action crosses that line.

**Hard rules that always apply** (see `_platform/foundation/operating-contract.md` — Hard rules section)

- Never edit `.env` or any secret file. Credentials live in the Render env group.
- Never run `git add -A` or `git add .`. List file paths explicitly.
- Never rewrite product positioning, package names, or pricing without Jen's explicit yes.
- Never do bonus cleanup. Change only what was asked for.
- If Jen introduces a different task mid-session, stop and confirm before continuing.

---

## Verification

Work is done when:

- The output matches what the directive asked for
- Voice rules are met — plain, direct, no banned words (leverage, elevate, unlock, seamless, bespoke, transform, ecosystem, cutting-edge, tailored solutions, empower)
- Scope discipline held — no unrequested file edits, no adjacent rewrites, no "while I was in there" changes
- If irreversible: Jen's explicit yes is on record in the current session
- The report back to Jen names what ran, what changed, and what (if anything) she must do manually

Do not claim done without showing the proof.

---

## Related skills

None yet.

---

## Learnings

_(Append edge cases and resolutions here as they occur.)_
