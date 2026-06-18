# Load Email Templates Into Netlify Identity

The client portal includes branded email templates for Netlify Identity. After you deploy the site, point Identity at these template paths so the emails use the correct domain and branding.

## 1. Deploy the portal

Make sure the portal is deployed so the template URLs are live, e.g.:

- `https://portal.brandedandflow.com/email-templates/invitation.html`
- `https://portal.brandedandflow.com/email-templates/confirmation.html`
- etc.

## 2. Open Identity email settings

1. Go to **Netlify** → your client portal site (**brandedflowclientportal**).
2. **Identity** → **Settings and usage** (or **Emails**).
3. Under **Emails**, you’ll see:
   - Outgoing email address
   - **Invitation template**
   - **Confirmation template**
   - **Recovery template**
   - **Email change template**

## 3. Set the template path for each type

For each template, use **“Custom template”** (or “Template path”) and set the path to the file on your site.

Use your **production domain** (e.g. `https://portal.brandedandflow.com`) as the base. The paths are:

| Email type      | Path (relative to site)   | Full URL example |
|-----------------|---------------------------|------------------------------------------|
| Invitation      | `/email-templates/invitation.html`   | `https://portal.brandedandflow.com/email-templates/invitation.html` |
| Confirmation    | `/email-templates/confirmation.html` | `https://portal.brandedandflow.com/email-templates/confirmation.html` |
| Recovery        | `/email-templates/recovery.html`     | `https://portal.brandedandflow.com/email-templates/recovery.html`     |
| Email change    | `/email-templates/email-change.html` | `https://portal.brandedandflow.com/email-templates/email-change.html` |

In Netlify’s UI you may enter either:

- The **path**: `/email-templates/invitation.html`  
  or  
- The **full URL**: `https://portal.brandedandflow.com/email-templates/invitation.html`  

(Use whichever Netlify accepts; path is usually enough.)

## 4. Set subject lines (optional)

In the same Identity > Emails section you can set the subject for each email, for example:

- **Invitation:** `You're invited to the branded+flow client portal`
- **Confirmation:** `Confirm your client portal email`
- **Recovery:** `Reset your branded+flow client portal password`
- **Email change:** `Confirm your new email address`

## 5. Save

Save the Identity/Emails settings. New emails (invites, confirmations, recovery, email change) will use these templates.

## Template variables (do not remove)

The templates use Netlify/GoTrue variables. Leave them exactly as written in the HTML files:

- `{{ .ConfirmationURL }}` – link to accept invite / confirm / reset
- `{{ .SiteURL }}` – your site URL
- `{{ .Email }}` – user’s email (recovery, email-change)
- `{{ .NewEmail }}` – new email (email-change only)

If you edit the files, keep these variables intact so the links and text work correctly.

## Files in the repo

- `public/email-templates/invitation.html`
- `public/email-templates/confirmation.html`
- `public/email-templates/recovery.html`
- `public/email-templates/email-change.html`

They follow the branded+flow brand (colors, tone). After deploy, loading them in Netlify Identity is done by setting the paths (or URLs) above in the Identity email settings.
