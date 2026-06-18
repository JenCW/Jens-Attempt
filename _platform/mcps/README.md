# MCP Automations

Central registry of all 31 MCP automations for the Branded+Flow system.

## Quick Start

All MCPs are called via the MCP server:

```bash
POST https://brandedflow.onrender.com/run
Headers: { "X-API-Key": "your-key" }
Body: {
  "automation": "automation-name",
  "params": { /* automation-specific params */ }
}
```

## Lead Processing Automations (6)

### dual-write-lead-to-airtable
Writes lead to BOTH master base and client-specific base.
- **Inputs**: `client_id`, `lead_data`, `master_base_id` (optional)
- **Used by**: Lead intake forms, n8n workflows
- **Critical**: Master write always happens, client write only if base configured
- **File**: `dual-write-lead-to-airtable.js`

### enrich-lead-data
Checks for duplicates, normalizes email/phone.
- **Inputs**: `lead_id`, `client_id`, `lead_data`
- **Used by**: Post-intake enrichment (optional)
- **File**: `enrich-lead-data.js`

### qualify-lead
Scores and qualifies leads based on criteria.
- **Inputs**: `lead_id`, `client_id`, `lead_data`
- **Used by**: N8N workflows (after Airtable write)
- **Note**: Qualification should happen in n8n, not in API routes
- **File**: `qualify-lead.js`

### process-mortgage-lead
Mortgage-specific lead processing and routing.
- **Inputs**: `lead_id`, `client_id`, `lead_data`
- **Used by**: Mortgage client workflows
- **File**: `process-mortgage-lead.js`

### send-lead-magnet
Delivers lead magnet content to new leads.
- **Inputs**: `lead_id`, `client_id`, `lead_magnet_url`
- **Used by**: Lead magnet campaigns
- **File**: `send-lead-magnet.js`

### start-email-drip-campaign
Initiates email drip campaign for leads.
- **Inputs**: `lead_id`, `client_id`, `campaign_type`
- **Used by**: N8N workflows after lead qualification
- **File**: `start-email-drip-campaign.js`

## Client Management Automations (9)

### create-client-folder
Creates standardized folder structure for new client.
- **Inputs**: `client_name`, `industry`
- **Output**: Creates canonical client folder at `clients/{client-slug}/`
- **Used by**: Client onboarding workflow
- **File**: `create-client-folder.js`

### load-client-profile
Loads client configuration from `client-profile.json`.
- **Inputs**: `client_name` or `client_id`
- **Output**: Client profile object with all configurations
- **Used by**: All client-specific automations
- **File**: `load-client-profile.js`

### process-client-intake
Processes new client intake form data.
- **Inputs**: `intake_data` (from form)
- **Output**: Normalized client profile
- **Used by**: Client onboarding workflow
- **File**: `process-client-intake.js`

### add-client-to-airtable
Adds client record to Clients table in master base.
- **Inputs**: `client_data`
- **Output**: Airtable record ID
- **Used by**: Client onboarding workflow
- **File**: `add-client-to-airtable.js`

### get-client
Retrieves single client record.
- **Inputs**: `client_id` or `client_name`
- **Output**: Client record from Airtable
- **Used by**: Client portal, reporting
- **File**: `get-client.js`

### list-clients
Lists all clients with optional filtering.
- **Inputs**: `filters` (optional), `status` (optional)
- **Output**: Array of client records
- **Used by**: Client portal, admin dashboard
- **File**: `list-clients.js`

### update-client
Updates client record in Airtable.
- **Inputs**: `client_id`, `update_data`
- **Output**: Updated client record
- **Used by**: Client management workflows
- **File**: `update-client.js`

### extract-client-info
Extracts structured data from client intake documents.
- **Inputs**: `document_url` or `document_text`
- **Output**: Extracted client information
- **Used by**: Client onboarding automation
- **File**: `extract-client-info.js`

### trigger-client-research
Initiates research automation for new client.
- **Inputs**: `client_id`, `research_type`
- **Output**: Research task queued
- **Used by**: Client onboarding workflow
- **File**: `trigger-client-research.js`

## Notification Automations (3)

### notify-client-email
Sends email notification to client.
- **Inputs**: `client_id`, `template_name`, `data`
- **Output**: Email sent confirmation
- **Used by**: All client notification workflows
- **File**: `notify-client-email.js`

### notify-client-sms
Sends SMS notification to client.
- **Inputs**: `client_id`, `message`, `phone` (optional)
- **Output**: SMS sent confirmation
- **Used by**: Urgent notifications, lead alerts
- **File**: `notify-client-sms.js`

### send-welcome-email
Sends welcome email to new client.
- **Inputs**: `client_id`
- **Output**: Welcome email sent
- **Used by**: Client onboarding workflow
- **File**: `send-welcome-email.js`

## Integration Automations (5)

### setup-ianswering-account
Sets up iAnswering AI receptionist account.
- **Inputs**: `client_id`, `business_info`
- **Output**: iAnswering account credentials
- **Used by**: Client onboarding (if AI receptionist included)
- **File**: `setup-ianswering-account.js`

### connect-ianswering-to-crm
Connects iAnswering to client's CRM.
- **Inputs**: `client_id`, `ianswering_account_id`
- **Output**: Integration configured
- **Used by**: iAnswering setup workflow
- **File**: `connect-ianswering-to-crm.js`

### import-n8n-workflows
Imports n8n workflow templates for client.
- **Inputs**: `client_id`, `workflow_templates`
- **Output**: Workflows imported to n8n
- **Used by**: Client onboarding automation
- **File**: `import-n8n-workflows.js`

### setup-mortgage-lead-workflow
Sets up mortgage-specific lead workflow in n8n.
- **Inputs**: `client_id`
- **Output**: Mortgage workflow configured
- **Used by**: Mortgage client onboarding
- **File**: `setup-mortgage-lead-workflow.js`

### create-airtable-base
Creates new Airtable base for client.
- **Inputs**: `client_id`, `base_schema`
- **Output**: Airtable base ID
- **Used by**: Client onboarding workflow
- **File**: `create-airtable-base.js`

### build-retell-knowledge-package
Synthesizes source docs/transcripts into a Retell-ready package.
- **Inputs**: `transcript_text`, `source_files`, `source_texts`, `company_name`, `agent_name`
- **Output**: system prompt `.txt`, knowledge base `.md`, FAQ `.json`, manifest
- **Used by**: Voice agent setup and refresh workflow
- **File**: `build-retell-knowledge-package.js`

## Deliverables & Portal Automations (5)

### create-proposal-from-template
Generates client proposal from template.
- **Inputs**: `client_id`, `template_name`, `pricing_data`
- **Output**: Proposal document URL
- **Used by**: Sales workflow
- **File**: `create-proposal-from-template.js`

### create-contract
Generates client contract.
- **Inputs**: `client_id`, `contract_type`, `terms`
- **Output**: Contract document URL
- **Used by**: Client onboarding workflow
- **File**: `create-contract.js`

### create-portal-access
Creates client portal access credentials.
- **Inputs**: `client_id`, `user_email`
- **Output**: Portal credentials
- **Used by**: Client onboarding workflow
- **File**: `create-portal-access.js`

### create-base44-portal
Creates Base44 portal for client.
- **Inputs**: `client_id`, `portal_config`
- **Output**: Portal URL
- **Used by**: Client onboarding workflow (legacy)
- **File**: `create-base44-portal.js`

### update-base44-portal
Updates Base44 portal with new information.
- **Inputs**: `client_id`, `update_data`
- **Output**: Portal updated confirmation
- **Used by**: Project updates, deliverable tracking
- **File**: `update-base44-portal.js`

## Airtable Sync Automations (1)

### sync-to-airtable
Generic Airtable sync utility.
- **Inputs**: `base_id`, `table_name`, `records`
- **Output**: Sync confirmation
- **Used by**: Various data sync workflows
- **File**: `sync-to-airtable.js`

## Infrastructure Automations (1)

### check-directive-before-work
Checks for existing directive before starting work.
- **Inputs**: `task_description`
- **Output**: Directive found or not found
- **Used by**: OGEVU enforcement workflow
- **File**: `check-directive-before-work.js`

## Website Automation (1)

### copy-website-template
Copies website template for new client.
- **Inputs**: `client_id`, `template_name`
- **Output**: Website files copied to client folder
- **Used by**: Website setup workflow
- **File**: `copy-website-template.js`

## Shared Utilities

### _lib/client.js
Shared client utilities and helper functions.
- **Exports**: Client loading, validation, normalization functions
- **Used by**: All client-related MCPs
- **File**: `_lib/client.js`

---

## Usage Examples

### Example 1: Lead Intake (Direct MCP Call)

```javascript
// From client website form (any framework)
const response = await fetch('https://brandedflow.onrender.com/run', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-API-Key': process.env.MCP_API_KEY
  },
  body: JSON.stringify({
    automation: 'dual-write-lead-to-airtable',
    params: {
      client_id: 'enzo-mortgages',
      lead_data: {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        phone: '555-1234',
        leadType: 'Purchase',
        timeline: 'ASAP',
        loanAmount: 500000,
        creditScore: 720
      }
    }
  })
});
```

### Example 2: Client Onboarding (N8N Workflow)

```javascript
// N8N HTTP Request node sequence
// Step 1: Create folder
POST /run { automation: 'create-client-folder', params: { client_name: 'new-client' } }

// Step 2: Add to Airtable
POST /run { automation: 'add-client-to-airtable', params: { client_data: {...} } }

// Step 3: Create portal
POST /run { automation: 'create-portal-access', params: { client_id: 'new-client' } }

// Step 4: Send welcome email
POST /run { automation: 'send-welcome-email', params: { client_id: 'new-client' } }
```

### Example 3: Load Client Profile (From Any MCP)

```javascript
// Inside any MCP automation
const { loadClientProfile } = require('./_lib/client');

const clientProfile = await loadClientProfile(params.client_id);
// Returns: { client_name, industry, lead_processing: {...}, notification_contacts: {...}, etc. }
```

---

## Architecture Notes

### Lead Flow (Current)
```text
Form → MCP (dual-write) → Airtable → N8N (qualification) → Email Sequences
```

### Client-Agnostic Design
- All MCPs use `client_id` to load client-specific configuration
- Band conversions are configurable per client via `client-profile.json`
- No hardcoded client logic in MCPs

### Error Handling
- All MCPs return structured responses: `{ success: true/false, data: {...}, error: {...} }`
- Errors are logged to MCP server logs
- N8N workflows handle retries and error notifications

### Testing
- Test MCPs locally: `node _platform/mcps/{mcp-name}.js`
- Test via MCP server: Use Postman or curl with API key

---

## Documentation

- **Lead Flow**: `company/docs/LEAD_INTAKE_AND_AIRTABLE_INDEX.md` (directive: setup-dual-write-airtable-lead-intake)
- **Client Onboarding**: `foundation/directives/setup-client-onboarding.md`
- **N8N Workflows**: `_platform/n8n/` (in-use JSONs; see README there)
- **OGEVU runtime**: `foundation/directives/00-ogevu.md`

---

**Last Updated**: 2026-01-30
**Total MCPs**: 31 + 1 utility library
