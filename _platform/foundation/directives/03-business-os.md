# Directive: Business-OS — How Jen Runs branded+Flow

**Status:** active
**Owner:** Jennifer Cortez-Walters
**Created:** 2026-05-04
**Scope:** Internal company operations — sales, marketing, and finance — where Jen runs free and catches what matters by reviewing outputs.

---

## Outcome

Jen runs branded+Flow day-to-day without the overhead that belongs on client work. Cold outreach goes out. Pipeline stays current. Invoices get sent. Marketing content moves. The Hub at `hub.brandedandflow.com` surfaces what matters — agent statuses, pipeline state, open tasks — so Jen can see the business at a glance and know where to focus. Most internal ops happen without Jen's hands on every step. Her capacity goes to decisions, not grunt work.

---

## Inputs

Agents working in business-os need:

- **Airtable master base** (`appYXzdeB0MUlwqFN`) — company CRM, pipeline, contacts, leads
- **Identity files** — `_platform/foundation/identity/business-info.md` for company context, positioning, and package details
- **Environment credentials** — Outlook, Gmail, Stripe, Twilio, Instantly, Cal.com, Resend, n8n all read from `BrandedFlow_Environment_Group` on Render; never ask Jen for a key
- **Hub status files** — each subzone writes to `hub/outputs/company/{agent}/status.json`; the aggregate lands at `hub/outputs/company/business-os/status.json`
- **Brand tokens** — not yet consolidated into a single file; see `_platform/foundation/brand/` for current sources

The three subzones are: `finance/`, `marketing/`, `sales/`.

---

## Outputs

Work done here produces:

- Cold outreach emails sent via Instantly
- Leads and contacts logged to Airtable
- Follow-up sequences drafted or triggered via Resend or Outlook
- Stripe invoices and payment links
- Social captions, blog posts, email content — ready for Jen to review and publish
- Cal.com booking links and scheduling flows
- Hub status JSON files for all five subzones
- Pipeline reports and deal-stage updates visible in Hub

---

## Boundary conditions

**This is work for Jen's own company.** Each department has its own written process and automation — agents follow the documented flow rather than improvising. Draft work is reversible; nothing goes out until Jen reviews it. The boundary that matters is the outbound send (real email, real charge, real publish) — those wait for her explicit yes.

**Safe — happens automatically:**
- Reading, analyzing, drafting, planning
- Writing copy, sequences, or reports for Jen to review
- Updating local files and draft assets
- Test rows in Airtable, template builds, local config

**Reversible — done, then reported:**
- Creating draft email sequences in Resend or Instantly (not activated)
- Updating pipeline status in Airtable
- Generating status JSON for Hub

**Still needs Jen's explicit yes — irreversible:**
- Sending real cold emails to real prospects (activating an Instantly campaign)
- Sending any email under Jen's name to a real contact
- Charging via Stripe
- Publishing or deploying the brandedandflow.com company website
- Posting content publicly under Jen's name
- Paid API or tool runs above a meaningful cost threshold

When in doubt: draft it, surface it, let Jen say go.

---

## Verification

No automated gate here. The natural feedback loops are:

- **Hub panels** — agent status files update after every run; Jen sees state at a glance
- **Airtable** — leads logged, pipeline stages current, visible immediately
- **Open and response rates** — Instantly and Resend dashboards show whether outreach is working
- **Stripe** — money showing up (or not) is the clearest signal
- **Jen's review pass** — for anything outbound or public, Jen reads it before it goes

If Hub panels stop updating, an agent broke. Fix it and rerun.

---

## Related skills

None yet.

---

## Learnings

_(Append edge cases and resolutions here as they occur.)_
