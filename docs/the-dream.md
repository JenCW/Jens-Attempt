# the-dream.md

> The actual vision for branded+flow. Written 2026-05-29 from Jen's own words.
> This is *what we're building toward.* The OGEVU runtime (see
> `_platform/foundation/directives/00-ogevu.md`) is *how we make it
> deterministic enough to sell.*

## The dream, in plain English

A home-building SMB fills out one onboarding questionnaire.

That questionnaire feeds the **Research Agent** — and it comes back with the
most comprehensive report you can imagine: market niche, positioning to stand
out from the crowd, who the competitors are, what their website should focus on,
the H1, the subheadings, the H2 through H6 hierarchy, the images they should
display, their SEO strategy, the keywords, their marketing strategy, where they
should post, what they should post, how it should be managed, who their ICP is,
how they should get leads, how they should set up their Lead Signal Radar, where
they should scrape, what their outreach should be, how often.

The same questionnaire (now paired with the research) also feeds the **Brand
Build Studio** — the app that takes the colors, personality, ICP, goal, mission
statement, and just *knows* the best colors to pick, the best typography, what
the brand strategy should be, what the website should look like — and spits out
the logos, the templates, the website specs, the layouts, the mission
statements, the brand tone, the brand guidelines.

Then the right slice of all that gets **routed automatically** into the right
department workspace:

- The research drops into the **Sales** workspace and the sales agent knows
  exactly what to do.
- The marketing strategy drops into the **Marketing** workspace and the
  marketing agent runs it.
- The brand work drops into the **Branding** workspace.
- The website specs drop into the **Website** workspace.

Every agent has its piece. Every piece is 100% accurate because it traces back
to the same questionnaire and the same research.

Underneath, the supporting departments keep everything humming:

- **Comms + Administrative** — feeding templates, triaged emails, voice calls,
  chatbot info, messages.
- **Analytics** — constantly pulling data from every running department.

All of it lands in the **Chief of Staff Hub** — the one screen on Jen's laptop
where the whole client world is visible in a snap, and she knows what changes
or updates to make where.

## Why this is real, not vapor

About 70% of the engine already exists in this repo:

- ✅ Onboarding questionnaire — `hub/app` `DiscoveryQuestionnaire.tsx`
- ✅ AI receptionist — Marissa, Retell-built
- ✅ Sales agent (CRM lives inside it)
- ✅ Marketing agent
- ✅ Finance agent stack
- ✅ Chief of Staff Hub — `hub/app` + `hub/hub-api`
- ✅ Factory pattern for per-client installs — `client-delivery/factory/`
- ✅ BF-Signal memory layer — `bf-context-stream.onrender.com`
- ✅ MCP server, n8n automation, Retell, Twilio, Resend, Stripe, Airtable, Neon

What's missing — the connective tissue, not the pieces:

- ❌ **Research Agent** — the questionnaire → comprehensive report engine
- ❌ **Brand Build Studio** — the questionnaire + research → brand system engine
- ❌ **The auto-router** — drops each report section into the right department
  workspace

Two missing brains and a router. That's the gap between today and the dream.

## What gets sold

**The product is the system.** The whole orchestrated thing — questionnaire →
research → brand → site → agents → hub, all running together. That is the
default offer. That is what the marketing site, the socials, and every sales
conversation lead with.

**The fallback is the slices.** A builder who only wants the receptionist —
fine. Just the marketing agent — fine. Just the Hub — fine. Each agent is
also sellable on its own.

**Slices grow into the system.** Anyone who buys a slice can upgrade to the
full system anytime. Their existing agent isn't replaced — the rest of the
system just joins it. Everything compounds.

The default pitch:

> *"branded+flow is the business operating system for SMBs in home-building.
> You can buy it whole, or start with one agent and grow into the system."*

Build order for the missing pieces (each one ships as a sellable layer of the
system AND as a standalone slice):

1. **Research Agent** — questionnaire → comprehensive report. Front door of
   the full system, also sellable as a one-time "Strategy Report" standalone.
2. **Brand Build Studio** — questionnaire + research → colors, type, logos,
   copy, layouts. Next layer of the system, also sellable as a one-time
   "Brand Build" standalone.
3. **Auto-router** — the connective tissue that drops each report section into
   the right department workspace automatically. Invisible to customers —
   they just notice setup gets fast. Not sold standalone; this is what makes
   the system *feel* like a system.

Each missing piece, as it ships, deepens the system AND opens a new revenue
line. No big-bang launch needed. The dream rolls out in three deliberate
pieces.

## The pitch that makes it sellable

> *"Most agentic software is probabilistic — it works most of the time and
> breaks the rest. branded+flow is built on OGEVU: a deterministic runtime
> that makes every agent verifiable, self-correcting, and able to learn.
> That's why our agents don't drift."*

That's not vibes. That's technical credibility. SMB buyers buy it because
the agents don't drift. Technical buyers up the stack buy it because the
architecture is the moat — not the model.

## Why the model swapping doesn't break us

OGEVU wraps every probabilistic agent call in a deterministic shell (see
`00-ogevu.md`). The model in the middle is one swappable component.
When Claude 5 ships or GPT-6 drops, the Execute step (E) gets swapped. Govern
(load the directive + skill), Validate, and Update (self-anneal + writeback)
all stay the same.

Our moat isn't the model. Our moat is the shell.

## The on-the-fly site editing wish

A separate, smaller win on the list: a way to edit the websites we ship
(client sites, marketing site) directly in the browser without touching code —
post a thing, change copy, swap an image. Tools that do this exist today
(Builder.io, TinaCMS, Webstudio, Netlify Visual Editor). Worth wiring in soon.
Not part of the big dream — just a thing Jen has wanted for a long time and
can finally have.

## What this document is for

This is the **vision spine** for branded+flow. When work feels scattered or
the next decision is unclear, this is the file to open. It says where we're
going. OGEVU says how we get there without the agents going rogue. CLAUDE.md
says what the rules are along the way.

Vision → OGEVU → CLAUDE.md → directives → workspaces → agents → hub.

That's the stack. This file is the top.
