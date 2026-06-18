#!/usr/bin/env node

/**
 * Airtable Field Verification Script
 * 
 * This script verifies that all fields sent by the code actually exist in your Airtable table.
 * 
 * REQUIRES: .env.local file with AIRTABLE_API_KEY, AIRTABLE_BASE_ID, AIRTABLE_TABLE_NAME
 * 
 * Usage:
 *   node verify-airtable-fields.js
 */

// Load environment variables from .env.local
// Next.js automatically loads .env.local, but for Node scripts we need to load it manually
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Try to load .env.local file
const envLocalPath = path.join(__dirname, '.env.local');
if (fs.existsSync(envLocalPath)) {
  const envContent = fs.readFileSync(envLocalPath, 'utf8');
  envContent.split('\n').forEach(line => {
    const trimmedLine = line.trim();
    // Skip comments and empty lines
    if (trimmedLine && !trimmedLine.startsWith('#')) {
      const match = trimmedLine.match(/^([^=]+)=(.*)$/);
      if (match) {
        const key = match[1].trim();
        let value = match[2].trim();
        // Remove quotes if present
        if ((value.startsWith('"') && value.endsWith('"')) || 
            (value.startsWith("'") && value.endsWith("'"))) {
          value = value.slice(1, -1);
        }
        // Only set if not already in process.env (env vars take precedence)
        if (!process.env[key]) {
          process.env[key] = value;
        }
      }
    }
  });
  console.log('✅ Loaded .env.local file');
} else {
  console.log('⚠️  .env.local file not found, using environment variables only');
}

// Use Enzo base ID (the one the API actually writes to)
const BASE_ID = process.env.AIRTABLE_ENZO_BASE_ID || process.env.AIRTABLE_BASE_ID || "app69H9X932jgsdoJ";
const TABLE_NAME = process.env.AIRTABLE_ENZO_TABLE || process.env.AIRTABLE_TABLE_NAME || "Leads";
const API_TOKEN = process.env.AIRTABLE_API_KEY;

if (!API_TOKEN) {
  console.error("❌ ERROR: AIRTABLE_API_KEY environment variable is not set!");
  console.error("\nTo run this script:");
  console.error("  1. Make sure .env.local exists with AIRTABLE_API_KEY");
  console.error("  2. Or set environment variables:");
  console.error("     export AIRTABLE_API_KEY=your_api_key_here");
  console.error("     export AIRTABLE_BASE_ID=your_base_id_here");
  console.error("     export AIRTABLE_TABLE_NAME=Leads");
  console.error("\n⚠️  NEVER commit your .env.local file or API keys to git!");
  process.exit(1);
}

// Fields that the code sends to Airtable (from app/api/lead/intake/route.ts)
const FIELDS_CODE_SENDS = {
  // Required (always sent)
  required: [
    "Email",
    "Status"
  ],
  // Universal (sent if provided)
  universal: [
    "First Name",
    "Last Name",
    "Phone",
    "Address"
  ],
  // Mortgage-specific (sent if provided)
  // Note: Code sends both exact values AND bands, but bands are preferred in Airtable
  mortgage: [
    "Lead Type",
    "Loan Type",
    "Urgency",
    "Source",
    "Timeline",
    "State",
    "Income Band", // Preferred: Band field (code also sends "Income" for backwards compat)
    "Property Type",
    "Price/Loan Range", // Preferred: Range field (code also sends "Loan Amount" for backwards compat)
    "Credit Band", // Preferred: Band field (code also sends "Credit Score" for backwards compat)
    "Property Value",
    "Down Payment Band", // Preferred: Band field (code also sends "Down Payment" for backwards compat)
    "Current Rate",
    "Refinance Goal",
    "Purchase Price",
    "Home Value",
    "Loan Balance"
  ]
};

// All fields combined
const ALL_FIELDS = [
  ...FIELDS_CODE_SENDS.required,
  ...FIELDS_CODE_SENDS.universal,
  ...FIELDS_CODE_SENDS.mortgage
];

async function fetchAirtableSchema() {
  console.log("🔍 Fetching Airtable table schema...");
  console.log(`   Base ID: ${BASE_ID}`);
  console.log(`   Table Name: ${TABLE_NAME}`);
  console.log("");

  try {
    // Fetch all tables in the base
    const tablesResponse = await fetch(
      `https://api.airtable.com/v0/meta/bases/${BASE_ID}/tables`,
      {
        headers: {
          Authorization: `Bearer ${API_TOKEN}`,
        },
      }
    );

    if (!tablesResponse.ok) {
      const error = await tablesResponse.json();
      throw new Error(`Failed to fetch tables: ${JSON.stringify(error)}`);
    }

    const tablesData = await tablesResponse.json();
    
    // Find the "Leads" table
    const leadsTable = tablesData.tables.find(
      table => table.name === TABLE_NAME || table.name.toLowerCase() === TABLE_NAME.toLowerCase()
    );

    if (!leadsTable) {
      console.error(`❌ Table "${TABLE_NAME}" not found in base!`);
      console.error("\nAvailable tables:");
      tablesData.tables.forEach(table => {
        console.error(`   - ${table.name}`);
      });
      process.exit(1);
    }

    // Extract field names
    const airtableFields = leadsTable.fields.map(field => field.name);
    
    return {
      tableName: leadsTable.name,
      fields: airtableFields,
      fieldDetails: leadsTable.fields
    };
  } catch (error) {
    console.error("❌ Error fetching schema:", error.message);
    process.exit(1);
  }
}

function verifyFields(airtableSchema) {
  console.log("✅ Table found:", airtableSchema.tableName);
  console.log(`   Total fields in Airtable: ${airtableSchema.fields.length}`);
  console.log("");

  const missing = [];
  const found = [];
  const caseMismatches = [];

  // Check each field
  // Note: Code now sends both exact values AND bands to Airtable
  // We're checking for the preferred band/range fields here
  for (const fieldName of ALL_FIELDS) {
    // Exact match
    if (airtableSchema.fields.includes(fieldName)) {
      found.push(fieldName);
    }
    // Case-insensitive match (potential case mismatch)
    else if (airtableSchema.fields.some(f => f.toLowerCase() === fieldName.toLowerCase())) {
      const actualName = airtableSchema.fields.find(f => f.toLowerCase() === fieldName.toLowerCase());
      caseMismatches.push({ expected: fieldName, actual: actualName });
    }
    // Not found
    else {
      missing.push(fieldName);
    }
  }

  // Print results
  console.log("📊 VERIFICATION RESULTS");
  console.log("=" .repeat(50));

  // Required fields
  console.log("\n🔴 REQUIRED FIELDS (Always Sent):");
  FIELDS_CODE_SENDS.required.forEach(field => {
    if (found.includes(field)) {
      console.log(`   ✅ ${field}`);
    } else if (caseMismatches.find(m => m.expected === field)) {
      const mismatch = caseMismatches.find(m => m.expected === field);
      console.log(`   ⚠️  ${field} → Found as "${mismatch.actual}" (case mismatch!)`);
    } else {
      console.log(`   ❌ ${field} → MISSING!`);
    }
  });

  // Universal fields
  console.log("\n🟡 UNIVERSAL FIELDS (Sent If Provided):");
  FIELDS_CODE_SENDS.universal.forEach(field => {
    if (found.includes(field)) {
      console.log(`   ✅ ${field}`);
    } else if (caseMismatches.find(m => m.expected === field)) {
      const mismatch = caseMismatches.find(m => m.expected === field);
      console.log(`   ⚠️  ${field} → Found as "${mismatch.actual}" (case mismatch!)`);
    } else {
      console.log(`   ⚠️  ${field} → Missing (optional, but recommended)`);
    }
  });

  // Mortgage-specific fields
  console.log("\n🟢 MORTGAGE-SPECIFIC FIELDS (Sent If Provided):");
  FIELDS_CODE_SENDS.mortgage.forEach(field => {
    if (found.includes(field)) {
      console.log(`   ✅ ${field}`);
    } else if (caseMismatches.find(m => m.expected === field)) {
      const mismatch = caseMismatches.find(m => m.expected === field);
      console.log(`   ⚠️  ${field} → Found as "${mismatch.actual}" (case mismatch!)`);
    } else {
      console.log(`   ⚠️  ${field} → Missing (optional)`);
    }
  });

  // Summary
  console.log("\n" + "=".repeat(50));
  console.log("📈 SUMMARY");
  console.log("=".repeat(50));
  console.log(`   ✅ Found: ${found.length}/${ALL_FIELDS.length} fields`);
  console.log(`   ⚠️  Case Mismatches: ${caseMismatches.length}`);
  console.log(`   ❌ Missing: ${missing.length}`);

  // Critical issues
  const criticalMissing = FIELDS_CODE_SENDS.required.filter(f => missing.includes(f));
  if (criticalMissing.length > 0) {
    console.log("\n🚨 CRITICAL: Missing required fields!");
    criticalMissing.forEach(field => {
      console.log(`   ❌ ${field} - API will fail without this field!`);
    });
    console.log("\n💡 ACTION REQUIRED: Add these fields to your Airtable table.");
    return false;
  }

  if (caseMismatches.length > 0) {
    // Filter out band/range fields (these are correct, not mismatches)
    const realMismatches = caseMismatches.filter(m => 
      !m.note || m.note !== "Found alternative field"
    );
    
    if (realMismatches.length > 0) {
      console.log("\n⚠️  WARNING: Field name mismatches found!");
      realMismatches.forEach(({ expected, actual }) => {
        console.log(`   Code sends: "${expected}"`);
        console.log(`   Airtable has: "${actual}"`);
        console.log(`   → Rename in Airtable to match exactly!`);
      });
      console.log("\n💡 ACTION REQUIRED: Rename fields in Airtable to match exactly (case-sensitive).");
      return false;
    }
  }

  if (missing.length > 0) {
    console.log("\n⚠️  NOTE: Some optional fields are missing.");
    console.log("   These won't break the API, but data won't be saved.");
    console.log("\n   Missing fields:");
    missing.forEach(field => {
      console.log(`   - ${field}`);
    });
    console.log("\n💡 RECOMMENDED: Add these fields if you want to track this data.");
  }

  if (found.length === ALL_FIELDS.length && caseMismatches.length === 0) {
    console.log("\n🎉 SUCCESS! All fields are correctly configured!");
    console.log("   Your Airtable table matches the code perfectly.");
    return true;
  }

  return false;
}

async function main() {
  console.log("🔍 Airtable Field Verification");
  console.log("=".repeat(50));
  console.log("");

  try {
    const schema = await fetchAirtableSchema();
    const allGood = verifyFields(schema);

    console.log("\n" + "=".repeat(50));
    if (allGood) {
      console.log("✅ VERIFICATION PASSED");
      process.exit(0);
    } else {
      console.log("❌ VERIFICATION FAILED - See issues above");
      console.log("\n📚 See AIRTABLE_FIELD_VERIFICATION.md for detailed fix instructions.");
      process.exit(1);
    }
  } catch (error) {
    console.error("\n❌ Error:", error.message);
    process.exit(1);
  }
}

main();
