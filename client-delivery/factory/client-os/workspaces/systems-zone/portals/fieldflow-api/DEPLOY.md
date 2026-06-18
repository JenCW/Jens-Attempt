# FieldFlow deploy guide

Order of operations for first deploy. Backend → Frontend → n8n → Verify.

## 0. Pre-requisites (one-time setup)

**Accounts needed:**
- Neon Postgres ✓ already have (we reuse the existing `neondb`)
- Render ✓ already have (we add a new `fieldflow-api` service)
- Netlify ✓ already have (we add a new `fieldflow` site with Identity enabled)
- Anthropic ✓ already have
- Twilio ✓ already have
- Resend ✓ already have
- Airtable ✓ already have
- **Bunny.net** — NEW (sign up → create Storage Zone named `fieldflow` → create Pull Zone pointing at it → copy API key + CDN URL)
- **Sentry** — optional; if skipping, leave `SENTRY_DSN` empty and errors still log to stdout

---

## 1. Database

Reuses the existing Neon `neondb` — table names don't collide with proposals-app.

```bash
cd portals/fieldflow-api
npm install --legacy-peer-deps
cp .env.example .env
# Edit .env — fill FIELDFLOW_DATABASE_URL (same as DATABASE_URL from proposals-app)
node db/migrate.js
# then seed test builder + project + trades
TEST_PHONE=+1YOURPHONE TEST_EMAIL=jen@brandedandflow.com node db/seed.js
```

You should see `✓ Seed complete` with the Test House project UUID.

---

## 2. Backend to Render

1. In Render: **New Web Service** → connect repo → root directory = `portals/fieldflow-api`
2. Render picks up `render.yaml` — leaves the service name, runtime, build/start commands correct.
3. Attach the env group `BrandedFlow_Environment_Group`.
4. Add the **new** env vars listed in the chat handoff (Bunny, FIELDFLOW_*).
5. Deploy. Health: `https://fieldflow-api.onrender.com/health` should return `{ ok: true }`.

---

## 3. Frontend to Netlify

1. In Netlify: **Add new site** → import from Git → base directory = `portals/fieldflow-app`
2. `netlify.toml` handles build/publish.
3. Add environment var `VITE_API_URL=https://fieldflow-api.onrender.com`.
4. Enable **Identity** in Site configuration → Identity.
5. Under Identity → Registration: set to **Invite only**.
6. Invite Jen's email (jen@brandedandflow.com) so she can sign in on first test.
7. Custom domain: `fieldflow.brandedandflow.com` (optional; Netlify subdomain works for v1 test).
8. Copy the Identity JWT secret (Site configuration → Identity → Advanced) → add to Render env group as `NETLIFY_JWT_SECRET`.

---

## 4. n8n workflows

See `N8N_WORKFLOWS.md`. Build the 3 workflows. Grab the webhook URL for
`fieldflow-dispatch-fanout` and add to Render env group as `FIELDFLOW_N8N_WEBHOOK_URL_DISPATCH`.

---

## 5. Verification (on your phone)

**On iPhone Safari:**
1. Open `https://<netlify-url>` → Landing page loads
2. Tap Share → "Add to Home Screen" → the icon installs
3. Tap the home-screen icon → full-screen app launches → tap "Sign in"
4. Sign in (Netlify Identity) → redirects to `/super` → you see Test House
5. Tap Test House → New Note → take a photo → type a note → Get AI suggestion
6. Review suggestion (one of the dummy trades pre-selected) → Send
7. Your own phone receives SMS (Twilio) and email (Resend)
8. Tap the SMS link → no-login confirm page → "Got it" → see green confirmation
9. Return to app → dispatch history shows the green dot

**On Android Chrome:**
- Same flow. Install prompt appears in the Chrome menu.

**Homeowner side:**
- Open `https://<netlify-url>/home/<project-id>` in another browser
- Sign in with the same invited email
- See the project page with the photo you uploaded

**2-hr alert:**
- Leave a dispatch with no confirm for > 2 hours (or manually adjust `sent_at` in DB)
- Trigger `POST /cron/check-no-confirm-2hr` with the cron key → email arrives
