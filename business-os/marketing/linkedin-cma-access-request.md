# LinkedIn Community Management API — Access Request (ready to submit)

**Goal:** unlock posting to the **branded+Flow Company Page** (`@brandedandflow`, org URN `urn:li:organization:111549260`) from our own marketing tool.
**App:** branded+Flow Marketing Agent · Client ID `86aa0jmiqgy590` · App ID `233770273` · Company verified ✅
**Cost:** free. This is an access review, not a paid product.

---

## ⚠️ Status note (verified 2026-06-15)
On the app's **Products** tab, the **Community Management API** "Request access" button is currently **greyed out** — LinkedIn isn't letting the request through yet, with no on-page reason. So submission goes one of two ways:

1. **Products tab button** — if/when it enables (developer.linkedin.com → My apps → branded+Flow Marketing Agent → Products → Community Management API → Request access).
2. **Fallback — LinkedIn Developer Support Portal** — open a request to enable Community Management API access for App ID `233770273`. Use the answers below verbatim.

Already approved on the app today: **Share on LinkedIn** (personal-profile posting) + **Sign In with LinkedIn**. Company-page posting is the missing piece.

---

## Answers to use in the form

**Company / app name:** branded+Flow — branded+Flow Marketing Agent

**Primary use case (paste this):**
> We are requesting Community Management API access to publish **our own organic marketing content** to **our own** LinkedIn Company Page (branded+Flow, `urn:li:organization:111549260`). Our in-house marketing tool drafts posts, routes each one to our founder for manual approval, and on approval publishes the approved post to our Company Page. This is first-party content for a single Page we administer — we are **not** managing pages on behalf of third parties, and **not** ingesting or reselling member data.

**Are you managing your own page or clients' pages?** Our own page only (first-party).

**Endpoints / scopes needed:**
- `w_organization_social` — publish posts to our Company Page
- `r_organization_social` — read our own posts (status / confirmation)
- `rw_organization_admin` — read Page admin info to confirm authorship
- Posts API (organization author)

**Posting volume:** Low and human-paced — a handful of approved posts per week. Every post passes a human approval gate before publishing; nothing is auto-generated-and-sent.

**Data handling:** No member data collected, stored, or shared. We post only first-party content we authored to a Page we own.

**Compliance:** All posting respects an explicit human approval step; no automated bulk posting; honors LinkedIn API Terms of Use.

---

## After approval (what gets built)
- Store the org OAuth token + auto-refresh (LinkedIn tokens ~60 days).
- Wire the marketing-agent-api `publish` step to post to `urn:li:organization:111549260` on approval.
- Fires server-side from the existing Render cron — no browser, no laptop.

## Interim until approved
- Post approved drafts to the Company Page **manually** (seconds each — content is already written).
- X/Twitter: free browser posting (no paid API).
