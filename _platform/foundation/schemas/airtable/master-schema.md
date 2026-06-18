# Airtable Master Base Schema (Branded+Flow Command Center)

**Goal:** One Airtable base runs the business for *all clients* (leads, activities, campaigns, content, tasks, reporting). Every source lands here first; everything else fans out from here.

This schema is designed to support:
- Mortgage (ads + landing pages + Apply/Quote forms)
- Catering (scraped outbound + inbound calls/SMS + landing pages)
- Any other vertical via `lead_type` + `industry` + linked client configuration

---

## Core identifiers (non-negotiable)

- **`client_id`**: stable slug (e.g. `enzo-mortgages`, `luxe-fine-dining`). Matches folder name under `clients/`.
- **`lead_id`**: stable unique ID for each lead (can be Airtable record ID + optional human-friendly ID).
- **`source`**: where the lead came from (e.g. `netlify_form`, `meta_ads`, `google_ads`, `ianswering_call`, `ianswering_sms`, `scraped`).
- **`lead_type`**: what they want (e.g. `mortgage_rate_quote`, `mortgage_apply`, `mortgage_valuation`, `catering_quote`, `contact`).
- **UTM fields**: `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, plus `landing_page_url`.

---

## Table 1: Clients

**Purpose:** One row per client. Drives routing, branding pointers, and per-client automation settings.

**Key fields:**
- `client_id` (primary; single line text)
- `display_name` (single line)
- `industry` (single select: Mortgage, Catering, etc.)
- `status` (single select: Active, Paused, Completed)
- `website_url` (url)
- `netlify_site_id` (single line)
- `primary_contact_email` (email)
- `primary_contact_phone` (phone)
- `timezone` (single select)
- `brand_folder_path` (single line; e.g. `clients/enzo-mortgages/02_brand/`)
- `brand_assets_path` (single line; e.g. `clients/enzo-mortgages/03_brand_assets/`)

**Automation config fields (recommended):**
- `followup_enabled` (checkbox)
- `default_owner` (single line or collaborator)
- `resend_subscriber_id` (single line, optional) - Note: Resend doesn't use list IDs like Brevo; this field is kept for backward compatibility but Resend sends directly to email addresses
- `base44_portal_enabled` (checkbox)

---

## Table 2: Leads

**Purpose:** One row per lead across all clients. All sources upsert into this table first.

**Key fields:**
- `client` (link to Clients)
- `client_id` (formula/lookup from Clients or stored text)
- `status` (single select): New, Contacted, Qualified, Booked, Won, Lost, Nurture
- `lead_type` (single select)
- `source` (single select)
- `created_at` (created time)
- `last_activity_at` (date/time)

**Contact fields:**
- `first_name`, `last_name` (single line)
- `email` (email)
- `phone` (phone)
- `location_text` (single line) — city/zip, or address if appropriate

**Attribution fields:**
- `landing_page_url` (url)
- `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term` (single line)
- `gclid`, `fbclid` (single line; optional)

**Mortgage-specific fields (optional columns):**
- `loan_type` (single select)
- `urgency` (single select)
- `loan_amount` (number)
- `credit_score_band` (single select)
- `property_value` (number)
- `down_payment` (number)
- `purchase_price` (number)
- `loan_balance` (number)
- `current_rate` (number)
- `refinance_goal` (long text or select)

**Processing flags (for n8n):**
- `needs_processing` (checkbox) — triggers enrichment/follow-up
- `needs_crm_processing` (checkbox) — triggers client-specific shaping if needed
- `raw_payload` (long text) — store JSON string from source for audit/debug

---

## Table 3: Activities

**Purpose:** A complete timeline per lead (calls, SMS, emails, form submits, notes).

**Key fields:**
- `lead` (link to Leads)
- `client` (link to Clients)
- `type` (single select): Form, Call, SMS, Email, Note, Booking
- `direction` (single select): Inbound, Outbound
- `occurred_at` (date/time)
- `summary` (long text)
- `transcript` (long text; optional)
- `recording_url` (url; optional)
- `message_body` (long text; optional)
- `provider` (single select): iAnswering, Resend, Outlook, Netlify, Meta, Google
- `raw_payload` (long text; JSON string)

---

## Table 4: Tasks

**Purpose:** What *you* must do (or what an agent must draft), driven by lead status and ops workflows.

**Key fields:**
- `client` (link to Clients)
- `lead` (link to Leads; optional)
- `title` (single line)
- `type` (single select): Follow-up, Build, Fix, Content, Ops, Admin
- `priority` (single select): P0, P1, P2
- `status` (single select): Todo, Doing, Blocked, Done
- `due_at` (date/time)
- `owner` (collaborator or single line)
- `agent_draft` (long text) — AI-drafted reply/copy to approve

---

## Table 5: Campaigns

**Purpose:** Track ads + outbound campaigns and tie them to lead outcomes.

**Key fields:**
- `client` (link to Clients)
- `channel` (single select): Meta, Google, SEO, Outbound, Referral, Social
- `name` (single line)
- `status` (single select): Draft, Active, Paused, Ended
- `start_date`, `end_date` (date)
- `utm_campaign` (single line)
- `notes` (long text)

---

## Table 6: Content

**Purpose:** Content calendar (posts, landing pages, blog, emails) with approvals + tracking.

**Key fields:**
- `client` (link to Clients)
- `type` (single select): Social, Email, Blog, Landing, AdCreative
- `platform` (single select): Instagram, LinkedIn, TikTok, YouTube, Facebook
- `status` (single select): Idea, Draft, Approved, Scheduled, Posted
- `publish_at` (date/time)
- `caption` (long text)
- `asset_links` (url or attachments)
- `utm_campaign` (single line)

---

## Minimal MVP (what to build first)

If you want to go live fast, you can start with just:
1. Clients
2. Leads
3. Activities
4. Tasks

Then add Campaigns + Content once the lead engine is stable.

---

## Client Delivery Engine — Service Track Tables

The following 4 tables power the Client Delivery Engine. They are **additive** — no existing tables are modified.
JSON schemas live in `foundation/schemas/airtable/schemas/` (canonical).

---

## Table 7: ServiceTracks

**Purpose:** One row per service track per client. Tracks the delivery state of each purchased service (Onboarding, Market Research, Brand Process, etc.).

**Key fields:**
- `client` (link to Clients)
- `track_number` (number: 1–9)
- `track_name` (single select: Onboarding / Market Research / Brand Process / Brand Operating System / Website Creation / Templating Service / Field Flow App / Referral Program)
- `status` (single select: not_started / active / complete / blocked)
- `entry_date` (date/time)
- `exit_date` (date/time)
- `current_stage` (single select: Prime / Create Plan / Implement / Wrap)
- `exit_rule_met` (checkbox — must be true before status can be complete)
- `assigned_to` (single line)
- `notes` (long text)

---

## Table 8: Stages

**Purpose:** One row per stage per service track per client. All tracks use the same 4-stage pattern: Prime → Create Plan → Implement → Wrap.

**Key fields:**
- `service_track` (link to ServiceTracks)
- `stage_name` (single select: Prime / Create Plan / Implement / Wrap)
- `status` (single select: pending / active / complete / blocked)
- `entry_criteria` (long text — copied from track directive)
- `exit_criteria` (long text — copied from track directive)
- `validated` (checkbox — must be true before status can be complete)
- `validated_at` (date/time — required for wrap.close command)
- `output_summary` (long text — written during wrap.close)

---

## Table 9: Assets

**Purpose:** One row per deliverable asset per client. Tracks docs, files, URLs, designs, and code produced during service track delivery.

**Key fields:**
- `client` (link to Clients)
- `service_track` (link to ServiceTracks)
- `type` (single select: doc / file / url / design / code)
- `name` (single line)
- `status` (single select: pending / received / approved / rejected)
- `url_or_path` (url)
- `approved_by` (single line)
- `approved_at` (date/time)

---

## Table 10: Approvals

**Purpose:** One row per approval gate. Tracks decisions required from Jennifer or the client before a stage or track can advance.

**Key fields:**
- `client` (link to Clients)
- `service_track` (link to ServiceTracks)
- `stage` (link to Stages)
- `item_name` (single line — what is being approved)
- `status` (single select: pending / approved / rejected)
- `requested_at` (date/time)
- `resolved_at` (date/time)
- `decision_by` (single line)
- `notes` (long text)

---

## Linked field dependency map

```
Clients
  ↓ (1:many)
ServiceTracks       ← also linked from Assets, Approvals
  ↓ (1:many)
Stages              ← also linked from Approvals
  ↓
Assets              ← links to Clients + ServiceTracks
Approvals           ← links to Clients + ServiceTracks + Stages
```

**Rule:** Clients table must exist before any ServiceTracks record can be written. ServiceTracks must exist before Stages. All link fields must resolve to existing records before writing.

