import { readFileSync } from 'fs';
import { resolve } from 'path';
import admin from 'firebase-admin';
import { env } from './config.js';

function initFirebase() {
  if (admin.apps.length > 0) {
    return admin.app();
  }

  const keyPath = resolve(env.FIREBASE_SERVICE_ACCOUNT_PATH);
  const serviceAccount = JSON.parse(readFileSync(keyPath, 'utf8'));

  return admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    storageBucket: env.FIREBASE_STORAGE_BUCKET,
  });
}

initFirebase();

export const db = admin.firestore();

// Returns the default Storage bucket configured above.
export const bucket = admin.storage().bucket();
