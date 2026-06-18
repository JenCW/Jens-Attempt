# Initiation research (Differentiation Research — pass 1)

This folder is the **index** for the three **company research modules** under **`business-os/sales/research/`** (used
for branded+flow GTM / differentiation work; runners still write under **`clients/{client_id}/`** when passed a
`client_id` slug — use an internal slug or a real client per directive).

| Order | Module (repo path) | Typical JSON output (when runner used) |
| ----- | ------------------ | --------------------------------------- |
| 1 | `business-os/sales/research/marketing-research/` | `clients/{id}/research/initiation/marketing-research.json` |
| 2 | `business-os/sales/research/niche-research/` | `clients/{id}/research/initiation/niche-research.json` |
| 3 | `business-os/sales/research/competitive-analysis/` | `clients/{id}/research/initiation/competitive-analysis.json` |

**Also in research (same stage / adjacent):**

- **`business-os/sales/research/`** (parent) — umbrella `research.json` pattern — `clients/{id}/research/research.json`
- **`business-os/sales/research/icp/`** — ICP segment lock — `clients/{id}/research/icp.json`
- **`business-os/sales/target-list/`** — prospect list — `clients/{id}/target-list/`

Run order for a full initiation pass: **marketing-research → niche-research → competitive-analysis**, then **icp**
and **target-list** as your directive requires.

**Node (executor):** from repo root, each module exposes `runner.js` `run({ client_id, query, projectRoot })`.

**All three in order:**

```bash
node business-os/sales/research/initiation/run-all.js test-client "initiation scope"
```

**Single module:**

```bash
node -e "require('./business-os/sales/research/marketing-research/runner').run({client_id:'test-client',query:'init'}).then(console.log)"
```

Replace `marketing-research` with `niche-research` or `competitive-analysis` for the other artifacts.
