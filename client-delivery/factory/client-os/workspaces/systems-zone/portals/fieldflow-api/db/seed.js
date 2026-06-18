#!/usr/bin/env node
/**
 * Seed FieldFlow with Jen's builder, a dummy Test House project, and 2 dummy
 * trades pointing at her own phone/email so she sees the texts during testing.
 *
 * Usage:
 *   TEST_PHONE=+15555551234 TEST_EMAIL=jen@brandedandflow.com node db/seed.js
 *
 * Idempotent — safe to re-run.
 */
import "dotenv/config";
import { pool, query } from "./client.js";

const JEN_EMAIL = process.env.JEN_EMAIL || "jen@brandedandflow.com";
const TEST_PHONE = process.env.TEST_PHONE || "+15555551234";
const TEST_EMAIL = process.env.TEST_EMAIL || JEN_EMAIL;

async function run() {
  // 1. Builder
  const builder = await query(
    `INSERT INTO builders (name, slug, brand_color)
     VALUES ('Branded+Flow Test Builder', 'branded-flow', '#1AAEC7')
     ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
     RETURNING id`
  );
  const builderId = builder.rows[0].id;
  console.log("builder:", builderId);

  // 2. Super user (Jen)
  const user = await query(
    `INSERT INTO users (builder_id, email, name, role)
     VALUES ($1, $2, 'Jennifer Cortez-Walters', 'super')
     ON CONFLICT (email) DO UPDATE SET builder_id = EXCLUDED.builder_id, name = EXCLUDED.name
     RETURNING id`,
    [builderId, JEN_EMAIL]
  );
  const userId = user.rows[0].id;
  console.log("super user:", userId);

  // 3. Test House project
  const project = await query(
    `INSERT INTO projects (builder_id, slug, name, address, homeowner_email, homeowner_name, current_status_text)
     VALUES ($1, 'test-house', 'Test House', '123 Demo Lane, San Diego, CA',
             $2, 'Homeowner Test', 'Foundation cured. Framing starts Monday.')
     ON CONFLICT (slug) DO UPDATE SET
       builder_id = EXCLUDED.builder_id,
       homeowner_email = EXCLUDED.homeowner_email
     RETURNING id`,
    [builderId, JEN_EMAIL]
  );
  const projectId = project.rows[0].id;
  console.log("project:", projectId);

  // 4. Homeowner invite (same email as Jen so she can test both sides)
  await query(
    `INSERT INTO homeowner_invites (project_id, email)
     VALUES ($1, $2)
     ON CONFLICT (project_id, email) DO NOTHING`,
    [projectId, JEN_EMAIL]
  );

  // 5. Two dummy trades → both point at Jen's phone/email so she sees the texts
  const trades = [
    { name: "Acme Framing", category: "Framing", contact: "John Frame" },
    { name: "Blue Plumb Co", category: "Plumbing", contact: "Maria Plumb" },
  ];
  for (const t of trades) {
    const rec = await query(
      `INSERT INTO trades_cache
         (builder_id, airtable_record_id, name, contact_name, phone, email, trade_category)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (airtable_record_id) DO UPDATE SET
         name = EXCLUDED.name, phone = EXCLUDED.phone, email = EXCLUDED.email,
         last_synced_at = now()
       RETURNING id`,
      [builderId, `seed-${t.name}`, t.name, t.contact, TEST_PHONE, TEST_EMAIL, t.category]
    );
    const tradeId = rec.rows[0].id;
    await query(
      `INSERT INTO project_trades (project_id, trade_id)
       VALUES ($1, $2)
       ON CONFLICT (project_id, trade_id) DO NOTHING`,
      [projectId, tradeId]
    );
    console.log("trade:", t.name, tradeId);
  }

  console.log("\n✓ Seed complete.");
  console.log(`  Super login email: ${JEN_EMAIL}`);
  console.log(`  Homeowner login email: ${JEN_EMAIL}`);
  console.log(`  Test House project ID: ${projectId}`);
  console.log(`  Test trade phone: ${TEST_PHONE} (both trades)`);
  console.log(`  Test trade email: ${TEST_EMAIL} (both trades)`);
  await pool.end();
}

run().catch((err) => { console.error(err); process.exit(1); });
