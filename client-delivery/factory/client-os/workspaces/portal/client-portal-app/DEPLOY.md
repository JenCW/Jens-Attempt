# Quick Deployment Guide - Client Portal

## 🚀 Deploy to Netlify (2 options)

### Option 1: Netlify Dashboard (Easiest)
1. Go to https://app.netlify.com
2. Click "Add new site" → "Import an existing project"
3. Choose your Git provider and select `brandedflow` repo
4. Configure:
   - **Base directory:** `company/client-portal`
   - **Build command:** `npm run build`
   - **Publish directory:** `company/client-portal/dist`
5. Add environment variables (see below)
6. Click "Deploy site"

### Option 2: Netlify CLI
```bash
cd company/client-portal
netlify login
netlify init
netlify deploy --prod
```

## 🔐 Required Environment Variables (Set in Netlify)

```text
# MCP Server (required for client data)
VITE_MCP_SERVER_URL=https://brandedflow.onrender.com
VITE_MCP_API_KEY=your_mcp_api_key

# Netlify Identity (enable in Site settings → Identity)
# No env vars needed - Identity is built into Netlify

# Optional: Cloudinary for file uploads
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_preset

# Optional: For local dev, point Identity to your Netlify site
VITE_NETLIFY_SITE_URL=https://portal.brandedandflow.com
```

## 🔑 Enable Netlify Identity (Required)

1. In Netlify: **Site settings** → **Identity** → **Enable Identity**
2. **Registration:** Invite only (recommended) or allow signups
3. **External providers:** Optional (Google, GitHub)

## 🧪 Test Locally First

```bash
cd company/client-portal
npm install
npm run dev  # Opens http://localhost:5173
npm run build  # Verify build works
```

For local auth testing, run `netlify dev` so Identity connects to your Netlify site.

## 🌐 Custom Domain (After Deploy)

1. In Netlify: Site settings → Domain management
2. Add custom domain: `portal.brandedandflow.com` (or portal.brandedflow.com)
3. Follow DNS instructions
4. SSL auto-provisions in ~30 seconds

## ✅ Success Checklist
- [ ] Site deployed to Netlify
- [ ] Netlify Identity enabled
- [ ] MCP env vars set (VITE_MCP_SERVER_URL, VITE_MCP_API_KEY)
- [ ] Custom domain configured (optional)
- [ ] Portal accessible and login works
