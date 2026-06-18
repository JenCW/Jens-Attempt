# Calculator Debugging Guide

## Quick Debugging Steps

### 1. Check Browser Console for Errors
1. Open your website (enzomortgages.com)
2. Press `F12` or right-click → "Inspect"
3. Go to the **Console** tab
4. Look for **RED ERRORS**
5. Copy any errors you see

**Common errors to look for:**
- `RefinanceLeadCalculator is not defined`
- `calculateSavings is not a function`
- `Cannot read property 'setState' of undefined`
- Any TypeScript/JavaScript errors

### 2. Test the Calculator Locally
Run the site locally to see if it works:

```bash
cd clients/enzo-mortgages/04_website
npx next dev -p 3000
```

Then visit: `http://localhost:3000`

**Does it work locally?**
- ✅ YES → Problem is in Netlify deployment
- ❌ NO → Problem is in the code

### 3. Check if Component is Rendering
1. Open your website
2. Right-click on the calculator section
3. Choose "Inspect Element"
4. Look for the calculator HTML structure

**Look for:**
- `<section>` with "Are You Overpaying On Your Mortgage?"
- Input fields for "Current Loan Balance" and "Current Interest Rate"
- Button with "Show Me My Savings"

**If you don't see these:**
- Component isn't rendering (deployment/build issue)

### 4. Test Button Click
1. Fill in the calculator:
   - Loan Balance: `500000`
   - Current Rate: `7.5`
2. Click "Show Me My Savings"
3. Watch the browser console (F12 → Console)
4. Check if anything happens

**What should happen:**
- Console shows no errors
- Page changes to show "You Could Save $X/Month"
- Form appears for name/email/phone

**What might be wrong:**
- Button is disabled (check disabled state)
- JavaScript error occurs
- Nothing happens (onClick not firing)

### 5. Check Button Disabled State
The button is disabled if:
- Loan balance is empty
- Current rate is empty
- Either field is not a valid number

**To test:**
1. Enter `500000` in Loan Balance
2. Enter `7.5` in Current Rate
3. Button should NOT be grayed out
4. Button should be clickable

**If button stays disabled:**
- Check that inputs are valid numbers
- Check browser console for errors

### 6. Check Network Requests
1. Open browser DevTools (F12)
2. Go to **Network** tab
3. Filter by "Fetch/XHR"
4. Click the calculator button
5. Look for requests to `/api/lead/intake` or `/api/rates`

**What to check:**
- Are API requests being made?
- Do they return errors (red status codes)?
- What's the response?

### 7. Check Netlify Build Logs
1. Go to Netlify dashboard
2. Click on your site (enzomortgages.com)
3. Go to **Deploys** tab
4. Click on the latest deploy
5. Check the build logs

**Look for:**
- Build errors
- TypeScript errors
- Missing dependencies
- Component import errors

### 8. Test Different Scenarios

**Test 1: Basic Calculation**
- Loan Balance: `500000`
- Current Rate: `7.5`
- Expected: Should calculate savings

**Test 2: Edge Cases**
- Loan Balance: `100000` (small)
- Current Rate: `3.0` (low)
- Expected: Should still work

**Test 3: Invalid Input**
- Loan Balance: `abc` (letters)
- Current Rate: `7.5`
- Expected: Button should be disabled

### 9. Verify Environment Variables (for Airtable)
If the calculator works but Airtable doesn't:

1. Go to Netlify Dashboard
2. Site Settings → Environment Variables
3. Verify these are set:
   - `AIRTABLE_API_KEY`
   - `AIRTABLE_BASE_ID`
   - `AIRTABLE_TABLE_NAME` (optional, defaults to "Leads")

**Test Airtable:**
1. Fill out the calculator
2. Submit the lead capture form
3. Check your Airtable base
4. Verify the lead was created

### 10. Common Issues & Solutions

**Issue: Button doesn't work**
- Check browser console for errors
- Verify inputs are valid numbers
- Check if button is disabled

**Issue: "Cannot read property..." errors**
- Component might not be loaded
- Check if dynamic import is working
- Check build logs for errors

**Issue: Nothing happens when clicking**
- Check if `calculateSavings` function exists
- Check browser console for errors
- Verify component is mounted

**Issue: Calculation shows NaN or 0**
- Check if inputs are valid numbers
- Check if API rates are loading
- Check browser console for errors

**Issue: Airtable not saving**
- Verify environment variables are set
- Check Netlify function logs
- Verify API endpoint is working

## What to Report Back

Please provide:
1. ✅ **Browser console errors** (copy/paste any red errors)
2. ✅ **Does it work locally?** (YES/NO)
3. ✅ **Can you see the calculator?** (YES/NO - describe what you see)
4. ✅ **What happens when you click the button?** (nothing, error, page changes, etc.)
5. ✅ **Netlify build logs** (any errors in latest deploy?)
6. ✅ **Network requests** (are API calls being made? any errors?)

This will help identify the exact issue!
