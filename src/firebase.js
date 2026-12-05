import { initializeApp } from "firebase/app";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore/lite";

const env = import.meta.env;

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

export const configMissing = Object.entries(firebaseConfig)
  .filter(([, v]) => !v)
  .map(([k]) => k);

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

/** Set VITE_USE_EMULATORS=true in .env to work against the local Firebase emulators. */
export const useEmulators = env.VITE_USE_EMULATORS === "true";
if (useEmulators) connectFirestoreEmulator(db, "127.0.0.1", 8080);

/** UID of the only admin. The real enforcement is in firestore.rules. */
export const ADMIN_UID = env.VITE_ADMIN_UID;
