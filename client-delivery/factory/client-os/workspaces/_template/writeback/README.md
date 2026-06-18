# Writeback (template)

Session-close notes for a workspace. Each entry should be a markdown file with sections:

- `## Deliverable`
- `## Learning`
- `## Signal`

Validate before commit (substitute `<workspace>` and `YYYY-MM-DD-topic`):

```bash
npm run verify:writeback -- client-delivery/factory/workspaces/<workspace>/writeback/YYYY-MM-DD-topic.md
```

**Airtable:** align ServiceTracks / Stages updates with `foundation/schemas/airtable/` and your milestone.

**Hub:** optional operator follow-up via Hub API tasks (see `docs/operating-model-signal-flow.md`).
