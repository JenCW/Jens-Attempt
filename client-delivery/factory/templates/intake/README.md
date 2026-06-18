# Client Website Form Intake — API Handler Template

**What this is:** A copy-paste boilerplate for the form-submission endpoint that lives on **a client's deployed website**. When a homeowner (or anyone) submits a form on the client's site — contact form, referral inquiry, project inquiry, lead magnet download — this code receives the POST and forwards it to the MCP server, which writes the submission into the client's Airtable base.

**Two transports:**

- `route.ts` — Next.js API route. Used when the client's website is built on Next.js (e.g. `website-nextjs` template).
- `netlify-function.js` — Netlify Function. Used when the client's website is a static-HTML site (e.g. `website-static` template).
- `shared-route.ts` — shared helper imported by `route.ts`.

**Not to be confused with** branded+Flow's intake questionnaire (the discovery form a new builder fills out before signing) — that lives in the hub and is unrelated to this template.

## Installation

For a Next.js client site, copy `route.ts` into the client's website source:

```bash
cp client-delivery/factory/templates/intake/route.ts clients/{client-slug}/app/api/lead/intake/route.ts
```

For a static client site, copy `netlify-function.js` into the client's Netlify functions folder:

```bash
cp client-delivery/factory/templates/intake/netlify-function.js clients/{client-slug}/netlify/functions/lead-intake.js
```

## Required Environment Variables

```bash
# MCP Server (required)
MCP_SERVER_URL=https://brandedflow.onrender.com
MCP_API_KEY=your-mcp-api-key

# Client ID (optional - auto-detected from path if not set)
CLIENT_ID=client-slug
```

Set these in your Netlify dashboard or `.env.local` file.

## Payload Contract

### Unified Format (Preferred)

```json
{
  "source": "contact_form",
  "lead_type": "inquiry",
  "payload": {
    "email": "john@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "phone": "555-123-4567",
    "message": "I need help with...",
    "projectType": "full-infrastructure",
    "budget": "9.5k-25k",
    "timeline": "30-days",
    "source": "/contact",
    "utm_source": "",
    "utm_medium": "",
    "utm_campaign": ""
  }
}
```

For L.5 qualification: include `projectType`, `budget`, `timeline`, `source` (page URL).

### Legacy Flat Format (Supported)

```json
{
  "email": "john@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "555-123-4567",
  "source": "website",
  "leadType": "inquiry"
}
```

## Source Values

| Source | Description |
|--------|-------------|
| `contact_form` | Main contact page form |
| `lead_magnet` | Lead magnet download |
| `exit_intent` | Exit intent popup |
| `landing_page` | Landing page form |
| `calculator` | Calculator/tool form |
| `website` | Generic website form |

## Lead Type Values

| Lead Type | Description |
|-----------|-------------|
| `inquiry` | General inquiry |
| `lead_magnet_download` | Downloaded a lead magnet |
| `rate_quote` | Rate quote request |
| `pre_approval` | Pre-approval request |
| `consultation` | Consultation request |
| `opt_in` | Newsletter/email opt-in |

## Response

### Success

```json
{
  "success": true,
  "master_record_id": "rec...",
  "client_record_id": "rec..."
}
```

### Error

```json
{
  "success": false,
  "error": "Error message"
}
```

## Frontend Usage Example

```typescript
const response = await fetch('/api/lead/intake', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    source: 'contact_form',
    lead_type: 'inquiry',
    payload: {
      email: formData.email,
      firstName: formData.firstName,
      lastName: formData.lastName,
      phone: formData.phone,
      message: formData.message
    }
  })
});

const result = await response.json();
if (result.success) {
  // Show success message
} else {
  // Handle error
}
```

## Features

- **Dual-write**: Writes to both master Airtable base and client-specific base
- **UTM tracking**: Captures UTM parameters from URL or payload
- **Legacy support**: Accepts flat payloads for backward compatibility
- **CORS enabled**: Works with cross-origin requests
- **Auto client detection**: Detects client_id from path if not in env

## Related

- `client-delivery/factory/templates/website-nextjs/` — Next.js client website template (where `route.ts` ends up)
- `client-delivery/factory/templates/website-static/` — static HTML client website template (where `netlify-function.js` ends up)
- The MCP server at `https://brandedflow.onrender.com` handles the actual Airtable dual-write — this template just forwards form payloads there.
