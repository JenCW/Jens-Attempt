# Directive: Marketing — Brand, Content, Distribution

**Status:** active
**Owner:** Jennifer Cortez-Walters
**Workspace:** `business-os/marketing/`
**Inherits from:** `_platform/foundation/operating-contract.md`
**Scope:** How branded+Flow's own brand goes out into the world — voice, visual system, company website, content, and distribution. Not the client's brand work (that belongs to Client Delivery Factory / Brand Build).

---

## Outcome

Residential remodelers — small, owner-led firms — recognize branded+Flow as the done-for-you AI front office that closes the gaps draining their business. Site, social, and content all carry the same plain-direct voice. The message is consistent across all five pains, equal weight: missed calls, comms/admin chaos, leads going stale from weak follow-up, weak/dead digital presence, and zero owner visibility — branded+Flow runs the whole front office so the work an owner is already doing becomes the system that moves them forward, and satisfied clients become the next referral. Inbound interest grows as first installs deliver proof.

---

## Inputs

An agent working in this area needs:

- **Brand voice rules** — plain, direct, grounded, human, useful. Lead with the gaps and the referral outcome. Never lead with technical plumbing (MCPs, agents, APIs, context windows).
- **Banned words** — elevate, unlock, seamless, bespoke, transform, leverage, ecosystem, cutting-edge, tailored solutions, empower. Do not use these in any external-facing copy.
- **Sales frame** — owners lose money in five gaps, equal weight: missed calls, comms/admin chaos, leads going stale from weak follow-up, weak/dead digital presence, zero owner visibility. branded+Flow runs the whole front office and closes all five. That is the through-line — never lead with the receptionist alone (a bare AI phone bot is a $99 commodity).
- **Audience profile** — residential remodelers: small, owner-led firms (incl. kitchen & bath and design-build). They run crews, manage clients, carry the calls and follow-up themselves. They are skeptical of agencies that don't understand the work. They want systems that work, not pitch decks. They get their work from referrals, not internet leads.
- **Current positioning** — ONE product: the 5-pillar AI front office bundle — Answer (AI receptionist) · Triage (daily comms) · Follow-up · Visibility · the Hub. Sold whole on a managed retainer, full product from day one (no pilots, no piecemeal). Priced on a call — no public dollar figures or named tiers.
- **Company website source** — `marketing-site/`, live at `brandedandflow.com` (Netlify).
- **Client wins** — none yet. When first installs deliver, case study material comes from here. Until then, speak to the problem, not the proof.
- **Content calendar** — weekly LinkedIn post is the realistic minimum. Email newsletter is secondary. The daily-video-post directive (`business-os/marketing/daily-video-post-directive.md`) covers Jen's "AI at 50" personal-brand series across LinkedIn, YouTube, Instagram, Facebook, TikTok.
- **Reference material Jen wants followed** — `docs/Reference Files from Video Transcripts/ai_marketing_team_cleaned.md` (Grace Leung's marketing-agent setup), plus the related transcripts in the same folder.

---

## Canonical Runners

- Skills: `business-os/marketing/skills/brand-audit.md`, `content-calendar.md`, `linkedin-post.md`
- Playbooks: `business-os/marketing/playbooks.js`
- Responsibilities: `business-os/marketing/responsibilities.md`
- Source material (transcripts, references): `business-os/marketing/source-material/`
- Daily video post pipeline: `business-os/marketing/daily-video-post-directive.md`

These are the execution source. Do not duplicate them.

---

## Executor

Marketing agent at `business-os/marketing/run.js` (deterministic daily loop) plus the deployed `marketing-agent-api` on Render for live operations. Claude Code is the brain — loads this directive, picks the skill, calls the tools. Writebacks land in `business-os/marketing/writeback/` and roll up to `hub/outputs/company/marketing/status.json`.

---

## Outputs

Drafts only. Nothing publishes without Jen's explicit yes.

- LinkedIn posts (short-form, builder audience, tied to the referral-flywheel frame)
- Email newsletter drafts (subject line + preview text + body)
- Blog articles (problem-first, specific outcomes, builder language)
- Site copy updates (hero, services, about, pricing — when positioning sharpens)
- Case studies (once first installs deliver real results)

Every draft goes to Jen before it goes anywhere.

---

## Boundary conditions

- Publishing anything externally — LinkedIn post, site change, email blast — is irreversible. Jen yes required before any of it happens.
- Drafts and revisions are safe to create and iterate without approval.
- Changes to brand voice rules or the core positioning statement are irreversible. Jen approves those.
- Site changes require Jen's explicit yes before touching `marketing-site/`. The repo is Netlify-linked — any push to main deploys automatically.
- No copy claims proof that doesn't exist yet. Zero case studies until the first install delivers real results. Do not invent social proof.

---

## Verification

Before a draft goes to Jen for review, check:

1. No banned words appear anywhere in the copy.
2. The piece leads with a builder gap or outcome — not with product features or tech.
3. Voice is plain and direct. No corporate phrasing. Read it aloud: would a busy builder skip this?
4. Positioning is consistent with the one product — the 5-pillar AI front office (Answer · Triage · Follow-up · Visibility · the Hub), sold whole. No public dollar figures or named tiers; pricing is "priced on a call."
5. If it references a client result, confirm the result is real and on record.
6. Builder-side framing speaks to **referrals** as the work the system delivers — never "leads" or "lead generation." Builders at this level run on referrals (see CLAUDE.md § How to behave, rule 10 — leads vs referrals).

Jen is the final gate before anything external. Her approval is the verification for publish.

---

## Definition of Done

See `business-os/marketing/validators/`.

---

## Writeback

See `business-os/marketing/writeback/`. Improvements that change the directive itself land here in this file.

---

## Related skills

- `business-os/marketing/skills/brand-audit.md`
- `business-os/marketing/skills/content-calendar.md`
- `business-os/marketing/skills/linkedin-post.md`

---

## Learnings

*(Append edge cases and resolutions here as they occur.)*
