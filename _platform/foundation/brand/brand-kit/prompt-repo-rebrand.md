# Prompt — Re-brand the Repo to the New Guidelines

*Drop this into a coding LLM/agent (Claude Code, Cursor, etc.) pointed at the `brandedflow-v2` repo. It updates colors, fonts, and the wordmark to the new brand. Read `brand-kit/brand-guidelines.html` first.*

> ⚠️ **Report-first, don't break builds.** This is a visual rebrand, not a rename. Do NOT touch code identifiers, component names, service names, or env vars. Propose a change list, get Jen's OK, then apply in small commits and re-run each app's build.

---
========================== PASTE FROM HERE ==========================

You are updating the visual brand of the `brandedflow-v2` repo to a new guideline. The source of truth is `brand-kit/brand-guidelines.html`. Work report-first: produce a change plan, then apply in small, build-verified commits. Do not rename code identifiers, components, services, or env vars — colors, fonts, and wordmark styling only.

### The new brand

**Typography**
- Display + body: **Poppins** (already installed in the repo — keep it). Weights 300–800.
- The wordmark **branded+Flow**: "branded" = Poppins **Light (300)**, the "+" = **teal accent**, "Flow" = Poppins **Bold (700)**, no space. Find the existing `.wordmark` / `.t-plus` styles and align them to this.
- Labels / eyebrows / buttons: **JetBrains Mono** (already installed) — keep, all-caps, ~0.18em tracking.

**Color — replace the current near-black + teal system with the new ink-navy + teal + amber system:**

| Old (current in code) | New | Role |
|---|---|---|
| `#0E0E0E`, `#141414` (bg) | `#0E1C2E` (ink navy) | Primary dark background |
| `#1C1C1A`, `#242422` (elevated/soft) | `#16304A` | Panels / elevated surfaces |
| `#0A0A0A` (footer) | `#0A1422` | Footer |
| `#21B9B2` (teal) | `#12B5A6` | Primary teal accent (the "+", links, icons) |
| `#1CA19E` (teal hover) | `#0E8C82` | Teal hover / teal-on-light text |
| `#2BE9D9` (teal bright) | keep `#2BE9D9` | Bright teal for gradients |
| `#80F2E8` (teal light) | keep `#80F2E8` | Light teal / glow |
| `#094856` (teal deep) | keep `#094856` | Gradient endpoint |
| *(none — new)* | `#F4A14A` (amber) | **NEW** energy accent — CTAs, key stats, highlights |
| *(none — new)* | `#EF6B5E` (coral) | **NEW** alerts only, sparing |
| white-opacity text scale on dark | keep as-is | Text on dark |
| *(light surfaces)* | text `#1E2A38`, muted `#667C8C`, line `#D8E2E8` | Text on light |

### Files to touch (from a repo scan — verify before editing)

- `marketing-site/tailwind.config.ts` — color tokens + font families
- `marketing-site/app/globals.css` — CSS variables, `.wordmark`/`.t-plus`, `.btn-primary`/`.btn-ghost`, gradients
- `marketing-site/app/layout.tsx` — Poppins/JetBrains font config (already correct; confirm weights 300 + 700 are loaded for the wordmark)
- `hub/app/tailwind.config.js` + `hub/app/src/index.css`
- `hub/marketing-agent/src/index.css`
- `business-os/sales/proposals-app/app/tailwind.config.js` + `app/src/index.css`
- `client-delivery/factory/client-os/workspaces/portal/client-portal-app/tailwind.config.js`
- `client-delivery/factory/client-os/workspaces/systems-zone/portals/fieldflow-app/tailwind.config.js`
- Logo: `_platform/foundation/brand/DESIGN SPEC/assets/logo.png` (flag for redesign to the new wordmark; do not auto-generate)
- Favicons/PWA icons: `hub/app/public/icon-512.png`, `icon-maskable.png`, `hub/marketing-agent/public/favicon.svg`, `.../fieldflow-app/public/favicon.svg` (flag for regeneration once the new logo exists)

### Add the +mark utility
Create one shared utility/class so the wordmark and signature terms render consistently: `lower-light + teal "+" + UPPER-bold`. Reuse it; do not hand-roll per page.

### Steps
1. **Scan & report:** list every file with a brand color hex or font-family, and every place the wordmark is rendered. Output a change plan (old → new) for Jen's approval before editing.
2. Update Tailwind tokens + CSS variables to the new palette. Add `amber` and `coral` tokens.
3. Align the wordmark/`+` styles to the new spec; add the +mark utility.
4. **Per app, rebuild and eyeball** (marketing-site, hub/app, proposals-app, portals). Fix contrast regressions (navy is lighter than the old near-black — check text/teal contrast).
5. Commit in small steps (`fix/brand-<area>`), one app per commit.

### Verify before done
- Every old hex above is gone (grep for `0E0E0E`, `141414`, `21B9B2`, etc.).
- Wordmark: "branded" light, "+" teal `#12B5A6`, "Flow" bold — on light AND dark.
- Amber appears on primary CTAs / key numbers; coral only on alerts.
- All apps build clean; no contrast regressions.
- No code identifier, component, service, or env var was renamed.

========================== PASTE TO HERE ==========================
