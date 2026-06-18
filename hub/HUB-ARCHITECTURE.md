# Hub architecture — locked 2026-06-17

The Hub is the **Chief of Staff** — a two-way command center. You act on screen; it executes at the real source app and filters the result back. NOT a read-only viewer.

**Two instances, one codebase:**
- **Company Hub** (branded+Flow / Jen) — has everything below.
- **Client Hub** (the product installed for clients) — same, minus the company-only parents.

## Sidebar = parents (short + clean)

Each parent is connected to a real page. Sub-areas are **tabs across the top of that page**, never a nested sidebar tree.

| Parent | Who sees it | Page opens to |
|---|---|---|
| **Daily Dashboard** | both | synthesized to-do list (see below) |
| **Comms** (Front of House) | both | one triaged inbox of ALL inbound |
| **Sales** | both | tabs: Pipeline · Leads & CRM/ICP · Lead gen · Outreach · Approval Queue · Proposals |
| **Marketing** | both | tabs: Web & presence + SEO · Content/Social (Strategy, Calendar, Compose) · Ongoing presence · Reviews & return · Approval Queue · Market intel |
| **Analytics** | both | all the numbers: sales · marketing · SEO/SERP · BI signals |
| **Clients** | company only | Onboarding · Active clients · delivery status |
| **Money** | company only | Stripe · invoices · AR/AP · churn · spend |
| **Settings** | company only (bottom) | Connect accounts · agent runs · hub wiring |

## Comms (Front of House) — the one inbox

Every inbound channel lands here, triaged + summarized as cards:
- receptionist voicemails / calls
- all email accounts
- SMS
- landing-page messages
- website "contact me" messages
- lead-magnet leads
- **new reviews** (a fresh review shows here like an email)

Act on a card → routes back to the **source app** (Gmail, the review platform, etc.) and an AI does the work. Nothing sends/charges without Jen's tap.

## Daily Dashboard — the synthesized to-do list

- Pulls **only "needs your action / decision"** items from Comms, Sales, Marketing.
- **NOT** junk email. **NOT** FYI pipeline statuses. Those stay in their own section.
- Click any item / header → jumps into that section's full page.

## Rules

- **One data source, two views.** The Dashboard is a filtered ("needs action") view of the same cards the section pages show — never separate data. Numbers can't disagree.
- **One write-back path.** Every act (reply, approve, send, pay) → chief-of-staff engine → the source app it came from.
- **Reviews split:** a NEW review → Comms (inbound). Review replies / "ask for reviews" strategy → Marketing.
- **Tabs, not a nested menu.** Sidebar stays to the ~7 parents.

## Maps to the new product shape

The product markets 8 systems (Calls & inbox, Web & presence, Leads & CRM, Job comms, Reviews & return, Lead gen, Ongoing presence). In the Hub these roll up:
- **Comms** = Calls & inbox + Job comms + inbound reviews
- **Sales** = Leads & CRM + Lead gen
- **Marketing** = Web & presence + SEO + Ongoing presence + Reviews & return (strategy)
