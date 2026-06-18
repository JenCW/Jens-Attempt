import assert from 'node:assert/strict';
import { createProspectRecord } from '../lib/sales-model.js';
import { getFirestoreStatus, upsertProspectInFirestore } from '../lib/firestore-store.js';

const status = getFirestoreStatus();
const sample = createProspectRecord({
  id: 'prospect-smoke-firestore',
  businessName: 'Smoke Custom Homes',
  contactEmail: 'smoke@example.com',
  city: 'San Diego',
  source: 'smoke-test',
  status: 'scored',
});

const result = await upsertProspectInFirestore(sample);

if (status.enabled) {
  assert.equal(result.enabled, true, 'expected firestore write to be enabled');
  assert.ok(result.documentPath, 'expected firestore document path');
  assert.ok(
    result.documentPath.includes(sample.id),
    `expected document path to include prospect id, got: ${result.documentPath}`
  );
  console.log('PASS firestore-enabled', { documentPath: result.documentPath });
} else {
  assert.equal(result.enabled, false, 'expected firestore write to be disabled without credentials');
  assert.ok(result.error, 'expected a clear firestore fallback error message');

  const merged = createProspectRecord({
    ...sample,
    firestore_document_path: result.documentPath || sample.firestore_document_path,
    enrichment_metadata: {
      ...(sample.enrichment_metadata || {}),
      firestore: {
        enabled: !!result.enabled,
        error: result.error || null,
        documentPath: result.documentPath || null,
        status: result.enabled ? 'persisted' : 'fallback',
      },
    },
  });

  assert.equal(merged.enrichment_metadata?.firestore?.status, 'fallback', 'expected fallback marker on prospect metadata');
  console.log('PASS firestore-fallback', { error: result.error });
}
