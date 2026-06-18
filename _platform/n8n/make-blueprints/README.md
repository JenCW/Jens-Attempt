# Make.com Blueprints — Daily Video Posting

Per-platform Make.com scenarios that bridge the `daily-video-post` MCP to
each social platform. There are 5 scenarios, one per platform, all the same
shape:

```
[Webhook] → [Platform Module] → [Webhook Response]
```

## Setup is manual, not blueprint-imported

Make's blueprint export format is brittle across regions and module versions.
Rather than ship potentially-broken JSON, the setup is a click-by-click spec.

**Setup doc Jen follows:** `_platform/mcps/daily-video-post-make-setup.md`

That doc walks through building each scenario by hand — ~2 minutes per
platform, ~10 minutes total. Includes exact field mappings and the platform
modules to pick.

## Webhook contract

### Payload sent BY the MCP TO each Make webhook

```json
{
  "platform": "linkedin",
  "video_url": "https://...",
  "caption": "the caption text",
  "youtube_title": "...",          // youtube only
  "youtube_description": "...",    // youtube only
  "posted_at": "2026-05-04T07:30:00.000Z"
}
```

### Response Make returns to the MCP

```json
{ "ok": true, "post_id": "...", "post_url": "https://..." }
```

The "Webhook response" module at the end of each scenario is configured to
populate `post_id` and `post_url` from the platform module's output. The MCP
records these to Airtable so Hub can show "Posted ✓" with a live link.

## Why Make is the canonical posting backend

- Eliminates LinkedIn/YouTube/Meta/TikTok developer-portal work (Make has the
  apps already registered and approved)
- Free tier (1,000 ops/mo) covers ~150 ops/mo for daily 5-platform posting
- Each platform module's "Allow" screen is the only consent click required —
  ~30 sec per platform, ~2.5 min total

## Where the wiring lives in code

- `_platform/mcps/daily-video-post.js` — `postViaMakeHook(platform, args)`
  routes through Make when the matching `MAKE_<PLATFORM>_HOOK` env var is set
- Native API code in the same file is retained as fallback for any platform
  whose Make webhook is unset (e.g. during incremental rollout)
