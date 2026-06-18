# Skill: page-copy

## Purpose
Writes website page copy for a client following branded+Flow brand rules, copy-rules.md, and the client's specific positioning.

## When to use
- When a client website page needs copy written or rewritten
- When a new page is being added to a client site
- When existing copy fails a brand-audit check and needs a revision

## Inputs
- Page type: Home / About / Services / Process / Portfolio / Contact / Custom
- Client intake notes from `clients/[client-slug]/01_intake/`
- Client brand notes from `clients/[client-slug]/02_brand/`
- branded+Flow copy rules from `context/copy-rules.md` (required)
- Any reference copy: competitor pages, client's old site, notes from discovery call
- Target audience (from ICP or client brief)

## Steps
1. Load copy rules and client brand/intake notes
2. Identify page goal: what should the visitor do or believe after reading this page?
3. Map page sections based on page type (e.g., Home: hero → problem → solution → proof → CTA)
4. Write H1 — clear, specific, speaks directly to the client's buyer (custom home builder's ideal customer)
5. Write each section in sequence:
   - Short paragraphs (3-4 sentences max)
   - Active voice throughout
   - Specific over generic (name what they build, who they serve, how it works)
6. Write CTAs — one primary per section, low-friction language
7. Run self-check against copy rules: no buzzwords, no passive voice, no filler
8. Note any sections where client must supply specific proof (project names, stats, testimonials)

## Output format
Markdown file saved to `clients/[client-slug]/03_website/copy/[page-name].md`:
- Page sections as H2 headings
- Copy under each section
- CTA text noted separately
- "NEEDS CLIENT INPUT" callouts where specific proof is required

## Rules
- Never change H1 copy without Jennifer's explicit approval
- Do not invent client-specific claims (awards, years in business, project count) — use placeholders
- Copy is a draft — Jennifer reviews before it goes into the site
- Page copy must pass brand-audit before being committed to the codebase
