# Airtable Field Map + Dual-Write Alignment

**Client:** Coastal Ridge Custom Homes
**Date:** 2026-04-12

## Leads table (`tblLEADS`)
| Field | Type | Source |
|-------|------|--------|
| Name | Text | Contact form |
| Email | Email | Contact form |
| Phone | Phone | Contact form |
| Project type | Single select | Contact form |
| Budget range | Single select | Contact form |
| Lead score | Number | Auto — n8n qualification |
| Status | Single select | Manual / automation |
| Source | Text | UTM param |
| Created | Date | Auto |

## Dual-write
Contact form → API route → Airtable (primary) + BF-Signal memory log (secondary).
No lead written to only one destination. Both must succeed or form shows error.
