# Client Portal — Netlify Identity Setup (Step-by-Step)

The client portal login uses **Netlify Identity**. It only works if Identity is enabled on the **correct Netlify site** and you invite users from **that** site.

---

## Important: Which Site?

- **Client portal** lives on **Netlify**, not Vercel.
- The portal code expects Identity to be at: **`https://brandedflowclientportal.netlify.app`**
- So you must use the **Netlify** dashboard (app.netlify.com) and the site named **brandedflowclientportal** (or whatever your actual Netlify site name is).

If you see "awesome-brandedflow.vercel.app" or a Vercel dashboard, that’s a **different project**. For the client portal login, use **Netlify** only.

---

## 1. Open the Right Place

1. Go to **https://app.netlify.com**
2. Log in.
3. In the list of sites, find the one that hosts the **client portal**.
   - Its URL is probably **brandedflowclientportal.netlify.app** (or your custom domain **portal.brandedandflow.com** points to this site).
4. **Click that site** (don’t open a different project on Vercel or elsewhere).

---

## 2. Enable Identity (If It’s Not On Yet)

1. In the **left sidebar** for that site, click **“Identity”**.
2. If you see **“Enable Identity”**, click it and wait for it to turn on.
3. If you already see **“Invite users”** or **“Settings and usage”**, Identity is already enabled — go to step 3.

---

## 3. Invite Users (From Netlify, Not Vercel)

1. Still in **Identity** for the **Netlify** site.
2. Click **“Invite users”** (top of the Identity area).
3. Enter the email you want to use to log in, e.g. **jen@brandedandflow.com** or **jennifercortez-walters@gmail.com**.
4. Click **Send**.
5. The user will get an **email from Netlify** (subject like “You've been invited to…”).
6. They must **click the link in that email** and **set a password**.
7. Until they do that, they are “Invited” but **cannot log in**.

So: **“Invited” = invitation sent; they still have to accept and set a password.**

---

## 4. Resend Invite If They Never Got In

If someone was invited a long time ago and never set a password:

1. In Netlify → **Identity** for the client portal site.
2. Find the user in the list (e.g. “Jenni Cortez-Walters”).
3. Use the **⋯** (three dots) next to their name.
4. Choose **“Resend invite”** (or similar).
5. They get a new email; they must click the link and set a password.

If there’s no “Resend invite”, you can delete the user and **Invite users** again with the same email.

---

## 5. Registration Settings (Recommended)

1. In Identity, go to **“Settings and usage”** (or **“Registration”**).
2. Set **Registration** to **“Invite only”** so random people can’t sign up.
3. Save.

---

## 6. Why “Failed to load settings from …” Happens

The portal’s login widget loads its config from your **Netlify** site URL (e.g. `https://brandedflowclientportal.netlify.app`).  

You see **“Failed to load settings from https://brandedflowclientportal.netlify.app”** when:

1. **Identity is not enabled** on that exact Netlify site, or  
2. You’re looking at a **different** site in Netlify (wrong site), or  
3. The site URL in code doesn’t match the real Netlify site (see below).

**Fix:**  
- Use **Netlify** (not Vercel).  
- Open the site that actually serves **portal.brandedandflow.com** / **brandedflowclientportal.netlify.app**.  
- Enable Identity on that site and invite users from there.

---

## 7. If Your Netlify Site URL Is Different

The portal code uses this URL for Identity:

- **`https://brandedflowclientportal.netlify.app`**  
  (see `company/client-portal/src/lib/netlifyAuth.js`).

If your real Netlify site has a **different** URL (e.g. `something-else.netlify.app`), then either:

**Option A – Rename the site in Netlify**  
- Site settings → Change site name to **brandedflowclientportal** so the URL becomes `brandedflowclientportal.netlify.app`.

**Option B – Tell the app which URL to use**  
- When building the portal (e.g. in Netlify’s build settings or in `.env`), set:
  - **VITE_NETLIFY_IDENTITY_URL** = `https://your-actual-site-name.netlify.app`
- Redeploy the portal so the login widget uses that URL.

---

## 8. Quick Checklist

- [ ] I’m in **Netlify** (app.netlify.com), not Vercel.
- [ ] I opened the **site** that hosts the client portal (brandedflowclientportal or the one for portal.brandedandflow.com).
- [ ] **Identity** is **enabled** for that site.
- [ ] I clicked **“Invite users”** and sent an invite to my email.
- [ ] I (or the user) received the **Netlify** invitation email.
- [ ] I clicked the link in the email and **set a password**.
- [ ] I went to **portal.brandedandflow.com** and logged in with that email and password.

---

## Summary

- **Client portal login = Netlify Identity** on the **Netlify** site that serves the portal.
- “Invited” means the invite was sent; the user **must** open the Netlify email, click the link, and set a password to be able to log in.
- If you’ve never completed that step, use **Resend invite** (or re-invite) from the **Netlify** Identity tab for the **client portal** site.

If you tell me:  
1) Your exact Netlify site name, and  
2) Whether you see “Enable Identity” or “Invite users” when you open Identity for that site,  
I can give you the next exact click-by-click steps.
