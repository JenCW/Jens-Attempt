# 🚨 CRITICAL: Netlify Deployment Verification

## Current Git Status

**Latest Commit:** Check with `git log -1`
**Branch:** `main`
**All changes ARE committed and pushed**

## The Problem

Netlify is deploying an OLD version of the site, missing:
- ✅ CTA changes ("Get My Quote")
- ✅ Date range updates (January 2026)
- ✅ Calculator improvements

## IMMEDIATE FIX STEPS

### Step 1: Verify Netlify is Building from Correct Commit

1. Go to **Netlify Dashboard** → **Deploys**
2. Check the **latest deploy** - what commit SHA is it building from?
3. Compare to your latest commit: `git log -1 --format="%H"`

**If commit SHAs don't match:**
- Netlify is building from wrong commit
- Go to **Site Settings** → **Build & Deploy** → **Deploy Context**
- Make sure it's set to **Production branch: main**

### Step 2: Clear Netlify Cache and Force Rebuild

1. Go to **Site Settings** → **Build & Deploy** → **Build settings**
2. Click **"Clear cache and deploy site"**
3. This will force a fresh build from the latest commit

### Step 3: Verify Base Directory

**CRITICAL:** Netlify MUST be configured with:
- **Base directory:** `clients/enzo-mortgages/04_website`
- **Build command:** `npx next build`
- **Publish directory:** `.next` (or leave empty for Next.js plugin)

**If base directory is wrong:**
- Netlify builds from root → gets wrong files → deploys old version
- Fix in **Site Settings** → **Build & Deploy** → **Build settings**

### Step 4: Check Build Logs

1. Go to **Deploys** → Click latest deploy
2. Check **Build log** for:
   - ✅ Build succeeded
   - ✅ Correct commit SHA
   - ✅ No errors
3. If build failed → Netlify serves last successful deploy (old version)

### Step 5: Manual Trigger (Nuclear Option)

If nothing works:

1. **Netlify Dashboard** → **Deploys**
2. Click **"Trigger deploy"** → **"Deploy site"**
3. Select **"Clear cache and deploy site"**
4. Wait for build to complete
5. Check the deployed site

## Verification Commands

Run these locally to verify what SHOULD be deployed:

```bash
# Check latest commit
git log -1

# Verify CTA is correct
git show HEAD:clients/enzo-mortgages/04_website/app/components/Header.tsx | grep "Get My Quote"

# Verify date handling
git show HEAD:clients/enzo-mortgages/04_website/app/components/LiveRates.tsx | grep -i "january\|2026"

# Check calculator changes
git show HEAD:clients/enzo-mortgages/04_website/app/components/InvestorCalculator.tsx | grep -i "lead capture\|api/rates"
```

## Common Issues

1. **Wrong Base Directory** → Netlify builds from root → wrong files
2. **Cached Build** → Netlify uses old `.next` folder → old version
3. **Build Failure** → Netlify serves last successful deploy → old version
4. **Wrong Branch** → Netlify builds from wrong branch → old code
5. **Commit Not Pushed** → Local changes not in remote → old version

## If Still Not Working

1. Check Netlify build logs for errors
2. Verify environment variables are set correctly
3. Check if there's a build timeout
4. Try deploying via Netlify CLI:
   ```bash
   cd clients/enzo-mortgages/04_website
   netlify deploy --build --prod
   ```
