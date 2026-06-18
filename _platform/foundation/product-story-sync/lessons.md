# Lessons Log — Product Story Sync

Append only. Each entry added by the validator after a run.

---

## 2026-06-17 — founding
**What happened:** `/bootstrap` (served to every external AI tool — Claude.ai web, ChatGPT, n8n, phone agents) was still pitching the retired "individual agents, buy one then add more" model 11 days after the product locked to the 5-pillar bundle (2026-06-06).
**Root cause:** product-truth had a directive (`09`) but no skill, no agent, and nothing in the repo referenced it — an orphan that nothing ran. Worse, `bootstrap-body.md` was never on the directive's watched-files list, so even a working agent would have skipped it. The directive's own "locked truth" was also stale (dated 2026-06-01, "AI employee / Brand → Automate → Nurture").
**Fix applied:** stood up the Product Story Sync workspace (skill + 3 agents); added `bootstrap-body.md` + `BRAND_MESSAGING.md` to the directive's watched list; refreshed the directive's locked truth to the 2026-06-06 5-pillar lock; renamed the directive `09-product-truth-propagation.md` → `09-product-story-sync.md`.
