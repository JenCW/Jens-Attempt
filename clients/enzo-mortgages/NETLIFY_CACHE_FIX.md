# Netlify Cache Issue - Force Fresh Deploy

If the site is showing old content, try these steps:

## Option 1: Clear Netlify Build Cache (Recommended)

1. Go to Netlify Dashboard → Site Settings → Build & Deploy → Build settings
2. Click "Clear cache and deploy site"
3. This will force a fresh build with no cache

## Option 2: Verify Netlify Configuration

Make sure these settings are correct in Netlify Dashboard:

**Base directory:** `clients/enzo-mortgages/04_website`
**Build command:** `npx next build`
**Publish directory:** `.next` (or leave empty - Next.js plugin handles this)
**Node version:** `20`

## Option 3: Trigger Manual Deploy

1. Go to Netlify Dashboard → Deploys
2. Click "Trigger deploy" → "Deploy site"
3. This will rebuild from the latest commit

## Option 4: Check Build Logs

1. Go to Netlify Dashboard → Deploys
2. Click on the latest deploy
3. Check if build succeeded or failed
4. Look for any errors in the build logs

## Common Issues

- **Wrong base directory**: Netlify builds from root instead of `clients/enzo-mortgages/04_website`
- **Cached build**: Old `.next` folder is being reused
- **Build failure**: Build fails silently and serves old deployment
- **Browser cache**: Your browser is caching the old site (try incognito/clear cache)

## Quick Fix Script

If you have Netlify CLI installed:
```bash
netlify deploy --build --prod --dir=clients/enzo-mortgages/04_website
```
