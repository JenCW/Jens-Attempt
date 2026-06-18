# ADR-001: branded+Flow Platform Architecture

**Title:** branded+Flow Agentic Operating System — Platform Architecture
**Status:** Accepted — founder sign-off 2026-06-10
**Date:** 2026-06-08 (verification basis) · recorded & accepted 2026-06-10
**Basis:** Verified against the live `brandedflow-v2` repo working tree, the Render API, and Neon on 2026-06-08. Current-state claims are from code/deployment, not inference; remaining unknowns are marked.

---

## Decision

**Evolve the existing branded+Flow service mesh** — not rebuild it — toward one isolated, brokered, multi-tenant operating platform, and deliver the client Front Office (five pillars) on it:

- **Consolidate** the live services (MCP dispatcher, BF-Signal, Hub engine, sales/marketing/proposals APIs, n8n) toward **one runtime + parameters**, modules not new services; keep every load-bearing capability, refactor for isolation and credential custody.
- **Make isolation structural:** forced row-level security on Neon with a non-owner app role — the system has **zero** of this today.
- **One credential broker** with per-tenant/per-automation custody — today custody is split (MCP X-API-Key + raw PATs in services and n8n).
- **One memory runtime** (BF-Signal, already canonical) — repaired and tenant-scoped.
- **FieldFlow is a pattern reference only**, not the client product (it is the retired SiteSignal builder field-comms app).
- **Secure the live system first**, then build the platform and land the first paying-client tenant **in parallel** — no finished platform before revenue.

This ADR covers the platform foundation through the first client-tenant.

## Context

This is brownfield, and the system is a **live, multi-service mesh** — verified by reading the code and probing the running services on 2026-06-08.

**Deployed footprint (verified):** 10 live Render services (below), Netlify-hosted frontends, self-hosted n8n, Neon Postgres, plus Airtable and Firestore (both Verified Active). *Supabase, Base44, and Bunny.net are **Historical Only** — they appear only in retired components (the superseded client portal and the retired FieldFlow), not in the current platform.* `business-os/` is branded+Flow's **own internal** agents; `hub/` is the **internal operator** surface; `client-delivery/` is per-client template/factory source; `clients/` holds live client sites.

**Data + isolation (verified):** One Neon DB (`brandedflow-dev`, PG17, `neondb`), schemas `public`/`fieldflow`/`bfcs`. **Row-level security forced on 0 of 150 tables; all three login roles carry `BYPASSRLS`; no non-owner app role; public DB connections open.** Isolation rests on nothing structural. **Three different tenant patterns exist:** `fieldflow.builder_id` (UUID FK → `builders`), `public.workspace_id` (UUID FK → `workspaces`, single hardcoded value), and `bfcs` (none). Data is fragmented across Neon, Firestore, Airtable, and committed local JSON (the last on Render's ephemeral disk).

**Credentials + auth (verified):** Custody is **split** — the MCP dispatcher brokers some vendor calls (X-API-Key) but hands the **full vendor key set to every automation**; the sales/marketing APIs and several n8n flows read **raw vendor keys** from env (incl. a broad Airtable PAT and a Stripe secret in n8n). There is **no unified auth**: MCP X-API-Key, BF-Signal `x-bf-api-key` roles, proposals `X-Admin-Key`, Hub `HUB_WRITE_KEYS` — and several **mutating endpoints are unauthenticated on public URLs** (notably Hub `POST /agents/run`, which spawns server-side child processes).

**Clients (verified):** Two client *sites* are live on Netlify — **AQ Remodeling** and **Enzo Mortgages** (a mortgage broker). Both are **proof-of-concept client implementations** (founder-confirmed): live sites, **not paying clients**, and **must not be used as evidence of commercial validation**. No paying-client revenue is recorded. They are delivered **bespoke per client** (a site + Airtable base each), not through any multi-tenant app. `glazed.living` is **Unverified** — it has **zero references anywhere in the repo**, so its status as a branded+Flow client cannot be confirmed. The best-isolated multi-tenant code in the repo (FieldFlow) is **retired** and is a **different product** — used here as a pattern reference only.

**Business direction (locked):** branded+Flow builds agentic operating systems for small and mid-sized businesses; the first client doorway — not the full identity — is owner-operated residential remodelers (current market California, hence the CIPA gate). Build on itself first, package the repeatable parts, sell a client-ready version. The client offer is five pillars delivered together. Founder is solo; the system must scale to hundreds of clients. Six founder corrections (2026-06-08) are applied.

## Verified Service Inventory

**Live Render services (10, all `not_suspended`):**

| Service | Code | Purpose | Store / Auth | Status |
|---|---|---|---|---|
| **brandedflow-MCP** | `_platform/mcp-server/` (Docker) | Execution dispatcher; public `POST /lead`; Retell webhook; memory proxy to BF-Signal | Neon (`action_ledger`); **X-API-Key**; full key set to every automation | Live |
| **bf-Signal** | `_platform/bf-signal/` | Canonical memory + `/bootstrap` orientation; owns `bfcs` + `public.memory_*` | Neon; `x-bf-api-key` roles, **`/bootstrap` + `/sessions` unauth**; single-tenant; **RAG disabled** (key unset) | Live |
| **brandedflow-hub-engine** | `hub/hub-api/` | Jen's internal operator dashboard; aggregates everything; spawns agent runs | **No DB** (ephemeral JSON); **mutating endpoints unauth** incl. `POST /agents/run` | Live |
| **sales-agent-api** | `business-os/sales/sales-agent-api/` | branded+Flow's **internal** sales agent (outreach, lifecycle) | Committed JSON + Firestore + Airtable; **no caller auth**; raw env keys | Live |
| **marketing-agent-api** | `business-os/marketing/marketing-agent-api/` | branded+Flow's **internal** marketing content engine (intake paused) | Local JSON only; **no inbound auth**; duplicated by an n8n radar | Live |
| **proposals-api** | `business-os/sales/proposals-app/api/` | Proposals/contracts: CRUD, e-sign, Stripe deposit | Neon `fieldflow` schema; admin `X-Admin-Key`, public slug-only; 6 docs, 0 paid | Live |
| **n8n-automation** | n8n image | Self-hosted automation; **22 raw vendor creds** | control plane in the shared `neondb` (`public` schema); some flows hold raw PATs | Live |
| **business-os-sales-cron** | `business-os/sales/run.js` | Daily sales run | — | Live (last run stale) |
| **business-os-marketing-daily** | `business-os/marketing/run-daily.js` | Daily marketing run | — | Live |
| **bf-keepalive-pings** | inline | Free-tier keep-warm (pings 4 services) | — | Live |

**Verified Retired (not live):** **FieldFlow API** (`sitesignal-api-2081`) — retired per repo docs; code is a pattern reference only. **client-portal-api / app** — **superseded by the Hub** (founder-confirmed); absent from Render. The standalone **proposals-app frontend** (`proposals-app.netlify.app` / `proposals-app-api.onrender.com`) — both dead (404); the live backend is `proposals-api` and the Hub serves the proposals UI. *(Two stale wires remain in the Hub code pointing at the dead `proposals-app-api` URL — cleanup, not architecture.)*

## Inventory Classification

Every external dependency, vendor, platform, service, client, and datastore, classified from live code / Render / Neon evidence. **Legend:** *Verified Active* = used by a currently-deployed service's code or Render env · *Verified Retired* = existed, now dead/absent · *Historical Only* = appears only in retired/template code · *Unverified* = referenced or credentialed but no live code path located · *Assumed* = asserted, no evidence located. (A stored credential alone is not proof of active use → Unverified.)

**Infrastructure**
- Render, Netlify, Neon Postgres, GitHub, n8n — **Verified Active.**
- Namecheap — **Assumed** (registrar; docs only, no integration).

**Services (Render)** — **Verified Active:** brandedflow-MCP, bf-Signal, brandedflow-hub-engine, sales-agent-api, marketing-agent-api, proposals-api, n8n-automation, business-os-sales-cron, business-os-marketing-daily, bf-keepalive-pings.

**Deployments** — **Verified Retired:** FieldFlow API/app; client-portal-api/app (superseded by the Hub); the standalone proposals-app frontend (+ dead `proposals-app-api.onrender.com`).

**Clients**
- AQ Remodeling (site), Enzo Mortgages (site) — **Verified Active** *sites*; **proof-of-concept implementations, not paying clients** (no revenue recorded; not evidence of commercial validation).
- glazed.living — **Unverified** (zero repo references; cannot confirm it is a branded+Flow client).

**Datastores**
- Neon Postgres — **Verified Active** (primary DB).
- Airtable (master base `appYXzdeB0MUlwqFN`) — **Verified Active** (system-of-record across sales/marketing/proposals/MCP/n8n).
- Firestore (`firebase-admin`) — **Verified Active** (sales-agent-api).
- Committed local JSON / local files — **Verified Active** (sales/marketing primary store; **ephemeral on Render — structural risk**).
- Supabase, Base44, Bunny.net — **Historical Only** (Supabase = a Base44-era CDN logo URL in the retired portal; Base44 = a stale n8n node label; Bunny.net = a planned-but-never-deployed CDN for the retired FieldFlow). **Not part of the current platform.**

**Vendors / APIs**
- **Verified Active** (live code path): Anthropic/Claude (primary LLM), Stripe (proposals payments), Resend (proposals email), Instantly (sales cold email), Apify (prospecting), Retell (MCP inbound voice webhook; outbound presence-checked only), Microsoft 365/Outlook (MCP triage via Hub).
- **Unverified** (credentialed/referenced, no live code path): Twilio (no live SMS send — presence-check only; SMS routed via Retell/n8n), Gmail (OAuth wired, not driven), Voyage AI/RAG (deployed in bf-Signal but disabled — key unset), SerpApi (`SERPAPI_KEY` vs `SERP_API_KEY` mismatch), Google Places (via Apify; no direct call), SendGrid (superseded by Resend), Cal.com (booking lives in Retell/n8n), ElevenLabs (voice inside Retell), OpenAI (no live backend path), HeyGen (bare credential), FRED (bare credential).
- **Historical Only:** Netlify Identity (retired client-portal), Sentry (retired FieldFlow).

*Note:* several **Unverified** items are valid **target** vendors (e.g. Twilio for A2P SMS, Cal.com for booking) — credentialed but not yet wired into live code. They remain valid for the target architecture; they are simply **not current-state dependencies**. Statements elsewhere in this ADR are grounded in these classifications: current-state claims cite only Verified Active items; Historical/Unverified items appear only as history or as target intentions, never as current platform components.

---

## Goals

- Strict, structural client isolation (no data, memory, or context leak) — tenant-zero isolated from clients, client from client.
- Separation of knowing from doing: broad context, narrow brokered authority, human oversight, earned autonomy.
- Minimize solo-founder operational load; small-team maintainable.
- Evolve the existing mesh into the target with minimal rework; no flag-day; keep the business running.
- Secure the live system first; land a paying client-tenant early; build against real usage.
- Package the repeatable parts for resale by construction.

## Non-Goals

- Not a from-scratch rebuild; not a microservice fan-out; not a per-department, per-pillar, or per-client service or deploy.
- The client **Digital Presence & Legitimacy** pillar is bounded to: one weekly content piece, one weekly post, an aligned content calendar, distribution/planning across the primary platforms, Google Business Profile participation, one monthly market/competitive review, one monthly brand-strategy recommendation. Explicitly **not** a marketing agency, SEO, paid ads, content-at-scale, full social management, authority campaigns, or website redesign.
- No online self-modification of production behavior; no autonomous high-risk actions before evidence.
- Not adopting new infrastructure beyond a managed key store; HIPAA/GDPR/SOC2 out of scope today.
- Not building the standalone high-volume Communications service now (the Communications workspace is in scope; the separate service is deferred).
- **FieldFlow is not revived as the client product.** It is the retired SiteSignal builder-field-comms app (a different product domain, dead in deployment, test/seed data only). Used **only as a pattern reference** for isolation, authentication, and tenancy — never as the basis for the future client platform.

## Options Considered

1. **Minimal single-app, flags-for-productization.** Fewest moving parts; rejected as base — no clean "what we sell" seam; strains past ~25 clients.
2. **Control-plane/data-plane, database-per-tenant, isolation-first.** Highest security ceiling; rejected as overbuild for a solo, pre-revenue founder.
3. **Extraction-first platform/workflow split (selected base).** "Package the repeatable parts" becomes a build rule at near-zero cost; same isolation model as #1; cleanest path to resale.

Selected: #3 as base, with #1's row-level-security rigor and #2's broker/credential discipline grafted in, expensive isolation deferred to named triggers — applied as an **evolution of the existing mesh**, validated by a five-reviewer adversarial pass and re-grounded against the verified code.

## Selected Architecture

- **One runtime, three stages** Plan → Do → Check; the irreversible/external tier's Check runs on a trust boundary separate from the executor, co-trusted with the broker. Departments, client pillars, and clients are **modules + parameters**, never separate services.
- **One module registry, two tenant-gated collections:** internal branded+Flow departments (on tenant-zero) and client front-office pillars (per client-tenant) — a config/domain distinction, never runtime topology.
- **Credential broker on its own trust boundary**, fronted by MCP (zero stored keys), holding all vendor keys, issuing scoped, short-lived, logged, one-shot grants; egress allowlist at the network layer; master key in a managed key store.
- **Single Neon Postgres with forced row-level security as the permanent model**, made structural (three roles, transaction wrapper, boot self-test, live cross-tenant test). Dedicated Neon project/branch = named escalation.
- **BF-Signal** as the one scope-keyed, type-tagged memory runtime (repaired). **Hub** as the single human surface. **n8n** as a broker-calling prototyping lane.

## Rejected Alternatives

- Database-per-tenant as the default (pooler-hostile on Neon, O(tenants) ops, illusory per-tenant point-in-time restore).
- Schema-per-tenant as a hardening step (a data-model switch at the worst time; row-level-security-shared is permanent).
- Keeping Sales/Marketing/Comms as separate services (consolidate into the one runtime as modules).
- A second credential-holding MCP server (reorganize into the broker's front door).
- Treating Communications as a future capability; client Digital Presence as an open-ended marketing function.
- Reviving FieldFlow as the client product.

## System Dispositions

From verified implementation. Disposition is the bridge from current state to the target.

| System | Disposition | Verified rationale |
|---|---|---|
| **bf-Signal** | **Keep** (repair) | The de-facto single memory runtime, live and load-bearing; competing memory code is dead. Repair: bind tenant scope (today accepts caller-supplied `workspace_id`), authenticate `/bootstrap` + `/sessions`, restore RAG (embedding key unset). |
| **brandedflow-MCP** | **Refactor** | Load-bearing — the only live lead/Retell/execution surface — but hands the full vendor key set to every dynamically-loaded automation; no per-automation/per-tenant scoping. Keep the dispatcher; move custody behind the broker. |
| **brandedflow-hub-engine** | **Refactor** | Live operator surface — but every mutating endpoint except the task inbox is **unauthenticated on a public URL**, incl. `POST /agents/run` (spawns child processes), and it has no persistence. Security + persistence fix; keep the role. |
| **sales-agent-api** | **Refactor** | Live internal engine — no caller auth, raw env keys, state split across committed JSON/Firestore/Airtable. Put behind the broker; authenticate; consolidate state. |
| **marketing-agent-api** | **Refactor / Merge** | Live but lightly load-bearing; **duplicated** by an n8n radar; no inbound auth. Dedupe the driver; also the Pillar-4 prototype. |
| **proposals-api** | **Refactor** | Live with the only signed-proposal records; no RLS; shares the `fieldflow` schema. Keep; add isolation. |
| **n8n-automation** | **Refactor** | Keep as the prototyping lane; de-key client/PII flows behind the broker; network-restrict to the broker. |
| **business-os-sales-cron / -marketing-daily** | **Refactor** | Scheduled entrypoints into the internal sales/marketing agents; become scheduled jobs on the one runtime worker. |
| **bf-keepalive-pings** | **Keep → Retire** | Free-tier keep-warm workaround; retire when services leave free tier. |
| **FieldFlow API / app** | **Retire-as-deployed; Keep as pattern reference** | Retired, dead in deployment, test data only, a different product. Its `builder_id` scoping, Netlify-Identity auth, and one-time confirm tokens are the **pattern reference** for the target's isolation — not the product. (Its intended schema namespacing did *not* isolate: proposals-api shares the `fieldflow` schema.) |
| **client-portal-api / app** | **Decision needed** | Docs say active; absent from Render; frontend is a placeholder. Resolve deployment vs. retire. |

## Repo Strategy

- The repo is **not** a JS workspace monorepo today (no root `package.json`/workspaces; per-service `package.json`, Render config in the dashboard). Target: one repo with a **platform/workflow import seam** — workflow modules import platform packages; platform never imports workflow; **agent/workflow code holds no raw vendor credential** (build-time failure); thin per-vendor adapter packages may import SDKs but obtain scoped creds from the broker.
- **Do not pre-carve packages.** Build the seam plus only what the first milestone consumes; the rest emerges as consumed.
- **Two workflow module families, tagged in a registry:** internal departments (Sales, Marketing, Communications, Finance/Admin, Onboarding, Founder Command Center) and client pillars (AI Receptionist, Communications, Sales Follow-Up & Lead Nurture, Digital Presence & Legitimacy, Hub — the *client's* command center, distinct from branded+Flow's internal Hub operator surface) — each tagged internal-vs-client and shared-parameterized-vs-distinct.
- **CI gates:** row-level-security completeness, never-autonomous assertion, no-online-self-modification, no-divergent/per-department/per-tenant runtime, raw-query ban, no-raw-credential-in-agent-code.

## App Boundaries

- **runtime-api** (Render web): ingress/webhooks, the agent runtime, the MCP endpoint.
- **worker** (Render): slow/retried/scheduled work; the queue consumer (absorbs the cron jobs).
- **hub** (Netlify frontend + the Hub engine): the single human surface — approvals, dashboards, onboarding, audit/story-trace. Business/runtime logic moves behind the runtime.
- **voice-ingress adapter** (Render, always-on): the synchronous client voice path; in-memory + one fast DB read/write per turn.
- One deploy now; the same image may later be redeployed as latency-class-partitioned processes (voice vs. batch) by config — never a divergent codebase or per-department/per-tenant runtime.

## Service Boundaries

- **Current:** ~7 separate Render web services + 3 crons, plus self-hosted n8n, with split credential custody and inconsistent auth.
- **Target:** one runtime hosting Plan → Do → Check and all modules; the **broker** on its own trust boundary before the first real client key (the MCP dispatcher evolves into the broker's front door, zero stored keys); the irreversible-tier Check co-trusted with the broker; n8n as a broker-calling prototyping lane that holds no client/PII raw keys; consolidate the agent APIs into modules and retire their separate deploys once their logic lives behind the runtime.

## Data Boundaries

- **Current:** one Neon DB; **0 forced row-level security; `BYPASSRLS` roles; public connections open**; three tenant patterns (`builder_id`, `workspace_id`, none); data also in Firestore, Airtable, and committed JSON (Supabase/Base44 are Historical Only — not current).
- **Target:** single Neon Postgres, **forced row-level security as the permanent model**, three roles (**migrator** owns tables; **app_runtime** non-owner, no-bypass; **read-replica**), a single connection-opener that refuses any query outside a tenant transaction (raw queries CI-banned), a boot self-test that halts on a bypass-capable role, a live cross-tenant negative test green **before client #1**, public DB connections closed, the n8n control plane moved off the client DB. Consolidate the scattered stores toward Neon where they hold tenant data; dedicated Neon project/branch = named escalation; per-tenant export + purge built early.

## Tenant Boundaries

- **branded+Flow is tenant-zero**; each paying client is a client-tenant. The same row-level-security predicate isolates tenant-zero's internal data from client data and client from client.
- The **broker scopes credentials by tenant and by a tenant-zero-vs-client tag** — tenant-zero's own vendor keys and each client's keys resolve in strictly separate scopes (the 22 keys currently mixed in n8n are split on this boundary).
- Module enablement is per tenant-type: internal departments on tenant-zero; client pillars per client-tenant.
- **Proven pattern reference (FieldFlow):** the target's per-tenant scoping borrows FieldFlow's *verified* patterns — a tenant key derived server-side from authenticated identity (`builder_id`), carried on every owned row and filtered into every query; identity-provider token validation (Netlify-Identity-style); one-time, rate-limited confirm tokens. **The required difference from FieldFlow:** these patterns must be backed by **database-level forced row-level security**, which FieldFlow lacked — it enforced tenancy in application code only, with no DB backstop. FieldFlow is the reference, not the product.

## Memory Boundaries

- **Current:** BF-Signal (`bf-context-stream`) is the canonical memory + `/bootstrap` runtime, owning `bfcs` + `public.memory_*` — but single-tenant by default (hardcoded workspace; accepts caller-supplied `workspace_id`), RAG disabled (embedding key unset), and `/bootstrap`/`/sessions` unauthenticated. Dead competing memory-*storage* code remains in the MCP server (separate from its live memory-proxy surface, which forwards to BF-Signal); the `agents_*` framework is empty; the active SECOND_BRAIN capture writes to Airtable.
- **Target:** BF-Signal as the one scope-keyed (tenant / entity / session-TTL / platform-shared read-only, never client data) and type-tagged (working/episodic/procedural/policy) memory runtime, with a validated write path (agents never write directly: candidate → validated → persist), summaries not transcripts, pgvector RLS-scoped and off the OLTP primary, and tenant-private → platform-shared promotion deferred until after the second paying client (DLP-scanned, versioned, revocable).

## Agent Boundaries

- **Current:** the MCP dispatcher loads ~36 automations and hands each the full vendor key set; internal sales/marketing agents run with raw env keys and no caller auth; Hub can spawn agent runs unauthenticated.
- **Target:** Plan (orchestrator — reads memory + doctrine, no tools/keys) → Do (executor — one tool at a time, broker-only, no raw keys, allowlist) → Check (validator — schema/policy/security-DLP/business-rule/grounding/approval-routing; thin for low-risk reads, full and structurally separated for irreversible/external). Earned-not-maximal autonomy + one safe-by-construction auto template; action-bound, single-use, broker-verified approval tokens; per-tenant approver role (bF-operator vs. tenant-principal); inbound taint (untrusted content as data, never instructions; extracted free-text never becomes a recipient/endpoint/amount/recording-flag).

## Security Boundaries

- **Verified exposures to close (these are live):** Hub `POST /agents/run` (child-process spawn) and `POST /automations/run` unauthenticated on a public URL; sales/marketing send routes unauthenticated; BF-Signal `/bootstrap` + `/sessions` unauthenticated; raw vendor secrets in env and n8n (broad Airtable PAT, Stripe secret in an n8n flow); Neon `BYPASSRLS` roles + open public connections.
- **Target controls:** the broker holds all keys, master key in a managed key store (runtime/executor can never read it); no raw credential in agent/workflow code (build-enforced); egress allowlist at the network layer; one unified caller-auth model; Hub auth (MFA, per-action authz, short sessions) before a second human/tenant gets access; close public DB connections; remove `BYPASSRLS` from the runtime role.

## Compliance Gates

- **MSA before activation**, enforced at the broker grant layer (lifecycle setup → msa_signed → active); no grant for a non-active tenant.
- **A2P 10DLC** keyed to the tenant's real Twilio registration; registration starts at client commit (~10–15 business days); voice-first onboarding carries the gap.
- **California CIPA two-party consent + AI disclosure** as a **synchronous pre-recording gate** on the client voice path (no consent token → broker refuses the Retell grant → no stream); counsel sign-off before the first live call.
- Internal Communications (read/notify over branded+Flow's own mailbox) is Tier 0–1 and does not trigger the CIPA gate.

## Deployment Model

- **Render:** the runtime, worker, the broker service, the voice-ingress adapter (evolved from today's MCP/BF-Signal/Hub/agent services).
- **Netlify:** Hub frontend + per-client/marketing sites.
- **Neon:** `neondb` (client + memory + Hub), n8n control plane moved to its own project; queue (pg-boss) and heavy vector scans off the OLTP primary; branches for migration rehearsal.
- **GitHub:** the repo + CI gates. **Namecheap:** DNS (Assumed — registrar, docs only; no integration). **Managed key store:** the one new dependency (broker master key). Live extra stores to consolidate: **Firestore** and **Airtable** (both Verified Active). Supabase, Base44, and Bunny.net are Historical Only and excluded from the current platform.

## Implementation Phases

Evolve the mesh; secure first; build platform and first client-tenant **in parallel**. The dated first-paying-client milestone cannot be outrun by platform work.

- **Phase 0 — Verified (done):** the source-of-truth inventory and the dependency classification above. Resolved: AQ/Enzo are **proof-of-concept implementations, not paying clients** (no revenue recorded; not commercial validation); `client-portal-api` is **retired** (superseded by the Hub). No open inventory items remain.
- **Phase 1 — Secure the live system:** close the unauthenticated Hub `/agents/run` + `/automations/run` and the open send routes; authenticate BF-Signal `/bootstrap`/`/sessions`; add a non-owner Neon role + close public DB connections; pull raw client/PII keys out of n8n and the agent services.
- **Phase 2 — Broker + key store:** stand up the broker on its own trust boundary; master key in the managed store; evolve MCP into the broker's front door (zero stored keys); egress allowlist; per-automation/per-tenant credential scoping.
- **Phase 3 — Forced row-level security:** three roles, transaction wrapper, boot self-test, live cross-tenant test; reconcile the `builder_id`/`workspace_id` keys to the canonical model; bring memory + Hub data under RLS.
- **Phase 4 — Compliance gates:** hand-code MSA/A2P/CIPA deny-checks and the synchronous voice consent gate; counsel sign-off.
- **Phase 5 — First client-tenant (lean):** the AI Receptionist call → consented → booked-estimate loop on the runtime via the broker, the safe auto-template, audit log, minimal story-trace; the other four pillars at lean depth (incl. bounded Digital Presence — the marketing engine is the prototype); the internal Communications workspace refactored onto the broker, in parallel.
- **Phase 6 — ★ Dated first-paying-client milestone ★:** five pillars delivered together, lean, on the hardened plumbing.
- **Phase 7 — Consolidate agency-ops:** merge the internal sales/marketing/proposals services into modules behind the runtime; retire duplicate drivers and stale deploys; dedupe memory.
- **Phase 8 — Deferred internals (concurrent with a live tenant):** the memory write-path pipeline; pgvector; the doctrine compiler (the directive schema already exists).
- **Phase 9 — Before client #2:** Hub MFA + per-action authz + per-tenant approver; the cross-project router; per-tenant export/purge; the DLP-gated promotion pipeline.

## Risks

- **Row-level-security misconfiguration** (a forgotten clause or a bypass-capable role) = a silent cross-tenant leak — and today there is **no** structural backstop.
- **Live unauthenticated mutating endpoints** (Hub child-process spawn; agent send routes) on public URLs, on a system already taking client lead traffic.
- **Split credential custody** — raw vendor secrets in env and n8n; the MCP dispatcher hands every automation the full key set.
- **Master key co-located with the runtime** = one compromise decrypts every client's keys.
- **CIPA consent in the synchronous voice path** = per-violation statutory damages if a non-consented call is recorded.
- **Speed-to-lead vs. approval deadlock**; **revenue front-loading**; **vendor lock-in** (Retell/Twilio); **A2P carrier delay**; **solo-founder load**.
- **Fragmentation/duplication** — memory split across stores; marketing driven by both a cron and n8n; two frontends per agent — raises drift and maintenance risk.
- **Productization not yet happening** — clients are bespoke; the best-isolated code (FieldFlow) is a retired different product. The client platform is still to be built (using FieldFlow's patterns, not its product).

## Mitigation Plan

- Boot self-test that halts on a bypass-capable role; raw-query CI ban; live cross-tenant test green before client #1; a tenant canary in production.
- Close the live unauthenticated endpoints in Phase 1, before anything else.
- Broker out-of-process with the master key in a managed store before the first real key; egress enforced at the network layer.
- Consent gate at the broker grant + counsel sign-off; a CIPA-in-voice eval suite.
- A narrow safe-by-construction auto template, post-hoc audited; a dated first-dollar milestone the platform build cannot outrun.
- n8n calls the broker, holds no client keys, DB-separated; recurring flow audit.
- A thin internal voice-provider interface; capture consent/disclosure as our own audited events; lock-in named with a written exit cost.
- A module registry tagging internal-vs-client and shared-vs-distinct; broker credential scoping split on the same tag.
- Build the client platform on FieldFlow's verified isolation/auth patterns, backed by DB-level forced row-level security.

## Definition of Done (platform foundation through first client)

- The live unauthenticated mutating endpoints are closed; raw client/PII keys are out of n8n and the agent services.
- Every owned table has a tenant key and forced row-level security; `app_runtime` is non-owner/no-bypass; the raw-query CI ban is green; the live cross-tenant negative test passes; public DB connections are closed.
- The broker runs on its own trust boundary; the master key is in a managed key store; no raw vendor key in agent code; the egress allowlist is enforced.
- The synchronous CIPA consent gate is verified (no consent → no stream); counsel has signed off.
- The safe auto-template is live; approval tokens are action-bound and single-use; the per-tenant approver role exists.
- One paying client-tenant is activated (MSA → active) with the five pillars at lean depth; the audit log and a minimal story-trace are live.
- The internal Communications workspace runs on the broker; BF-Signal is tenant-scoped and authenticated.
- The module registry tags every module internal-vs-client and shared-parameterized-vs-distinct; broker credential scoping is split tenant-zero-vs-client.
- FieldFlow's isolation/auth patterns are adopted where appropriate; FieldFlow itself remains retired (not the product).

## Architecture Backlog (deliberate follow-ups after acceptance)

- **TODO — Create a new branded+Flow Operating Contract** aligned with: Tenant Zero strategy; Internal Operating System vs Client Operating System separation; ADR-001 decisions; workspace boundaries; Agent / Executor / Validator architecture; memory architecture; security boundaries; human approval requirements; repository governance; founder approval gates; current branded+Flow mission and positioning.
  *Context:* the prior `_platform/foundation/operating-contract.md` was **intentionally deleted** (founder-confirmed, 2026-06-10) as outdated — treat it as **retired**; do not restore it and do not recreate it automatically. The replacement is to be written **deliberately, after ADR-001 is accepted**.
