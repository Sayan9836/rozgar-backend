import admin from 'firebase-admin';
import { readFileSync, existsSync } from 'fs';
import path from 'path';

// Try to load service account from file or environment variable
let serviceAccount: admin.ServiceAccount | undefined;

const serviceAccountPath = path.join(process.cwd(), 'firebase-service-account.json');

if (existsSync(serviceAccountPath)) {
    serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8'));
} else if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
}

if (!admin.apps.length) {
    if (serviceAccount) {
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
        });
    } else {
        // Initialize without credentials (for development/testing)
        // This will use Application Default Credentials if available
        console.warn(
            '⚠️ Firebase Admin SDK initialized without service account. ' +
            'Add firebase-service-account.json to project root or set FIREBASE_SERVICE_ACCOUNT env var.',
        );
        admin.initializeApp();
    }
}

export const auth = admin.auth();
export default admin;
