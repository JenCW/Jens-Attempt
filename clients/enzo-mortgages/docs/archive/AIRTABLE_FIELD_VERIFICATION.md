# 🔍 Airtable Field Mapping Verification Checklist

**Purpose:** Verify that your Airtable "Leads" table has ALL fields that the code sends.

**Table Name:** `Leads` (from your `.env.local`)

---

## ✅ REQUIRED FIELDS (Always Sent)

These fields are **ALWAYS** sent by the code. They **MUST** exist in Airtable or the API will fail.

| Field Name | Type | Code Location | Status |
|------------|------|---------------|--------|
| **Email** | Email | Line 142 | ⬜ Check |
| **Status** | Single select | Line 143 (default: "New") | ⬜ Check |

---

## 📋 UNIVERSAL FIELDS (Sent If Provided)

These fields are sent **IF** the form provides data. They should exist in Airtable.

| Field Name | Type | Code Location | Status |
|------------|------|---------------|--------|
| **First Name** | Single line text | Line 147 | ⬜ Check |
| **Last Name** | Single line text | Line 148 | ⬜ Check |
| **Phone** | Phone number | Line 149 | ⬜ Check |
| **Address** | Single line text | Line 150 | ⬜ Check |

---

## 🏠 MORTGAGE-SPECIFIC FIELDS (Sent If Provided)

These fields are specific to mortgage leads. They should exist in Airtable.

| Field Name | Type | Code Location | Dropdown Options | Status |
|------------|------|---------------|-----------------|--------|
| **Lead Type** | Single select | Line 154 | Quick Lead, Lead Magnet, Valuation, Investment Property, Pre-Approval, Rate Quote, Contact | ⬜ Check |
| **Loan Type** | Single select | Line 155 | Conventional, FHA, VA, Jumbo, Refinance, Cash-Out, DSCR, Bank Statement, Foreign National | ⬜ Check |
| **Urgency** | Single select | Line 157 | Hot, Medium, Low, Nurture | ⬜ Check |
| **Source** | Single select | Line 158 | Website, Landing Page, Home Valuation Tool, API Test, Direct | ⬜ Check |
| **Timeline** | Single line text | Line 160 | N/A | ⬜ Check |
| **State** | Single line text | Line 161 | N/A | ⬜ Check |
| **Income** | Number | Line 162 | N/A | ⬜ Check |
| **Property Type** | Single select | Line 163 | (Check your Airtable options) | ⬜ Check |
| **Loan Amount** | Number | Line 164 | N/A | ⬜ Check |
| **Credit Score** | Number | Line 165 | N/A | ⬜ Check |
| **Property Value** | Number | Line 166 | N/A | ⬜ Check |
| **Down Payment** | Number | Line 167 | N/A | ⬜ Check |
| **Current Rate** | Number | Line 168 | N/A | ⬜ Check |
| **Refinance Goal** | Single line text | Line 169 | N/A | ⬜ Check |
| **Purchase Price** | Number | Line 170 | N/A | ⬜ Check |
| **Home Value** | Number | Line 171 | N/A | ⬜ Check |
| **Loan Balance** | Number | Line 172 | N/A | ⬜ Check |

---

## 📊 FIELD COUNT SUMMARY

- **Required (Always Sent):** 2 fields
- **Universal (Conditional):** 4 fields
- **Mortgage-Specific (Conditional):** 17 fields
- **Total Possible Fields:** 23 fields

---

## 🎯 HOW TO VERIFY IN AIRTABLE

### Step 1: Open Your Airtable Base
1. Go to: https://airtable.com/appKXCMh5gJ1AvS6Z (or your base URL)
2. Open the **"Leads"** table

### Step 2: Check Field Names
1. Look at the column headers (field names)
2. Compare each field name **EXACTLY** (case-sensitive, spelling, spaces)
3. Use the checklist above - mark ✅ if field exists, ❌ if missing

### Step 3: Verify Dropdown Options
For dropdown fields (Single select), click the field header and verify:
- **Lead Type** has: Quick Lead, Lead Magnet, Valuation, Investment Property, Pre-Approval, Rate Quote, Contact
- **Loan Type** has: Conventional, FHA, VA, Jumbo, Refinance, Cash-Out, DSCR, Bank Statement, Foreign National
- **Urgency** has: Hot, Medium, Low, Nurture (NOT "High"!)
- **Source** has: Website, Landing Page, Home Valuation Tool, API Test, Direct
- **Status** has: New, Contacted, Qualified, In Progress, Closed, Lost

### Step 4: Check Field Types
Verify field types match:
- **Email** → Email type
- **Phone** → Phone number type
- **Numbers** (Income, Loan Amount, etc.) → Number type
- **Text** (First Name, Last Name, etc.) → Single line text
- **Dropdowns** → Single select

---

## ⚠️ COMMON ISSUES

### Issue 1: Field Name Mismatch
**Symptom:** API returns error: `UNKNOWN_FIELD_NAME`

**Example:**
- Code sends: `"First Name"` (with space)
- Airtable has: `"FirstName"` (no space)
- **Result:** ❌ Error

**Fix:** Rename field in Airtable to match exactly: `"First Name"`

### Issue 2: Missing Dropdown Value
**Symptom:** API returns error: `Insufficient permissions to create new select option`

**Example:**
- Code sends: `"Hot"` for Urgency
- Airtable Urgency dropdown doesn't have "Hot"
- **Result:** ❌ Error

**Fix:** Add "Hot" to the Urgency dropdown options in Airtable

### Issue 3: Wrong Field Type
**Symptom:** API returns error about data type mismatch

**Example:**
- Code sends: `123456` (number) for Loan Amount
- Airtable field is "Single line text" instead of "Number"
- **Result:** ⚠️ May work but data stored as text

**Fix:** Change field type to "Number" in Airtable

---

## 🔧 QUICK FIX GUIDE

### If a Field is Missing:

**Option 1: Add the Field (Recommended)**
1. In Airtable, click "+" to add new field
2. Name it **EXACTLY** as shown in the checklist (case-sensitive!)
3. Set the correct field type
4. For dropdowns, add all the options listed

**Option 2: Remove from Code (If Not Needed)**
1. Open: `app/api/lead/intake/route.ts`
2. Find the line that sets the field (see "Code Location" column)
3. Comment it out: `// if (fieldName) airtableFields["Field Name"] = fieldName;`

### If Dropdown Options Don't Match:

1. Click the dropdown field header in Airtable
2. Click "Customize field type"
3. Add missing options to match the list above
4. Remove any options that don't match (or update code to match Airtable)

---

## 📝 VERIFICATION CHECKLIST

Print this or check off as you verify:

### Required Fields
- [ ] Email
- [ ] Status

### Universal Fields
- [ ] First Name
- [ ] Last Name
- [ ] Phone
- [ ] Address

### Mortgage-Specific Fields
- [ ] Lead Type (with correct dropdown options)
- [ ] Loan Type (with correct dropdown options)
- [ ] Urgency (with correct dropdown options)
- [ ] Source (with correct dropdown options)
- [ ] Timeline
- [ ] State
- [ ] Income
- [ ] Property Type
- [ ] Loan Amount
- [ ] Credit Score
- [ ] Property Value
- [ ] Down Payment
- [ ] Current Rate
- [ ] Refinance Goal
- [ ] Purchase Price
- [ ] Home Value
- [ ] Loan Balance

---

## 🧪 TEST AFTER FIXES

After adding/updating fields, test the integration:

```bash
cd clients/enzo-mortgages/04_website
node test-airtable.js
```

Or submit a test form and check:
1. Does the API return success?
2. Does the record appear in Airtable?
3. Are all fields populated correctly?

---

## 📚 RELATED DOCUMENTATION

- **Dropdown Values:** See `AIRTABLE_DROPDOWN_VALUES.md`
- **Field Checklist:** See `AIRTABLE_FIELD_CHECKLIST.md`
- **Setup Guide:** See `AIRTABLE_SETUP.md`

---

**Last Updated:** 2025-01-13
**Code File:** `app/api/lead/intake/route.ts`
