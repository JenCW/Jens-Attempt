# Identity User Sync to Airtable

When a user signs up and confirms their email via Netlify Identity, their information is synced to the **Portal Users** table in your Airtable **master base** (the same base that’s used for portal lookups).

## Flow

1. User is invited or signs up on the portal.
2. User confirms email (for signup) or accepts invite.
3. Netlify fires the `identity-signup` event.
4. The **identity-signup-background** Netlify function runs.
5. It calls the MCP server automation **upsert-portal-user**.
6. The automation creates or updates a row in **Portal Users** in the master base.

## Airtable base

- **Base:** The Airtable master base (same as used by the portal API and `get-client-id-by-email`).
- **Table:** **Portal Users** (see `systems/client-portal-api/PORTAL_USERS_SCHEMA.md` for fields).
- New signups get a row with: **email**, **name**, **role** (default `client`), **is_active** (true). **client_id** can be left blank and set later in Airtable.

## Netlify env vars (required for sync)

In **Netlify** → your portal site → **Site configuration** → **Environment variables**, add:

- **MCP_SERVER_URL** – e.g. `https://brandedflow.onrender.com`
- **MCP_API_KEYS** – API key used to call the MCP server `/run` endpoint

Without these, the background function cannot call the MCP server and users will not be written to Airtable.

## MCP automation

- **Name:** `upsert-portal-user`
- **Location:** `automations/mcps/upsert-portal-user.js`
- **Params:** `email` (required), `name`, `client_id`, `role`, `is_active`
- **Behavior:** Creates a new Portal Users row or updates an existing one by email.

## Netlify function

- **Name:** `identity-signup-background`
- **Location:** `company/client-portal/functions/identity-signup-background.js`
- **Trigger:** Netlify Identity `identity-signup` (after user confirms email).
- **Runs in background:** Does not block signup; returns 202 and runs async.

## After sync

- You can set **client_id** (and adjust **role**, **is_active**) in the Portal Users table in Airtable.
- The portal uses **Portal Users** + domain mapping to resolve `client_id` for login, so users will only see data for their assigned client once **client_id** is set.
