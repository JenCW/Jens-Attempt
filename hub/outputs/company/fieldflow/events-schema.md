# Event Schema + Naming Convention

**Client:** Coastal Ridge Custom Homes
**Date:** 2026-04-12

## Events
| Event name | Fields | Trigger |
|------------|--------|---------|
| `daily-note` | date, site_id, superintendent, note_text, trades_affected[] | Daily — super submits note |
| `issue-flag` | date, site_id, severity (low/med/high), description, assigned_to | On-demand |
| `milestone-complete` | date, site_id, milestone_name, photos[] | On milestone sign-off |
| `trade-arrival` | date, site_id, trade, contact, expected_duration | On-demand |

## Naming convention
`{event-type}:{site_id}:{YYYY-MM-DD}`
Example: `daily-note:coastal-ridge-lajolla-01:2026-04-12`

## Distribution
Events routed by `trades_affected` field. Trade receives only their relevant events.
