# Factory artifacts — why JSON sometimes (and usually not)

**Scope:** **Company operations factory** (`client-delivery/factory/` — historical name). Default breadcrumbs →
**`hub/outputs/company/`**. **Per–builder-client** delivery artifacts live under **`clients/{client_id}/`** per
directive.

## Short answer

**You do not ship “packaged JSON” for every milestone.** JSON appears **only** where a module uses a **machine
eval/refine** loop (deterministic schema → pass/fail). Everything else can be **Markdown**, **folders of files**,
**PDFs**, **Figma links**, **live Airtable rows**, or **repo/site code** — whatever the skill locks as “done.”

## When JSON *is* appropriate

+ **Hardened runners** with `eval.js` / `refine.js` that must compare structure programmatically.
+ **Examples in this repo today:** initiation research stubs (`marketing-research.json`, `niche-research.json`,
  `competitive-analysis.json`), umbrella `research.json`, ICP output, target-list structured exports — because the
  **runner contract** is “same inputs → same JSON shape.”

That pattern exists so automation can **prove** shape, not because clients “eat JSON.”

## When JSON is *not* required

+ **Onboarding, brand, web narrative, sign-offs, runbooks** → prefer **`.md`**, **directories**, or **links to
  source of truth** (e.g. Airtable).
+ **Design tokens** → can be `.md` + CSS variables in the site repo, or a small config file **when the build
  pipeline** needs it — not because the milestone manifest said JSON.

## How to read `milestones/manifest.json`

+ **`outputs`** — **default breadcrumb** (suggested path / filename). **Not** a mandate that the file is JSON.
+ **`artifact_kind`**
  + **`machine_json`** — JSON (or structured) output expected for **eval-gated** factory code.
  + **`flexible`** — human/system artifacts; format is whatever the **skill + directive** define.

If a milestone is still **`planned`**, treat `outputs` as a **placeholder** until the skill hardens.

## Rule of thumb

If there is **no** `runner` + `eval` enforcing a schema, **do not** force JSON “for consistency.” Consistency lives
in the **skill contract** and **directive**, not in the file extension.
