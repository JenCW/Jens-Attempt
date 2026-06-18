# Setup: Daily Video Posting

One-time setup checklist. Total time: ~30-40 minutes. You only do this once.

You'll need to be logged into each platform on your phone or laptop before starting.

---

## Step 1 — Airtable (5 min, no clicks needed from you)

I'll create the `Daily Video Posts` table in your master base (`appYXzdeB0MUlwqFN`) with these fields:

- Day Number (Number)
- Video URL (URL)
- Video Description (Long text)
- Status (Single select: pending_approval, approved, partially_posted, completed)
- Drafted At (Date)
- Approved At (Date)
- LinkedIn Caption / Instagram Caption / YouTube Title / YouTube Description / Facebook Caption / TikTok Caption (Long text)
- For each platform: `<Platform> Status` (single select), `<Platform> Scheduled At` (date), `<Platform> Posted At` (date), `<Platform> Post URL` (URL), `<Platform> Post ID` (text), `<Platform> Notes` (long text)

Done programmatically — no action from you.

---

## Step 2 — LinkedIn OAuth (10–15 min, **priority**)

LinkedIn is your most important channel. Posting to the **branded+Flow Company Page** (`@brandedandflow`), not your personal profile.

**Prerequisite:** you must be a **Super Admin** of the branded+Flow Company Page on LinkedIn. (Open the page → click "Admin tools" → confirm. If you set the page up, you already are.)

1. Go to https://www.linkedin.com/developers/apps and sign in
2. Click **Create app**
   - App name: `branded+Flow Daily Posting`
   - **LinkedIn Page**: select the **branded+Flow** company page (this links the app to the page so it can post on its behalf)
   - Privacy policy URL: `https://www.brandedandflow.com/privacy`
   - App logo: upload any 100x100 image
3. In the app, go to **Products** tab → request:
   - **Share on LinkedIn** (covers basic share)
   - **Sign In with LinkedIn using OpenID Connect**
   - **Community Management API** — *required for company-page video posting*. Approval is usually instant for verified pages.
4. Go to **Auth** tab → copy:
   - Client ID → I'll need this
   - Client Secret → I'll need this
   - Required scopes: `w_organization_social`, `r_organization_social`, `rw_organization_admin`
5. Add redirect URL: `https://brandedflow.onrender.com/oauth/linkedin/callback`
6. Once Community Management API is approved, tell me. I send you a one-click Authorize link. You click Allow on the screen that asks "Allow branded+Flow Daily Posting to manage your company page." Done.

After this lands, `LINKEDIN_ACCESS_TOKEN` and `LINKEDIN_AUTHOR_URN` (= `urn:li:organization:{your-page-id}`) are populated automatically.

---

## Step 3 — YouTube OAuth (10 min)

1. Go to https://console.cloud.google.com/ and sign in with the Google account that owns the YouTube channel
2. Create a new project: `branded-flow-daily-posting`
3. Enable APIs: search "YouTube Data API v3" → Enable
4. Go to **OAuth consent screen**:
   - User type: **External**
   - App name: `branded+Flow Daily Posting`
   - User support email: your email
   - Add yourself as a test user (Test users tab)
   - Scopes: add `https://www.googleapis.com/auth/youtube.upload`
5. Go to **Credentials** → Create Credentials → OAuth client ID
   - Type: **Web application**
   - Authorized redirect URIs: `https://brandedflow.onrender.com/oauth/youtube/callback`
6. Copy Client ID + Client Secret → tell me both
7. I'll send you a one-click Authorize link. You click Allow. Done.

After this lands, `YOUTUBE_REFRESH_TOKEN`, `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET` are populated.

---

## Step 4 — Facebook + Instagram (one OAuth, both platforms — 15 min)

Meta lets us post to both your FB Page AND your IG Business account with a single setup.

**Prerequisite check:**
- Do you have a **Facebook Page** for branded+Flow (not just a personal profile)? If no → create one at facebook.com/pages/create (5 min, free).
- Is your Instagram a **Business or Creator account**? Open IG → Settings → Account → if you see "Switch to Professional account" you're on personal, switch it (free, 2 min).
- Is your IG **linked to that FB Page**? Open IG → Settings → Account Center → Accounts → make sure FB Page is connected.

If all three are yes, continue:

1. Go to https://developers.facebook.com/apps and sign in
2. Create app:
   - Use case: **Other**
   - Type: **Business**
   - Name: `branded+Flow Daily Posting`
3. In the app, add products:
   - **Facebook Login for Business**
   - **Instagram Graph API**
4. Settings → Basic → copy App ID + App Secret → tell me both
5. Add redirect URI: `https://brandedflow.onrender.com/oauth/meta/callback`
6. I'll send you the one-click Authorize link. You click Allow on the page that asks for permissions to your FB Page + IG account.
7. I'll exchange the short-lived token for a 60-day long-lived token automatically.

After this lands, `META_PAGE_ACCESS_TOKEN`, `META_PAGE_ID`, `META_IG_USER_ID` are populated.

**Token refresh reminder:** Long-lived Meta tokens last ~60 days. I'll add a reminder to Hub at day 50 to re-authorize. Takes 30 seconds.

---

## Step 5 — TikTok (deferred 2-4 weeks)

TikTok's Content Posting API requires app review before you can post via API. Until then, your TikTok caption auto-drafts and Hub pings you with a "tap to post manually" notification at 7pm PT — 10 seconds of your time per day.

When you're ready (or in parallel with the others, your call):

1. Go to https://developers.tiktok.com/ and sign in with the TikTok account
2. Manage apps → Create app
3. Add the **Content Posting API** product → **Direct Post** scope
4. Submit for review (typical wait: 2-4 weeks)
5. Once approved, hand me the credentials. I swap the manual flow for native posting in ~10 min.

---

## Step 6 — n8n webhook + cron (built by me)

Once the env vars above are populated, I'll wire up:
- **Webhook in**: receives the iOS Shortcut payload, calls the MCP draft action
- **Cron every 15 min**: checks Airtable for due posts, calls the MCP post action per platform
- **Daily token-health check**: pings each platform's `/me` endpoint, alerts if any token is dying

No action from you.

---

## What you do, in order

1. Read this doc
2. Tell me when you're ready to start the OAuth round
3. We do it in one sitting (~30 min):
   - You open developer console for each platform
   - I walk you through screen-by-screen
   - You hand me Client ID / Secret as we go
   - You click "Allow" on each authorize page
4. We test post a single video (could be a 3-second test clip) end-to-end
5. Tomorrow, you film day 5 like normal and the routine takes over

That's it. No daily setup work after this — just film, tap, approve.
