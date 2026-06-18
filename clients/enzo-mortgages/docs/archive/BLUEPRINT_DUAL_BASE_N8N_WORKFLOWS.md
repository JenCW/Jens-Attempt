# BLUEPRINT: Dual-Base n8n Workflow Setup for Lead Intake Automation

## OBJECTIVES

Set up two n8n workflows that work together:
1. **Master Base Workflow** - Your internal workflow management (tracking, routing, KPIs)
2. **Enzo's Base Workflow** - The automation service you provide to Enzo (welcome emails, campaigns, sequences)

Both workflows listen to their respective Airtable bases and manage different aspects of the lead intake process.

## PROPOSED CHANGES

### 1. Master Base n8n Workflow
**File:** `automations/workflows/n8n/master-lead-processor-internal.json`

**Trigger:** New record in Master Base "Leads" table (`appYXzdeB0MUlwqFN`)

**Workflow Steps:**
1. **Airtable Trigger** - Listen for new records in Master Base
2. **Filter by client_id** - Only process "enzo-mortgages" leads (or route to other client workflows)
3. **Call Claude API** - Intelligent qualification
   - Input: Lead data from master base
   - Output: Lead score, urgency, qualification status
   - Update: `Qualified` field in master base
4. **Update Workflow Fields:**
   - Set `Add to CRM` = true (after successful sync)
   - Set `Qualified` = true/false (from Claude)
   - Set `Client Notified` = true (after notifications sent)
5. **Route by Lead Source Type:**
   - "Lead Magnet" → Trigger lead magnet workflow
   - "Apply" → Trigger application workflow
   - "Property Value" → Trigger valuation workflow
   - "Rate Quote" → Trigger rate quote workflow
   - "Contact Us" → Trigger contact workflow
6. **Update KPI Metrics** - Track in Master Base "KPI Metrics" table
7. **Create Activity Record** - Log in Master Base "Activities" table

### 2. Enzo's Base n8n Workflow (THE AUTOMATION SERVICE)
**File:** `automations/workflows/n8n/enzo-mortgages-lead-automation.json`

**Trigger:** New record in Enzo's Base "Leads" table (`app69H9X932jgsdoJ`)

**Workflow Steps:**
1. **Airtable Trigger** - Listen for new records in Enzo's Base
2. **Determine Lead Source Type** - From "Lead Source Type" or "Lead Type" field
3. **Branch by Lead Source Type:**
   
   **A. Lead Magnet Flow:**
   - Send welcome email (immediate)
   - Deliver lead magnet PDF/guide
   - Trigger 3-email nurture sequence
   - Day 1: Welcome + lead magnet
   - Day 3: Educational content
   - Day 7: Case study/testimonial
   
   **B. Apply Flow:**
   - Send application confirmation email
   - Send pre-qualification checklist
   - Trigger application follow-up sequence
   
   **C. Property Value Flow:**
   - Send valuation confirmation
   - Send property value insights
   - Trigger property-specific nurture sequence
   
   **D. Rate Quote Flow:**
   - Send rate quote email
   - Add to rate drop alert list
   - Trigger rate monitoring sequence
   
   **E. Contact Us Flow:**
   - Send contact confirmation
   - Trigger general inquiry sequence
   
4. **Marketing Campaign Trigger:**
   - Check "Marketing Campaign" field
   - Route to campaign-specific email sequences
   - Track campaign performance
5. **Update Enzo's Base:**
   - Mark email sent
   - Update sequence status
   - Track engagement

### 3. Integration Points

**Master → Enzo Workflow Communication:**
- Master workflow can trigger Enzo workflow via webhook
- Or: Both workflows run independently (simpler)
- Master tracks status, Enzo handles automation

**Shared MCP Automations:**
- `send-welcome-email-to-lead.js` - Called by Enzo workflow
- `send-client-notification.js` - Called by Master workflow
- `update-client-portal-lead-metrics.js` - Called by Master workflow
- `update-lead-kpi-metrics.js` - Called by Master workflow

## LOGIC/EDGE CASES

### Duplicate Processing
- **Issue:** Both workflows might process same lead
- **Solution:** Use "Email Sent" or "Workflow Processed" flag in Enzo's base
- **Check:** Before processing, verify lead hasn't been processed

### Master Base Write Fails, Enzo Base Succeeds
- **Issue:** Lead in Enzo's base but not master
- **Solution:** Enzo workflow should check master base, create record if missing
- **Or:** Accept that Enzo's base is authoritative for his automation

### Email Service Failures
- **Issue:** Resend API fails
- **Solution:** Retry logic in n8n, fallback to alternative email service
- **Log:** Error in Enzo's base "Email Status" field

### Missing Lead Source Type
- **Issue:** Lead Source Type not set
- **Solution:** Default to "Contact Us" workflow
- **Log:** Warning in master base

### Campaign Not Found
- **Issue:** Marketing Campaign field doesn't match existing campaigns
- **Solution:** Use default campaign or create new campaign entry
- **Log:** New campaign detected

## FE/BE SEPARATION

**Frontend:**
- No changes needed
- Forms continue to submit to `/api/lead/intake`

**Backend:**
- API route writes to both bases (already done)
- n8n workflows handle all automation (new)
- MCP automations handle deterministic operations (already exist)

## DEPENDENCIES

**Required:**
- n8n instance running and accessible
- Airtable API credentials configured in n8n
- Resend API key for email sending
- Claude API key for qualification
- Master Base: `appYXzdeB0MUlwqFN` with "Leads" table
- Enzo's Base: `app69H9X932jgsdoJ` with "Leads" table

**Optional:**
- Twilio API for SMS notifications
- Base44 API for portal updates
- Slack/Discord webhooks for alerts

## FILES TO CREATE

1. `automations/workflows/n8n/master-lead-processor-internal.json`
   - Master base workflow (internal tracking)
   
2. `automations/workflows/n8n/enzo-mortgages-lead-automation.json`
   - Enzo's base workflow (automation service)

3. `automations/workflows/n8n/email-templates/` (if needed)
   - Welcome email templates
   - Campaign email templates
   - Sequence email templates

## FILES TO UPDATE

1. `systems/doe-engine/directives/setup-dual-write-airtable-lead-intake.md`
   - Add section about dual-base n8n workflows
   - Clarify that Enzo's workflow is the automation service deliverable

## TESTING PLAN

1. **Test Master Workflow:**
   - Create test lead in master base
   - Verify workflow triggers
   - Verify Claude qualification runs
   - Verify workflow fields update
   - Verify KPI tracking works

2. **Test Enzo Workflow:**
   - Create test lead in Enzo's base
   - Verify welcome email sends
   - Verify correct sequence triggers based on Lead Source Type
   - Verify campaign routing works

3. **Test Integration:**
   - Submit form via API
   - Verify both bases get records
   - Verify both workflows trigger
   - Verify no duplicate processing

## ROLLOUT PLAN

1. **Phase 1:** Create master workflow (internal tracking)
2. **Phase 2:** Create Enzo workflow (automation service)
3. **Phase 3:** Test with real leads
4. **Phase 4:** Monitor and adjust
5. **Phase 5:** Document for other clients

---

**STATUS:** Awaiting approval
**Created:** 2025-01-14
**Requires Approval:** YES - This is coding/development work
