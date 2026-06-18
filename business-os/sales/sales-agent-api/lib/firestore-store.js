import admin from 'firebase-admin';

let firestore = null;
let firestoreError = null;

function readServiceAccountFromEnv() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    try {
      const parsed = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
      if (parsed.private_key) {
        parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
      }
      return parsed;
    } catch (error) {
      throw new Error(`Invalid FIREBASE_SERVICE_ACCOUNT_JSON: ${error.message}`);
    }
  }

  if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) {
    return {
      project_id: process.env.FIREBASE_PROJECT_ID,
      client_email: process.env.FIREBASE_CLIENT_EMAIL,
      private_key: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    };
  }

  return null;
}

function getCollectionName() {
  return process.env.SALES_FIRESTORE_COLLECTION || 'salesProspects';
}

function initFirestore() {
  if (firestore || firestoreError) return;

  try {
    const serviceAccount = readServiceAccountFromEnv();
    if (!serviceAccount) {
      firestoreError = 'firebase credentials not configured';
      return;
    }

    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: serviceAccount.project_id,
      });
    }

    firestore = admin.firestore();
  } catch (error) {
    firestoreError = error.message;
  }
}

export function getFirestoreStatus() {
  initFirestore();
  return {
    enabled: !!firestore,
    collection: getCollectionName(),
    error: firestore ? null : firestoreError,
  };
}

export async function upsertProspectInFirestore(prospect) {
  initFirestore();
  if (!firestore) {
    return { enabled: false, error: firestoreError, documentPath: null };
  }

  const id = prospect.id;
  const docRef = firestore.collection(getCollectionName()).doc(id);
  await docRef.set(
    {
      ...prospect,
      firestore_document_path: docRef.path,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );

  return { enabled: true, documentPath: docRef.path };
}

export async function markProspectPromotedInFirestore(prospectId, leadId, airtableRecordId) {
  initFirestore();
  if (!firestore) {
    return { enabled: false, error: firestoreError };
  }

  const docRef = firestore.collection(getCollectionName()).doc(prospectId);
  await docRef.set(
    {
      promotion_status: 'promoted',
      promoted_lead_id: leadId,
      promoted_at: new Date().toISOString(),
      airtable_record_id: airtableRecordId || null,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );

  return { enabled: true, documentPath: docRef.path };
}
