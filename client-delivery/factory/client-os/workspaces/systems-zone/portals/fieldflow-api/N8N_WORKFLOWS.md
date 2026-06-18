# FieldFlow n8n workflows

Three workflows live on `https://n8n-automation-r6iy.onrender.com`. Build once, publish, never touch.

All three use existing credentials: Twilio, Resend, Postgres (FieldFlow), Airtable.

---

## 1. `fieldflow-dispatch-fanout`

**Trigger:** Webhook (POST)
**Webhook path:** `/webhook/fieldflow-dispatch`
**Env var it fills:** `FIELDFLOW_N8N_WEBHOOK_URL_DISPATCH`

**Incoming payload:**
```json
{
  "dispatch_id": "uuid",
  "project_id": "uuid",
  "project_name": "Test House",
  "message": "Framer: move the kitchen window 6 inches left per CO-14.",
  "urgency": "today" | "this_week" | "fyi",
  "recipients": [
    {
      "recipient_id": "uuid",
      "trade_name": "Acme Framing",
      "phone": "+15555551234",
      "email": "acme@example.com",
      "confirm_url": "https://fieldflow.brandedandflow.com/t/abc123..."
    }
  ]
}
```

**Node chain:**
1. **Webhook** — `POST /webhook/fieldflow-dispatch`, no auth (URL is the secret; rotate if leaked)
2. **Split In Batches** — iterate over `recipients`
3. **Twilio** — Send SMS (skip if `phone` is empty)
   - To: `{{ $json.phone }}`
   - Body: `{{ $json.trade_name }} — ${{ $('Webhook').item.json.project_name }}:\n{{ $('Webhook').item.json.message }}\n\nTap to confirm: {{ $json.confirm_url }}`
4. **Postgres** — mark delivery_status (after Twilio success):
   `UPDATE dispatch_recipients SET delivery_status='sent', delivered_at=now(), delivery_attempts=delivery_attempts+1 WHERE id = $1`
5. **Resend (HTTP Request)** — Send email (skip if `email` is empty)
   - POST `https://api.resend.com/emails`
   - Header: `Authorization: Bearer {{ $env.RESEND_API_KEY }}`
   - Body JSON:
     ```json
     {
       "from": "jen@brandedandflow.com",
       "to": "{{ $json.email }}",
       "subject": "{{ $('Webhook').item.json.project_name }} — from the super",
       "html": "<body style='font-family:system-ui;padding:40px 20px'><p>Hi {{ $json.trade_name }},</p><p>{{ $('Webhook').item.json.message }}</p><p><a href='{{ $json.confirm_url }}' style='display:inline-block;padding:14px 28px;background:#1C1C1A;color:#fff;border-radius:999px;text-decoration:none'>Got it / Can't do it</a></p></body>"
     }
     ```
6. **Error branch** — on Twilio or Resend failure, Postgres:
   `UPDATE dispatch_recipients SET delivery_status='failed' WHERE id = $1`

**Expected runtime:** 1–3 seconds per recipient.

---

## 2. `fieldflow-trades-sync`

**Trigger:** Cron — every 5 minutes

**Purpose:** Pull trades from the Airtable master base into Postgres `trades_cache`. Airtable is the one writer; Postgres is a read-through copy.

**Node chain:**
1. **Cron** — every 5 minutes
2. **Airtable** — list records from base `appYXzdeB0MUlwqFN`, table `Trades` (adjust table name to whatever Jen created; if missing, create one with fields: Name, Contact Name, Phone, Email, Category, Builder Slug)
3. **Postgres** — for each record, upsert:
   ```sql
   INSERT INTO trades_cache (
     airtable_record_id, builder_id, name, contact_name, phone, email, trade_category, last_synced_at
   ) VALUES (
     $1,
     (SELECT id FROM builders WHERE slug = $2),
     $3, $4, $5, $6, $7, now()
   )
   ON CONFLICT (airtable_record_id) DO UPDATE SET
     name = EXCLUDED.name,
     contact_name = EXCLUDED.contact_name,
     phone = EXCLUDED.phone,
     email = EXCLUDED.email,
     trade_category = EXCLUDED.trade_category,
     last_synced_at = now();
   ```

**Failure mode:** trades added in Airtable won't appear for up to 5 minutes. Known. Acceptable for v1.

---

## 3. `fieldflow-2hr-alert`

**Trigger:** Cron — every 10 minutes

**Purpose:** Call the FieldFlow API's no-confirm cron endpoint. The API handles logic + email; n8n just fires the webhook on schedule.

**Node chain:**
1. **Cron** — every 10 minutes
2. **HTTP Request** — POST `https://fieldflow-api.onrender.com/cron/check-no-confirm-2hr`
   - Header: `X-Cron-Key: {{ $env.FIELDFLOW_CRON_KEY }}`
   - Body: `{}`

**Response:** `{ ok: true, alerts_sent: <n> }` — log the count; no retries needed.

---

## Env vars n8n needs

Already in the Render env group for n8n:
- `AIRTABLE_PERSONAL_ACCESS_TOKEN`
- Twilio: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`
- `RESEND_API_KEY`

New for FieldFlow (add to n8n's env group or workflow creds):
- `FIELDFLOW_DATABASE_URL` (same as API's)
- `FIELDFLOW_CRON_KEY` (pick a random 32-char string; also added to API env)

---

## Build order

1. Build `fieldflow-trades-sync` first. Seed a few trades in Airtable. Verify they land in `trades_cache`.
2. Build `fieldflow-dispatch-fanout` second. Fire a curl-based test payload. Verify your own phone + email receive the message with a working confirm link.
3. Build `fieldflow-2hr-alert` last. Harmless until there are real dispatches; can test with synthetic data.
