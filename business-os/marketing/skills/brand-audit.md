# Skill: brand-audit

## Purpose
Checks any piece of content or asset against branded+Flow's brand guidelines to flag inconsistencies before publication or delivery.

## When to use
- Before publishing any client-facing content
- When reviewing a draft website page, email, or social post
- When onboarding a new content format or template for the first time
- When something "feels off" and Jennifer wants a structured check

## Inputs
- Content to audit (text, URL, file path, or paste)
- Content type: social post / email / website copy / PDF / presentation / proposal
- Brand guidelines loaded from `foundation/brand/` (required)
- Copy rules from `context/copy-rules.md` (required)

## Steps
1. Load brand guidelines — voice, tone, visual rules, terminology, forbidden words/phrases
2. Load copy rules — sentence structure, formatting, CTA patterns, length norms
3. Parse the content being audited
4. Run voice check: does it sound like branded+Flow? Flag any off-brand phrases
5. Run terminology check: correct service names, no generic agency language
6. Run formatting check: heading hierarchy, paragraph length, CTA placement
7. Run visual/style check if applicable (image alt text, logo usage, color references)
8. Score each dimension: Pass / Flag / Fail
9. Output audit report with specific line-level callouts for anything flagged

## Output format
Markdown audit report saved to `outputs/brand-audit-[slug]-YYYY-MM-DD.md`:
- **Content reviewed**: type and description
- **Voice & tone**: Pass / Flag / Fail + notes
- **Terminology**: Pass / Flag / Fail + notes
- **Formatting**: Pass / Flag / Fail + notes
- **Visual/style** (if applicable): Pass / Flag / Fail + notes
- **Overall**: Approved / Needs revision + top 3 priority fixes

## Rules
- Audit is non-blocking — it surfaces issues, Jennifer decides what to fix
- Never rewrite the content during an audit — flag only, do not alter
- If brand guidelines file is missing or outdated, flag that first before auditing
- A "Flag" means optional improvement; a "Fail" means must fix before publishing
