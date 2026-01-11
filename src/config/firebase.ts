import * as admin from 'firebase-admin';
import { Logger } from '../utils/logger';

const logger = new Logger('Firebase');

// In a real app, you would load serviceAccount from a secure file or env var
// const serviceAccount = require('../path/to/serviceAccountKey.json');

try {
    if (!admin.apps.length) {
        admin.initializeApp({
            credential: admin.credential.applicationDefault(), // or cert(serviceAccount)
        });
        logger.info('Firebase Admin Initialized');
    }
} catch (error) {
    logger.error('Firebase Admin Initialization Failed', error);
}

export const firebaseAdmin = admin;
export const messaging = admin.messaging();
