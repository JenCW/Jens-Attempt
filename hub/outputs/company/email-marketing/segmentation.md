# Segmentation Rules Tied to CRM

**Client:** Coastal Ridge Custom Homes
**Date:** 2026-04-12

## Segments
| Segment | Rule | Treatment |
|---------|------|-----------|
| Hot prospects | Score 70+ in Airtable | Skip welcome sequence — Marcus calls directly |
| Warm — lot owners | Score 40–69 + "has lot" tag | Welcome sequence + lot-owner content track |
| Warm — exploring | Score 40–69, no lot | Welcome sequence + education track |
| Cold | Score <40 | Monthly newsletter only |
| Past clients | Status = "completed project" | ClientPulse program (separate) |

## Sync
Airtable lead status → n8n → Mailchimp tag update. Runs every 6 hours.
