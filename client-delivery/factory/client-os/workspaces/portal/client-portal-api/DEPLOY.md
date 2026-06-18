# Client Portal API — Render Deployment Guide

## Prerequisites

1. Render account with access to brandedflow organization
2. MCP server API key
3. Netlify Identity JWT secret (from Netlify dashboard)

## Step 1: Create Web Service on Render

1. Go to https://dashboard.render.com
2. Click **New +** → **Web Service**
3. Connect to GitHub repository: `jennifercortez-walters/brandedflow`
4. Configure service:
   - **Name:** `brandedflow-client-portal-api`
   - **Region:** Oregon (US West)
   - **Branch:** `main`
   - **Root Directory:** `systems/client-portal-api`
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Starter (or Free)

## Step 2: Environment Variables

Add these environment variables in Render dashboard:

```bash
# Required
NETLIFY_JWT_SECRET=<from-netlify-dashboard>
MCP_API_KEYS=<your-mcp-api-key>

# Optional (defaults shown)
PORT=4002
MCP_SERVER_URL=https://brandedflow.onrender.com
```

### Getting Netlify JWT Secret

1. Go to Netlify dashboard → Site settings → Identity
2. Click **Enable Identity** if not enabled
3. Go to **Settings and usage** → scroll to **JWT secret**
4. Copy the secret and add to Render env vars

## Step 3: Deploy

1. Click **Create Web Service**
2. Wait for build and deploy to complete
3. Note the service URL: `https://brandedflow-client-portal-api.onrender.com`

## Step 4: Test Health Check

```bash
curl https://brandedflow-client-portal-api.onrender.com/health
```

Expected response:
```json
{
  "ok": true,
  "service": "brandedflow-client-portal-api",
  "version": "0.1.0",
  "mcp": "https://brandedflow.onrender.com",
  "auth": "configured"
}
```

## Step 5: Update Client Portal Frontend

1. Go to Netlify dashboard → Site settings → Environment variables
2. Add or update:
```text
   VITE_CLIENT_PORTAL_API_URL=https://brandedflow-client-portal-api.onrender.com
   ```
3. Redeploy the client portal frontend

## Step 6: Test Authentication Flow

1. Open client portal in browser
2. Log in with Netlify Identity
3. Navigate to a page that calls the API (e.g., dashboard)
4. Check browser console for any errors
5. Verify data loads correctly

## Monitoring

- **Logs:** Render dashboard → Service → Logs
- **Metrics:** Render dashboard → Service → Metrics
- **Health:** `GET /health` endpoint

## Troubleshooting

### "Invalid token" error
- Check that `NETLIFY_JWT_SECRET` matches Netlify dashboard
- Verify JWT token is being sent in Authorization header
- Check token hasn't expired (Netlify Identity tokens expire after 1 hour)

### "No client_id found in token"
- User metadata must include `client_id`
- Update user in Netlify Identity dashboard
- Add `client_id` to `app_metadata` or `user_metadata`

### "MCP_API_KEY not configured"
- Check that `MCP_API_KEYS` is set in Render env vars
- Verify key is valid and not expired

### 500 errors on API calls
- Check Render logs for detailed error messages
- Verify MCP server is running: `curl https://brandedflow.onrender.com/health`
- Check MCP automations exist (list-clients, get-client, etc.)

## Related Services

- **MCP Server:** `https://brandedflow.onrender.com`
- **Hub API:** `https://brandedflow-hub-api.onrender.com`
- **Client Portal Frontend:** Netlify (portal.brandedflow.com)

## Security Notes

- Backend API validates JWT tokens from Netlify Identity
- All data access is scoped to `client_id` from JWT
- Clients cannot access other clients' data
- MCP API keys are kept server-side only
- Frontend never gets direct MCP access