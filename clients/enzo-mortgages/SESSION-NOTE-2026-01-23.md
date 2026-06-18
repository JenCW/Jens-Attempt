# Enzo Mortgages Website - Current Context

**Last Updated:** January 23, 2026  
**Project:** Enzo Mortgages Website (Next.js)  
**Location:** `clients/enzo-mortgages/04_website/`

---

## 🎯 Current Status

### ✅ Recently Completed
1. **Button Standardization** - All CTAs standardized to 3 types:
   - "Get My Quote" → `/apply`
   - "My Mortgage Options" → calculator
   - "Talk to Enzo" → `/contact` or phone
   - **All files updated** across all pages

2. **Calculator Updates** - Enhanced mortgage calculator:
   - Tab labels updated: "Calculate My Payment", "Buying", "Refinancing"
   - Removed caps on loan/property amounts
   - Down payment changed to dollar amount only (no percentage)
   - Added input fields underneath sliders for exact dollar amounts
   - Added comprehensive disclosures

3. **Application Form Updates**:
   - Goal labels updated: "Becoming a Homeowner", "Primary Investment"

4. **Live Rates Updates**:
   - Date now updates daily regardless of rate changes
   - Daily refresh mechanism added to ensure current rates

### 🔧 In Progress / Pending
1. **Airtable Base Updates** - User needs to update master base (`appYXzdeB0MUlwqFN`) with:
   - "First Name" field
   - "Last Name" field
   - Other fields as needed

2. **MCP Server** - Currently running on port 3001, needs restart after Airtable base update

3. **Testing** - All buttons need to be tested to ensure they work correctly

---

## 🔑 Key Configuration Files

### Environment Variables
**Location:** `clients/enzo-mortgages/04_website/.env.local`
- `MCP_SERVER_URL` - MCP server endpoint (default: `https://brandedflow.onrender.com`)
- `MCP_API_KEY` - API key for MCP server (default: `enzo-key-123`)
- `AIRTABLE_MASTER_BASE_ID` - Master Airtable base ID (`appYXzdeB0MUlwqFN`)
- `CLIENT_ID` - Client identifier (`enzo-mortgages`)

**Location:** `_platform/mcp-server/.env`
- `AIRTABLE_API_KEY` - Airtable API key
- `AIRTABLE_MASTER_BASE_ID` - Master base ID
- `PORT` - Server port (default: 3001)
- `MCP_API_KEYS` - Valid API keys (`enzo-key-123,brandedflow-master-key`)

### Client Profile
**Location:** `clients/enzo-mortgages/client-profile.json`
```json
{
  "client_name": "enzo-mortgages",
  "business_name": "Enzo Mortgages",
  "client_specific_ids": {
    "airtable_base_id": "app69H9X932jgsdoJ",
    "airtable_table_name": "Leads"
  }
}
```

---

## 📁 Critical Files & Their Purpose

### Lead Intake
- **`app/api/lead/intake/route.ts`** - Main lead intake API endpoint
  - Validates lead data
  - Calls MCP server dual-write automation
  - Handles errors and logging
  - **Recent change:** Now uses "First Name" and "Last Name" fields

### MCP Automation
- **`automations/mcps/dual-write-lead-to-airtable.js`** - Dual-write automation
  - Writes to master Airtable base
  - Writes to client-specific base (if configured)
  - **Recent change:** Added comprehensive logging

### Components
- **`app/components/MortgageCalculator.tsx`** - Interactive mortgage calculator
  - "Get My Quote" button → `/apply`
  - Tabs: "Calculate My Payment", "Buying", "Refinancing"
  - No caps on amounts, dollar-based down payment, input fields for exact amounts
  - Comprehensive disclosures included

- **`app/components/Header.tsx`** - Site header
  - "My Mortgage Options" → calculator
  - "Talk to Enzo" → `/contact`

- **`app/components/Footer.tsx`** - Site footer
  - Navigation links
  - "Get My Quote" link

- **`app/components/LiveRates.tsx`** - Live mortgage rates display
  - Date updates daily automatically
  - Daily refresh mechanism for current rates

### Button Audit
- **`BUTTON_AUDIT_SUMMARY.md`** - Complete list of all 61 pages and their buttons

---

## 🔄 Lead Intake Flow

1. **User submits form** → API route validates data
2. **API route** (`/api/lead/intake`) → Calls MCP server
3. **MCP server** (`/run` endpoint) → Executes dual-write automation
4. **Automation** → Writes to:
   - Master base (`appYXzdeB0MUlwqFN`) - ALWAYS
   - Client base (`app69H9X932jgsdoJ`) - If configured

### Current Issue
**Problem:** Nothing being written to Airtable bases  
**Root Cause:** Master base may be missing "First Name" and "Last Name" fields  
**Solution:** User updating Airtable base schema, then restart MCP server

### Debugging Steps Taken
- Added comprehensive logging to API route
- Added detailed logging to automation
- Verified MCP server is running (port 3001)
- Verified API keys are correct
- Confirmed client_id auto-detection works

---

## 🎨 Standard Button Labels

All buttons across the site use these three labels:

1. **"See my real numbers"** 
   - Routes to: `/apply`
   - Use for: Application/apply actions
   - Examples: Service pages, landing pages, calculator results

2. **"Explore my options"**
   - Routes to: `/tools/calculator` or calculator modal
   - Use for: Exploration/calculation actions
   - Examples: Homepage hero, investment landing page

3. **"Talk to Enzo"**
   - Routes to: `/contact` or phone number (`tel:+19495220606`)
   - Use for: Contact/phone actions
   - Examples: Footer, header, availability sections

### Files Updated (14 total)
- `tools/calculator/CalculatorClient.tsx`
- `components/Footer.tsx`
- `components/MobileMenu.tsx`
- `components/LoanProcessFlow.tsx`
- `components/PremiumAccessibilitySection.tsx`
- `orange-county-mortgage-broker/page.tsx`
- `tools/resources/page.tsx`
- `tools/testimonials/page.tsx`
- `tools/down-payment/page.tsx`
- `blog/page.tsx`
- `videos/page.tsx`
- `tools/rates/page.tsx`
- `bank-statement-loans-california/page.tsx`
- Plus all service/landing pages (previously updated)

---

## 🚀 Development Commands

### Start Development Server
```bash
cd clients/enzo-mortgages/04_website
./dev.sh
# OR
npx next dev -p 3000
```

### Start MCP Server
```bash
cd _platform/mcp-server
npm start
# Runs on port 3001
```

### Check MCP Server Status
```bash
curl https://brandedflow.onrender.com/health
curl https://brandedflow.onrender.com/automations -H "X-API-Key: enzo-key-123"
```

---

## 📋 Testing Checklist

### Lead Intake Testing
- [ ] Test apply form submission
- [ ] Test home valuation form
- [ ] Test refinance calculator submission
- [ ] Verify writes to master Airtable base
- [ ] Verify writes to Enzo-specific base (if configured)
- [ ] Check server logs for errors

### Button Testing
- [ ] All "Get My Quote" buttons → `/apply`
- [ ] All "My Mortgage Options" buttons → calculator
- [ ] All "Talk to Enzo" buttons → `/contact` or phone
- [ ] Mobile menu buttons work
- [ ] Footer links work
- [ ] Test on mobile device

### Calculator Testing
- [ ] All three tabs display correctly ("Calculate My Payment", "Buying", "Refinancing")
- [ ] No caps on loan/property amounts
- [ ] Down payment shows dollar amount only (no percentage)
- [ ] Input fields work for exact dollar amounts
- [ ] Disclosures are visible
- [ ] Calculations update correctly with input fields

---

## 🐛 Known Issues & Solutions

### Issue 1: Airtable writes failing
**Error:** `Unknown field name: "First Name"`  
**Status:** Waiting for user to update Airtable base schema  
**Action Needed:** User must add "First Name" and "Last Name" fields to master base

### Issue 2: MCP server needs restart
**After:** Airtable base schema is updated  
**Action:** Restart MCP server to pick up any changes

### Issue 3: Mortgage Calculator button
**Status:** ✅ Fixed - Added proper click handlers and aria labels

---

## 📝 Next Steps

1. **Wait for Airtable base update** - User is adding "First Name" and "Last Name" fields
2. **Restart MCP server** - After base update
3. **Test lead intake** - Verify writes work to both bases
4. **Test all buttons** - Ensure standardized CTAs work correctly
5. **Monitor logs** - Check for any errors during testing

---

## 🔍 Quick Reference

### Airtable Base IDs
- **Master Base:** `appYXzdeB0MUlwqFN`
- **Enzo Base:** `app69H9X932jgsdoJ`

### API Keys
- **MCP API Key (client):** `enzo-key-123`
- **MCP API Key (master):** `brandedflow-master-key`

### Ports
- **Next.js Dev Server:** `3000`
- **MCP Server:** `3001`

### Key Routes
- `/apply` - Application form
- `/contact` - Contact page
- `/tools/calculator` - Mortgage calculator
- `/api/lead/intake` - Lead intake API

---

## 📚 Documentation Files

- **`BUTTON_AUDIT_SUMMARY.md`** - Complete button audit with all 61 pages
- **`CONTEXT.md`** - This file (current context)
- **`DEPLOYMENT_GUIDE.md`** - Deployment instructions (if exists)

---

## 🎯 Important Notes

1. **First Name/Last Name** - Code now uses separate fields (not combined "Name" field)
2. **Client ID Auto-Detection** - API route auto-detects client_id from file path if env var not set
3. **Button Standardization** - All buttons now use: "Get My Quote", "My Mortgage Options", or "Talk to Enzo"
4. **Calculator** - Enhanced with no caps, dollar-based down payment, input fields, and disclosures
5. **Application Form** - Goal options: "Becoming a Homeowner" and "Primary Investment"
6. **Live Rates** - Date updates daily automatically, rates refresh daily

---

**For New Chat Session:** Read this file first, then check:
1. Current status of Airtable base updates
2. MCP server logs for any errors
3. Button functionality on live site
4. Any new issues reported by user
