# Skill — Comms (Receptionist)

**Version:** 1.0.0
**Last updated:** 2026-06-11

---

## Procedure: live-system audit (read-only)

1. Run unit tests first: `node --test business-os/comms/scripts/audit-checks.test.js` — all pass before any live call.
2. Run the audit: `node business-os/comms/scripts/audit-receptionist-live.js`.
3. The script loads creds from `_platform/mcp-server/.env` (root `.env` first, mcp-server overrides). If a key is missing or rejected by the vendor, that is a FINDING (report it), not a fixable error — never write `.env`, never ask Jen for key values (they live in Render env group `BrandedFlow_Environment_Group`).
4. Read the report it writes to `outputs/<date>-receptionist-audit.md`. Spot-check 2 findings against the raw API responses before presenting.
5. Present the report to Jen with FAILs first. Each FAIL becomes a candidate fix-spec; Jen rules on each.

## Output format

Markdown report:

    # receptionist live audit — <ISO date>
    Zero mutations performed. Sources: live Twilio/Retell/n8n/Cal.com/MCP/Hub APIs.

    | # | check | result | evidence |
    |---|-------|--------|----------|
    | 1 | <check name> | PASS / FAIL / SKIP (reason) | <one-line fact, no secrets> |

    ## FAIL details
    ### <check name>
    - expected: …
    - actual: …
    - candidate fix-spec: <one line>

## Known failure modes

- Vendor key missing/401: mark SKIP with reason, keep going — partial audit beats no audit. Validator checks every SKIP has a reason naming the env var (name only, never value).
- Retell returns multiple agents named alike: bind findings to agent_id, never to display name.
- `list-calls` empty: not a FAIL of the pipeline — mark INFO "no recent calls to trace" and flag that the end-to-end trace needs Jen's live test call instead.
- Docs vs live disagreement: live wins. Report what the API said, note the doc that disagrees.
