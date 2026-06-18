# Meta Graph API — Access Request (ready to submit)

**Goal:** publish branded+Flow's own content to our own **Facebook Page** and **Instagram Business account** (`@brandedandflow`) from our marketing tool, server-side.
**Cost:** free. App review + business verification, no payment.
**Hard prerequisite:** a published privacy policy URL on brandedandflow.com (`/privacy` — goes live with next site deploy). Meta will not approve without it.

---

## One-time setup (Jen does the logins; I prep every answer)
1. **developers.facebook.com** → create app → type **Business**.
2. Link the **branded+Flow Facebook Page** and the **Instagram Business account** (IG must be a Business/Creator account connected to the FB Page).
3. Add products: **Facebook Login**, **Instagram Graph API**.
4. Complete **Business Verification** (Meta verifies the legal business — needs business docs).
5. Request these permissions in **App Review**:
   - `pages_manage_posts` — publish to the Facebook Page
   - `pages_read_engagement` — confirm posts / read own Page
   - `instagram_content_publish` — publish to the Instagram Business account
   - `instagram_basic` — read the connected IG account
6. Add the **Privacy Policy URL**: `https://www.brandedandflow.com/privacy`

---

## App Review answers (paste)

**App use case:**
> We publish our **own** organic marketing content to our **own** Facebook Page and Instagram Business account (branded+Flow). Our in-house marketing tool drafts posts, routes each to our founder for manual approval, and on approval publishes to our own accounts. We are not managing third-party pages and not accessing other users' data.

**Why each permission (screencast script for review):**
- `pages_manage_posts` / `instagram_content_publish` — publish approved posts to our own Page/IG.
- `pages_read_engagement` / `instagram_basic` — confirm the post published and read our own account info.

**Data use:** No third-party or member personal data collected, stored, or shared. First-party content only.

**Tokens:** Long-lived Page access token (~60 days) with auto-refresh built into the connector.

---

## After approval
- Store Page + IG tokens (auto-refresh) in Render env group.
- Wire marketing-agent-api `publish` step to post to the FB Page and IG Business account.

## Interim
- Post FB/IG drafts manually from `outputs/ready-to-post-*/` (content already written), behind Jen's approval.
