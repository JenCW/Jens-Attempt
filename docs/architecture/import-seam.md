# Platform / Workflow Import Seam

Status: definition only — the rule the repo is built toward.
Basis: ADR-001 § Repo Strategy, § Security Boundaries, § Agent Boundaries.

This is the one-way dependency rule between platform code and workflow code, and
the credential rule that rides on top of it. It is a structural concern, not a
prompt instruction — the same standing ADR-001 takes on isolation, secrets, and
write-backs.

---

## The rule

1. **Workflow modules import platform packages.**
   The internal departments (Sales, Marketing, Communications, Finance/Admin,
   Onboarding, Founder Command Center) and the client pillars (AI Receptionist,
   Communications, Sales Follow-Up & Lead Nurture, Digital Presence & Legitimacy,
   client Hub) are modules. They depend on the platform — broker, memory runtime,
   the MCP/runtime dispatch surface, shared adapters.

2. **Platform NEVER imports workflow.**
   `_platform/*` must not import any workflow/department/pillar module. The
   dependency arrow points one direction only: workflow → platform. A platform
   package that reaches up into a workflow module is a build-time failure, not a
   style note. This is what keeps "the repeatable parts we sell" a real seam
   instead of a tangle — the platform is packageable precisely because nothing in
   it knows about any specific department, pillar, or client.

3. **Agent / workflow code holds NO raw vendor credential.**
   No API key, token, PAT, or secret may appear in agent or workflow code, env it
   reads, or config it ships. Workflow code that needs a vendor call asks the
   **broker** for a scoped, short-lived, logged, one-shot grant at run time
   (`POST /creds/issue`, fronted by MCP). The executor never reads the broker
   master key. (ADR-001 § Security Boundaries: "no raw credential in
   agent/workflow code — build-enforced".)

4. **Thin per-vendor adapters are the only place an SDK is imported.**
   A per-vendor adapter package (e.g. an Airtable, Resend, or Retell adapter) MAY
   import that vendor's SDK. It still does **not** hold the credential — it
   receives the scoped creds the broker issued for that run and uses them for the
   life of that call. SDK imports are confined here so the rest of the platform
   and all workflow code stay credential-free and vendor-agnostic.

---

## Why it exists

- **Resale by construction.** ADR-001's selected architecture is the
  extraction-first platform/workflow split. The seam is what makes "package the
  repeatable parts" a build rule at near-zero cost: if platform never depends on
  workflow, the platform lifts out cleanly as the client-ready product.
- **Credential custody.** Today custody is split — the MCP dispatcher hands the
  full vendor key set to every automation, and the agent services and n8n read
  raw keys from env. The seam plus the broker collapse that into one trust
  boundary: vendor secrets live in the broker, everything else gets narrow grants.
  One compromised workflow module cannot exfiltrate a key set it never held.
- **Tenant isolation.** The broker scopes every grant by tenant and by a
  tenant-zero-vs-client tag. Workflow code asking the broker per run is what lets
  that scoping be enforced in one place instead of trusted to each module.

## Scope note

Per ADR-001 § Repo Strategy: **do not pre-carve packages.** Build the seam plus
only what the first milestone consumes; the rest of the package structure emerges
as it is consumed. This document defines the rule; it does not authorize a
speculative package layout.

---

## Enforcement — where the check lives

The seam is **enforced in CI, not by convention.** ADR-001 § Repo Strategy lists
the CI gates the repo runs, including:

- `no-raw-credential-in-agent-code` — fails the build if agent/workflow code
  carries a raw vendor credential (rule 3 above).
- the platform-does-not-import-workflow direction check (rule 2 above).

Those gates live under **`.github/gates/`** (ADR-001 § Repo Strategy "CI gates";
§ Deployment Model "GitHub: the repo + CI gates").

**Do not add a competing seam-check script elsewhere.** If the gate needs to grow
to cover a case described here, extend the gate in `.github/gates/` — this
document is the spec the gate enforces, not a second enforcement point. When the
gate directory is stood up (Phase-aligned with the broker cutover already live),
this file is its reference.
