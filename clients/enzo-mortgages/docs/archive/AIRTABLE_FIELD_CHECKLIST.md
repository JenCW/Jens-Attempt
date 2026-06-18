# Airtable Field Checklist

## Required Fields (Must Exist)

These fields MUST exist in your Airtable "Leads" table:

- ✅ **Email** (Email type)
- ✅ **Status** (Single select) - Options: "New", "Contacted", "Qualified", etc.
- ✅ **First Name** (Single line text) - Optional but recommended
- ✅ **Last Name** (Single line text) - Optional but recommended  
- ✅ **Phone** (Phone number type)
- ✅ **Lead Type** (Single select)
- ✅ **Loan Type** (Single select)
- ✅ **Urgency** (Single select)
- ✅ **Source** (Single select)

## Optional Fields (May Not Exist)

These fields are sent IF they have values, but won't break if missing:

- **Address** (Single line text)
- **Timeline** (Single line text)
- **State** (Single line text)
- **Income** (Number)
- **Property Type** (Single select)
- **Loan Amount** (Number)
- **Credit Score** (Number)
- **Property Value** (Number)
- **Down Payment** (Number)
- **Current Rate** (Number) - ⚠️ You added this one
- **Refinance Goal** (Single line text)
- **Purchase Price** (Number)
- **Home Value** (Number)
- **Loan Balance** (Number)
- **Message** (Long text) - ⚠️ Currently commented out

## How to Check Your Airtable Fields

1. Open your Airtable base
2. Go to the "Leads" table
3. Look at the column headers
4. Compare with the list above

## If a Field is Missing

**Option 1: Add the field** (if you want to track that data)
- Add the field with the exact name shown above
- Use the field type recommended

**Option 2: Comment it out in code** (if you don't need it)
- The code will skip sending that field
- No error will occur

## Current Status

Based on errors we've seen:
- ✅ Current Rate - Added
- ❌ Message - Commented out (needs to be added if you want it)
