# Make.com — One-Time Setup for Daily Video Posting

Total time: **~10 minutes**. No code, no developer accounts, no money.

Everything happens inside Make.com's UI. Same pattern repeats 5 times (one per platform), each ~2 minutes.

---

## Before you start

- ✅ Make.com account with `jen@brandedandflow.com`
- ✅ Logged in: https://www.make.com
- Have your phone or laptop nearby (you'll click "Allow" on each platform's consent screen)

---

## The pattern (same 5 steps for every platform)

For each scenario you'll do exactly this:

1. **Scenarios** (left sidebar) → **Create a new scenario** (top right)
2. Click the big **+** in the canvas → search **"Webhooks"** → pick **Custom webhook** → click **Add** to create a webhook → name it `daily-video-<platform>` → save → **Copy the webhook URL** (you'll send these to me at the end)
3. Click the **+** to the right of the webhook → search the platform name → pick the action listed below → click **Add** to create a connection → log in to that platform → click **Allow**
4. Map the fields per the table below (drag from the left panel to the right field)
5. Add a final module: **+** → search **Webhooks** → pick **Webhook response** → set body to `{{ "ok": true, "post_id": MODULE_ID.id, "post_url": MODULE_ID.permalink_url }}` (exact field names per platform below)
6. Top-right toggle → **ON** → **Save**

That's it. Repeat 5 times.

---

## 1. LinkedIn (priority — do this first)

- **Module:** LinkedIn Pages → **Create a UGC Post**
- **Account to pick on Allow screen:** branded+Flow Company Page (NOT your personal profile)
- **Field mapping:**
  | Make field | Set to |
  |---|---|
  | Author | Organization → branded+Flow (page id 111549260) |
  | Visibility | PUBLIC |
  | Lifecycle State | PUBLISHED |
  | Comment | `{{1.caption}}` (drag from webhook output) |
  | Media → Status | READY |
  | Media → Media Type | VIDEO |
  | Media → Original URL | `{{1.video_url}}` |
- **Webhook response:** `{ "ok": true, "post_id": "{{2.id}}", "post_url": "https://www.linkedin.com/feed/update/{{2.id}}/" }`

## 2. Instagram

- **Module:** Instagram for Business → **Publish a Photo or Reel**
- **Account to pick on Allow screen:** @brandedandflow (must be Business or Creator account, linked to a FB Page)
- **Field mapping:**
  | Make field | Set to |
  |---|---|
  | Account | @brandedandflow |
  | Post Type | Reel |
  | Video URL | `{{1.video_url}}` |
  | Caption | `{{1.caption}}` |
  | Share to Feed | Yes |
- **Webhook response:** `{ "ok": true, "post_id": "{{2.id}}", "post_url": "https://www.instagram.com/p/{{2.id}}/" }`

## 3. YouTube

- **Module:** YouTube → **Upload a Video**
- **Account to pick on Allow screen:** the Google account that owns the @brandedandflow channel
- **Field mapping:**
  | Make field | Set to |
  |---|---|
  | Title | `{{1.youtube_title}}` |
  | Description | `{{1.youtube_description}}` |
  | Privacy Status | public |
  | Made for Kids | No |
  | Video URL (or "Source URL") | `{{1.video_url}}` |
- **Webhook response:** `{ "ok": true, "post_id": "{{2.id}}", "post_url": "https://www.youtube.com/shorts/{{2.id}}" }`

## 4. Facebook

- **Module:** Facebook Pages → **Create a Post** (or **Upload a Video**)
- **Account to pick on Allow screen:** branded+Flow Page (NOT personal profile)
- **Field mapping:**
  | Make field | Set to |
  |---|---|
  | Page | branded+Flow |
  | Video URL | `{{1.video_url}}` |
  | Description | `{{1.caption}}` |
- **Webhook response:** `{ "ok": true, "post_id": "{{2.id}}", "post_url": "https://www.facebook.com/{{2.id}}" }`

## 5. TikTok

- **Module:** TikTok → **Upload a Video** or **Direct Post a Video**
- **Account to pick on Allow screen:** @brandedandflow (Business or Creator account)
- **Field mapping:**
  | Make field | Set to |
  |---|---|
  | Account | @brandedandflow |
  | Video URL | `{{1.video_url}}` |
  | Description / Caption | `{{1.caption}}` |
  | Privacy Level | Public |
- **Webhook response:** `{ "ok": true, "post_id": "{{2.id}}", "post_url": "https://www.tiktok.com/@brandedandflow/video/{{2.id}}" }`

---

## Send me back

When all 5 are saved + toggled ON, paste this filled in:

```
LINKEDIN:  https://hook.us1.make.com/...
INSTAGRAM: https://hook.us1.make.com/...
YOUTUBE:   https://hook.us1.make.com/...
FACEBOOK:  https://hook.us1.make.com/...
TIKTOK:    https://hook.us1.make.com/...
```

I drop them into Render env vars and posting goes live the same hour.

---

## What happens after

1. Tonight: film → tap **Post Today** iPhone shortcut → 5 captions draft + Hub queue gets 5 cards
2. Tomorrow morning: tap **Approve All** in Hub
3. At each scheduled time (LinkedIn 7:30am PT, FB 1pm, YT 5pm, IG 7pm, TikTok 7pm), the MCP pings Make's webhook for that platform
4. Make posts to the right account using the connection you authorized
5. Hub flips that platform's row to "Posted ✓" with the live link

You never open Make.com again unless something breaks.

---

## If a platform won't let Make connect

Common reason: the account type doesn't allow API posting. Fix per platform:

- **Instagram:** Settings → Account → Switch to Professional (Business or Creator) — free, 2 min
- **Facebook:** must connect via your **Page**, not your personal profile
- **YouTube:** must be on the Google account that owns @brandedandflow
- **TikTok:** Settings → Account → Switch to Business — free, 1 min
- **LinkedIn:** must be Super Admin of Page `111549260` (you are)

---

## Ops budget

Make free tier: 1,000 operations/month.
Daily posting × 5 platforms = ~150 ops/month.
You'll use **15% of free tier**. Big runway.

If you ever need more, Make's "Core" tier is $9/mo for 10,000 ops.
