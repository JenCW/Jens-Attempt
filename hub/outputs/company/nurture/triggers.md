# Nurture Triggers — Entry/Exit, CRM Hooks

**Client:** Coastal Ridge Custom Homes
**Date:** 2026-04-12

## Entry triggers
- Form submit (score 40–69): enter Awareness stage
- Manual tag by Marcus in Airtable: override entry to any stage

## Exit triggers
- Consultation booked: exit nurture → Active Prospect in Airtable
- Unsubscribe: exit all sequences immediately
- 90 days no engagement: downgrade to Cold

## CRM hooks (n8n)
- Airtable status change → n8n evaluates → Mailchimp tag update
- Consultation booking via Calendly → n8n → Airtable status update + Slack alert to Marcus
