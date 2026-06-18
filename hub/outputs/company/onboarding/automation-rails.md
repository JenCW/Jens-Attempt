# Automation Rails — MCP/n8n/env Verified

**Client:** Coastal Ridge Custom Homes
**Date:** 2026-04-12

## Status: PASS

## Verified
- MCP server: `https://brandedflow.onrender.com` — reachable, auth token set
- n8n instance: `https://n8n-automation-r6iy.onrender.com` — credential for this client added
- Airtable base ID: `appDUMMY123456` — field map confirmed
- AIRTABLE_API_KEY: set in Netlify env for client website
- Contact form → Airtable dual-write: tested, records appearing

## Secrets
No secrets stored in repo. All tokens in Netlify + n8n credential store.
