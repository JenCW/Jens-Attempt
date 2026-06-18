# n8n / MCP Wiring Verified

**Client:** Coastal Ridge Custom Homes
**Date:** 2026-04-12

## Status: PASS

## Workflows verified
| Workflow | Trigger | Status |
|----------|---------|--------|
| Lead intake → Airtable | Contact form submit | PASS |
| Lead score → Mailchimp tag | Airtable field update | PASS |
| Hot lead → Slack + SMS | Score threshold crossed | PASS |
| Consultation booked → Airtable update | Calendly webhook | PASS |
| 90-day no-engage → Cold | Scheduled nightly check | PASS |

## MCP calls verified
- `send-email-notification`: tested, confirmed delivery
- `dual-write-lead-to-airtable`: tested, both destinations written
- `send-sms-notification`: tested, Marcus received SMS
