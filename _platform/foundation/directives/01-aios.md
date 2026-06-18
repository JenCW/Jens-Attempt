# Directive: AIOS — Agentic Intelligence Operating System

**Status:** active
**Owner:** Jennifer Cortez-Walters
**Created:** 2026-05-04
**Scope:** How branded+Flow turns any task into a compounding outcome by moving it through Context → Data → Intel → Automate → Build.

---

## Outcome

Every meaningful task moves at least one item on the priority list: revenue, qualified lead flow, brand clarity, client trust, faster follow-up, better client nurture, delivery quality, delivery speed, repeatability, Jennifer's capacity, or sellable product value.

And it leaves the system one step smarter — either a lesson written to BF-Signal, a directive tightened, or a pattern that makes the next run faster.

That is the end state. Not "the architecture runs." Not "the code shipped." The task moved a needle and the system got better.

---

## Inputs

Before acting, the agent needs:

- The active directive for the area (lives in `_platform/foundation/directives/`)
- The relevant skill, if one exists (lives in `.claude/skills/`)
- BF-Signal bootstrap context — `https://bf-context-stream.onrender.com/bootstrap`
- BF-Signal memory nodes — `https://bf-context-stream.onrender.com/api/memory/nodes`
- Environment variables from the Render env group `BrandedFlow_Environment_Group` (never ask Jen to add vars manually)
- Approval classification: is this action safe, reversible, or irreversible? See `_platform/foundation/operating-contract.md` §10.

If the area has no directive yet: continue only if the task is safe or reversible. Name the missing directive. Propose a stub after delivery.

---

## Outputs

Outputs depend on which phase of the flow ran:

- **Context** — a clear statement of what outcome matters and what rules apply
- **Data** — source material pulled from the right place (Airtable, BF-Signal, repo files, API response)
- **Intel** — a decision, recommendation, or strategy grounded in that data
- **Automate** — a workflow, MCP call, or n8n route that handles this pattern repeatably going forward
- **Build** — a final asset that ships: a page, a sequence, a workflow, a client-facing document

Not every task reaches Build. A task that stops at Intel and saves a good decision to BF-Signal is a complete task. Do not skip to Build because building feels productive.

---

## Boundary conditions

**Safe — act and continue:**
- Reading files, searching the repo, analyzing context
- Drafting proposals, generating content for review, writing plans
- Running non-mutating analysis or reporting

**Reversible — act, then report:**
- Creating draft files in the local repo
- Writing to BF-Signal memory (durable but not client-facing)
- Generating test output or formatting changes

**Irreversible — stop and get Jennifer's explicit yes first:**
- Sending any real email or SMS to a client or prospect
- Publishing a website or deploying any production service
- Writing to a client's Airtable base for the first time
- Committing, pushing, or triggering any deploy
- Charging a card via Stripe
- Deleting or renaming any file
- Changing any directive

The two zones matter here. `business-os/` is forgiving — mistakes are usually recoverable. `client-delivery/` holds a higher bar — anything that ships to a real builder client waits for Jen's yes.

---

## Verification

The task is done when all three questions are true:

1. **Did the outcome move?** Name which item on the priority list this touched.
2. **Did the boundary hold?** Nothing irreversible happened without Jen's explicit yes.
3. **Did the system improve?** A lesson, pattern, or directive update was captured — or the task was simple enough that none was needed.

Do not claim done without showing which of these passed. Name what moved.

---

## Related skills

None yet — capture lightweight skill candidates as patterns emerge.

---

## Learnings

_(Append edge cases and resolutions here as they occur.)_
