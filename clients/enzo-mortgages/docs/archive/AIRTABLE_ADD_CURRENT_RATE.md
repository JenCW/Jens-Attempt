# How to Add "Current Rate" Field to Airtable

## Quick Steps

1. **Open your Airtable base**
   - Go to: https://airtable.com/appKXCMh5gJ1AvS6Z (or your base URL)
   - Navigate to the **"Leads"** table (or whatever table name you're using)

2. **Add the field**
   - Click the **"+"** button at the top right of your table (next to the last column)
   - Or right-click on any column header and select **"Insert field to the right"**

3. **Configure the field**
   - **Field name**: `Current Rate` (exactly as shown, with capital C and R)
   - **Field type**: Choose **"Number"** or **"Percent"**
     - If using "Number": It will store values like `7.5` (for 7.5%)
     - If using "Percent": It will store values like `0.075` (for 7.5%)
   - **Recommended**: Use **"Number"** type for easier reading

4. **Save**
   - Click **"Save"** or press Enter
   - The field is now ready!

## Field Details

- **Field Name**: `Current Rate` (must match exactly)
- **Field Type**: Number (recommended) or Percent
- **Required**: No (optional field)
- **Description**: Stores the current mortgage interest rate from the calculator

## Testing

After adding the field:

1. Go to your website
2. Fill out the "Are You Overpaying" calculator
3. Enter a loan balance (e.g., `500000`)
4. Enter a current rate (e.g., `7.5`)
5. Click "Show Me My Savings"
6. Fill out the lead capture form
7. Submit

**Check Airtable:**
- Open your Leads table
- Find the new record
- Verify the "Current Rate" field shows `7.5` (or whatever you entered)

## Troubleshooting

**If you still get "Unknown field name" error:**
- Double-check the field name is exactly `Current Rate` (capital C, capital R)
- Make sure you're adding it to the correct table (the one specified in `AIRTABLE_TABLE_NAME` env var)
- Check that the field wasn't accidentally deleted or renamed

**If the value doesn't appear:**
- Make sure you're looking at the right record (check the timestamp)
- Verify the calculator is actually sending the currentRate value
- Check Netlify function logs for any errors

## Alternative Field Names

If you want to use a different field name, you'll need to update the code:

**File**: `app/api/lead/intake/route.ts`  
**Line**: ~168

Change:
```typescript
if (currentRate) airtableFields["Current Rate"] = currentRate;
```

To:
```typescript
if (currentRate) airtableFields["Your Field Name Here"] = currentRate;
```

But it's easier to just use "Current Rate" as the field name to match the code.
