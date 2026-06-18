# Airtable Dropdown Values - EXACT MATCH REQUIRED

## ⚠️ CRITICAL: These values MUST match EXACTLY (case-sensitive, spelling, spaces)

### Lead Type (Single Select)
**Valid Options:**
- Quick Lead
- Lead Magnet
- Valuation
- Investment Property
- Pre-Approval
- Rate Quote
- Contact

**❌ DO NOT USE:** Refinance, Purchase, Home Purchase, etc.

### Loan Type (Single Select)
**Valid Options:**
- Conventional
- FHA
- VA
- Jumbo
- Refinance
- Cash-Out
- DSCR
- Bank Statement
- Foreign National

### Urgency (Single Select)
**Valid Options:**
- Hot
- Medium
- Low
- Nurture

**❌ DO NOT USE:** High (doesn't exist!)

### Source (Single Select)
**Valid Options:**
- Website
- Landing Page
- Home Valuation Tool
- API Test
- Direct

**❌ DO NOT USE:** calculator_refinance, Homepage Calculator, etc.

### Status (Single Select)
**Valid Options:**
- New
- Contacted
- Qualified
- In Progress
- Closed
- Lost

## How to Verify in Airtable

1. Open your Airtable base
2. Go to the "Leads" table
3. Click on each dropdown field header
4. Check the exact options listed
5. Make sure code matches EXACTLY

## Current Issues Fixed

- ✅ Lead Type: Changed "Refinance" → "Rate Quote"
- ✅ Urgency: Changed "High" → "Hot" (for scores 3-4)
- ✅ Source: Changed "calculator_refinance" → "Website"
