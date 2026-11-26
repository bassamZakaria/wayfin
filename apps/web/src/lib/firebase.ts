import { getApps, initializeApp } from "firebase/app";
import { createFirestoreDataSource } from "@wayfin/api";
import { createFirebaseAuthClient } from "@wayfin/auth";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = () => getApps()[0] ?? initializeApp(config);
export const firebaseDataSource = () => createFirestoreDataSource(app());
export const firebaseAuthClient = () => createFirebaseAuthClient(app());
