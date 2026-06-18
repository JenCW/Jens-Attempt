# YouTube Data API — Access Request (ready to submit)

**Goal:** publish branded+Flow's own videos (the daily "AI at 50" series) to our own **YouTube channel** (`@brandedandflow`) from our tool, server-side.
**Cost:** free. OAuth + a quota review, no payment.
**Hard prerequisite:** a published privacy policy URL on brandedandflow.com (`/privacy`). Google's OAuth consent screen verification requires it.

---

## One-time setup (Jen does the logins; I prep every answer)
1. **console.cloud.google.com** → create / select a project.
2. Enable **YouTube Data API v3**.
3. **OAuth consent screen** → External → fill app name, support email (`info@brandedandflow.com`), and **Privacy Policy URL** `https://www.brandedandflow.com/privacy` + Authorized domain `brandedandflow.com`.
4. Create **OAuth client ID** (Web app) → add redirect URI for the marketing-agent-api.
5. Scope needed: `https://www.googleapis.com/auth/youtube.upload` (and `youtube` for status reads).
6. Submit for **verification** (required because upload is a sensitive scope).

---

## Verification answers (paste)

**What the app does:**
> We upload our **own** marketing videos to our **own** YouTube channel (branded+Flow). Videos are recorded by the founder, captioned by our tool, approved by the founder, then uploaded. No third-party data is accessed.

**Scope justification:**
- `youtube.upload` — upload our own approved videos to our own channel.
- `youtube` (read) — confirm upload status and set title/description.

**Data use:** First-party content only. No member/third-party personal data collected or shared.

---

## Notes
- YouTube already appears partly wired in `_platform/mcps/daily-video-post.js` (transcript/OAuth). This formalizes upload access.
- Daily upload quota is generous for one channel (~6 uploads/day); not a constraint at our cadence.

## After approval
- Store refresh token in Render env group; connector uploads approved videos.
