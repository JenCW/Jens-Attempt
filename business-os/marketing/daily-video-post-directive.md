# Directive: Daily Video Posting — "AI at 50" Series

**Status:** active
**Owner:** Jennifer Cortez-Walters
**Workspace:** `business-os/marketing/`
**Inherits from:** `_platform/foundation/operating-contract.md` and `business-os/marketing/directive.md`
**Scope:** Personal brand content distribution. Day 1–50 of "AI at 50 — getting my first client at 50" video series, plus any future daily-video routine that uses the same pipe.

---

## Purpose

Take one phone-shot vertical video per day and post it to LinkedIn, YouTube, Instagram, Facebook, and TikTok at algorithm-optimal times — with platform-tuned captions in Jen's voice, surfaced through Hub for one-tap approval. LinkedIn is the priority channel.

---

## Inputs

- A video file (vertical 9:16 preferred, recorded on iPhone)
- The day number (1–50)
- A short description of what's in the video (1–3 sentences from Jen, captured by the iOS Shortcut)

---

## Accounts (canonical)

All posting targets the **branded+Flow business accounts**, handle `@brandedandflow` everywhere:

| Platform  | Account                                  | Handle           |
|-----------|------------------------------------------|------------------|
| LinkedIn  | branded+Flow **Company Page** (ID `111549260`) | `@brandedandflow` |
| Instagram | branded+Flow Business account            | `@brandedandflow` |
| YouTube   | branded+Flow channel                     | `@brandedandflow` |
| Facebook  | branded+Flow Page                        | `@brandedandflow` |
| TikTok    | branded+Flow account                     | `@brandedandflow` |

LinkedIn URN format will be `urn:li:organization:111549260` (NOT `urn:li:person:{id}`) since this targets the company page. The MCP env var name `LINKEDIN_PERSON_URN` is historical — it accepts any author URN.

## Posting backend (canonical)

**Decision (2026-06-17, Jen): direct platform APIs — no Make.com, no n8n posting layer.**
There is no Make.com account (the earlier "created 2026-05-03" note was never true — removed). Posting runs server-side from the marketing-agent-api on its existing Render cron, so it works whether or not Jen's computer is on.

Per-platform plan and status:

| Platform | Method | Status / gate |
|---|---|---|
| LinkedIn (company page `urn:li:organization:111549260`) | Community Management API (`w_organization_social`) | Blocked: app request button greyed until a **privacy policy URL** is live on the site. App `233770273` currently has Share on LinkedIn (personal) + Sign In only. |
| Facebook + Instagram (Business) | Meta Graph API (one Meta app) | Needs Meta app review + business verification — also requires the privacy policy URL. |
| YouTube | YouTube Data API (OAuth) | Needs Google OAuth consent screen — also requires the privacy policy URL. |
| X / Twitter | **Browser automation** (browser-harness), not API | API write is paywalled (~$200/mo) — declined. Posts via logged-in session / Browser Use cloud browser. |
| TikTok | Manual until Content Posting API audit clears | Unchanged. |

**Shared blocker:** LinkedIn, Meta, and YouTube all require a published privacy policy on brandedandflow.com. A `/privacy` page is written (`marketing-site/app/privacy/page.tsx`) and goes live with the next site deploy; the three API requests submit once it's live. See `linkedin-cma-access-request.md`, `meta-graph-access-request.md`, `youtube-api-access-request.md`.

**Interim until APIs approve:** approved posts go out via browser-harness (X) or manual posting from drafts (LinkedIn/Meta), always behind Jen's approval gate. Nothing publishes without her yes.

---

## Outputs

- One Airtable row in **Daily Video Posts** with all 5 captions drafted, awaiting approval
- After approval: 5 scheduled posts at the times defined below
- After posting: the row updated with post URLs and timestamps per platform
- For TikTok (until app review clears): a "manual post required" notification with caption and video URL pre-staged

---

## Steps

1. **iPhone trigger** — Jen runs the "Post Today" iOS Shortcut. It uploads the video to a public URL and POSTs `{ video_url, day_number, video_description }` to the n8n webhook.
2. **Draft** — n8n calls `daily-video-post` MCP with `action="draft"`. MCP calls Claude with the platform-specific caption rules, parses 5 captions, writes to Airtable with status=pending_approval.
3. **Approval** — Hub displays the row in the Daily Posts approval card. Jen reads, edits if needed, taps approve. Hub calls `daily-video-post` with `action="approve"` + any edited captions. MCP sets `Status=approved` and computes `<Platform> Scheduled At` for each platform.
4. **Cron post** — n8n cron (every 15 min) queries Airtable for rows where `<Platform> Status=scheduled` AND `<Platform> Scheduled At <= now()`. For each match, calls `daily-video-post` with `action="post", platform=<name>`.
5. **Post + record** — MCP calls the platform API, updates Airtable with result (`posted` + URL, or `error` + reason, or `manual_required` for TikTok pre-review).

---

## Schedule (US Pacific)

| Platform  | Cadence       | Time     | Priority |
|-----------|---------------|----------|----------|
| LinkedIn  | Mon–Fri       | 7:30am   | 1 (primary) |
| Facebook  | Daily         | 1:00pm   | 4 |
| YouTube   | Daily         | 5:00pm   | 2 |
| Instagram | Daily         | 7:00pm   | 3 |
| TikTok    | Daily (manual)| 7:00pm   | 5 |

If a video is uploaded after a slot has passed for the day, it rolls to the next valid slot for that platform.

---

## Guardrails

- **Never auto-post without Jen's approval.** Drafts always land in pending_approval. The cron only acts on `approved`.
- **Never re-post the same record twice to the same platform.** The poster checks `<Platform> Status` and skips if `posted`.
- **Don't fabricate captions when Claude fails.** If the API call errors, return error and leave the row in `pending_approval` — do not write placeholder captions.
- **Don't post if creds are missing.** Return graceful error so n8n can alert Jen, but never attempt with empty tokens.
- **TikTok stays manual** until the Content Posting API app review clears. Do not attempt posts that will visibly fail in Jen's feed.
- **No bonus edits.** This MCP only touches `Daily Video Posts`. It does not modify other tables, the company website, or the marketing-agent system.

---

## Tools / Scripts

- **MCP**: `_platform/mcps/daily-video-post.js`
- **iOS Shortcut**: `_platform/mcps/daily-video-post-ios-shortcut.md` (install instructions for Jen)
- **Setup helper**: `_platform/mcps/daily-video-post-setup.md` (OAuth + env-var checklist)
- **n8n workflow**: `_platform/n8n/daily-video-post.workflow.json` (to be built — webhook in, cron post out)
- **Airtable table**: `Daily Video Posts` in master base `appYXzdeB0MUlwqFN`
- **Hub UI**: approval card in `hub/app/src/components/daily-posts/` (to be built)

---

## Error Handling

- **Claude failure** → MCP returns `{ ok: false, error }`, n8n alerts Jen by email, no Airtable row created. Jen retries by re-running the Shortcut.
- **Airtable write failure** → MCP returns captions inline so they're not lost; n8n logs and alerts.
- **Platform post failure** → row updated with `<Platform> Status=error` and the error message. Cron retries up to 3 times across 1 hour, then stops and alerts.
- **Token expired** (LinkedIn/Meta long-lived tokens, ~60 days) → MCP returns clear error; setup doc explains how to refresh.
- **TikTok manual_required** → n8n sends Jen a notification (Hub + email) with the caption pre-formatted to copy-paste, and the video URL.

---

## Required env vars (populated during one-time OAuth setup)

```text
ANTHROPIC_API_KEY                 # already set
AIRTABLE_API_KEY                  # already set
AIRTABLE_MASTER_BASE_ID           # appYXzdeB0MUlwqFN (default)
AIRTABLE_DAILY_POSTS_TABLE_ID     # "Daily Video Posts" or table id

LINKEDIN_ACCESS_TOKEN             # 60-day token from OAuth
LINKEDIN_PERSON_URN               # urn:li:person:xxxxx — returned at OAuth

YOUTUBE_REFRESH_TOKEN             # never expires unless revoked
YOUTUBE_CLIENT_ID                 # from Google Cloud OAuth client
YOUTUBE_CLIENT_SECRET             # from Google Cloud OAuth client

META_PAGE_ACCESS_TOKEN            # long-lived (60 days), shared between FB Page + IG
META_PAGE_ID                      # FB Page ID
META_IG_USER_ID                   # IG Business User ID (linked to that Page)

TIKTOK_ACCESS_TOKEN               # populated after app review clears
TIKTOK_OPEN_ID                    # populated after app review clears
```

---

## Learnings

- **2026-05-03** — TikTok Content Posting API requires app review (2-4 weeks). MVP ships with TikTok in manual-notification mode. Replace `postToTikTok` body once approval lands.
- **2026-05-03** — Instagram and Facebook share one Meta Graph token (`META_PAGE_ACCESS_TOKEN`). One OAuth dance covers both.
- **2026-05-03** — Social-platform handle verification cannot be done from agent environment (all 5 return 403). OAuth setup itself surfaces the real account names — wrong handles self-correct at first login.
