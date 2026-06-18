# Basic Package — Instrumentation Spec

**Client:** Coastal Ridge Custom Homes
**Date:** 2026-04-12

## Package: SiteSignal Basic

## Instrumentation
- Input: Web form (mobile-optimized) — superintendent submits daily notes
- Distribution: n8n workflow → email to trade-specific groups
- Storage: Airtable `tblSITENOTES`
- Dashboard: 30-day rolling readout (see dashboard-handoff.md)

## Trade groups set up
| Trade | Email group |
|-------|------------|
| Framing | framing@[dummy].com |
| Plumbing | plumbing@[dummy].com |
| Electrical | electrical@[dummy].com |
| HVAC | hvac@[dummy].com |
| Finish carpentry | finish@[dummy].com |

## Go-live: tested with David Cho (lead super) — PASS
