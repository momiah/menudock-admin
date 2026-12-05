// Shared PLATFORM Firebase project — the same project the restaurant website and
// owner dashboard use. Config comes from REACT_APP_FIREBASE_* env (see .env.example);
// fallbacks keep local dev working.
import { initializeApp } from "firebase/app";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { connectStorageEmulator, getStorage } from "firebase/storage";
import { connectFunctionsEmulator, getFunctions } from "firebase/functions";
import { emulatorSettings } from "./emulators";

const emulators = emulatorSettings(process.env);

const firebaseConfig = emulators ? emulators.firebaseConfig : {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "AIzaSyAm1bPTxm9csx2HYISUm35xlwUahGKxg8Q",
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "menudock-platform.firebaseapp.com",
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "menudock-platform",
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "menudock-platform.firebasestorage.app",
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "824146300662",
  appId: process.env.REACT_APP_FIREBASE_APP_ID || "1:824146300662:web:9b55170f16fd98bb62e6d7",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
// The admin actions (functions/platformAdmin.js in restaurant-site) run in us-central1.
export const functions = getFunctions(app, "us-central1");

if (emulators) {
  const { host, ports } = emulators;
  connectAuthEmulator(auth, `http://${host}:${ports.auth}`, { disableWarnings: true });
  connectFirestoreEmulator(db, host, ports.firestore);
  connectStorageEmulator(storage, host, ports.storage);
  connectFunctionsEmulator(functions, host, ports.functions);
  // eslint-disable-next-line no-console
  console.info(`Using the Firebase emulators on ${host} (project ${emulators.firebaseConfig.projectId}).`);
}
export default app;
