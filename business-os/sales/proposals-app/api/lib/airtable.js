const BASE_ID = process.env.AIRTABLE_MASTER_BASE_ID || "appYXzdeB0MUlwqFN";
const TOKEN = process.env.AIRTABLE_PERSONAL_ACCESS_TOKEN || "";

// Update a lead/client record to 'Won' status after payment
export async function markAirtableClientPaid(doc) {
  if (!TOKEN) {
    console.warn("airtable: AIRTABLE_PERSONAL_ACCESS_TOKEN not set, skipping sync");
    return;
  }

  let recordId = doc.airtable_record_id;

  // If no record ID stored, try to find by email in the Leads table
  if (!recordId) {
    try {
      const filterFormula = encodeURIComponent(`{Email} = '${doc.client_email}'`);
      const res = await fetch(
        `https://api.airtable.com/v0/${BASE_ID}/Leads?filterByFormula=${filterFormula}&maxRecords=1`,
        { headers: { Authorization: `Bearer ${TOKEN}` } }
      );
      const data = await res.json();
      if (data.records?.length > 0) {
        recordId = data.records[0].id;
      }
    } catch (err) {
      console.warn("airtable: lookup by email failed:", err.message);
      return;
    }
  }

  if (!recordId) {
    console.warn(`airtable: no record found for ${doc.client_email} — skipping sync`);
    return;
  }

  try {
    await fetch(`https://api.airtable.com/v0/${BASE_ID}/Leads/${recordId}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fields: {
          Stage: "Won",
        },
      }),
    });
    console.log(`airtable: updated ${recordId} → Stage: Won`);
  } catch (err) {
    console.warn("airtable: PATCH failed:", err.message);
  }
}
