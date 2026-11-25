import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { createFirestoreDataSource, createMockDataSource, type DataSource } from "@wayfin/api";
import { createFirebaseAuthClient, createMockAuthClient, type AuthClient } from "@wayfin/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

/** Firebase when keys are set, otherwise mock data + mock auth so a fresh clone runs with zero setup. */
export const backendMode: "firebase" | "mock" = firebaseConfig.apiKey ? "firebase" : "mock";

const firebaseApp = (): FirebaseApp => getApps()[0] ?? initializeApp(firebaseConfig);

let ds: DataSource | undefined;
export const getDataSource = (): DataSource =>
  (ds ??= backendMode === "firebase" ? createFirestoreDataSource(firebaseApp()) : createMockDataSource());

let auth: AuthClient | undefined;
export const getAuthClient = (): AuthClient =>
  (auth ??= backendMode === "firebase" ? createFirebaseAuthClient(firebaseApp()) : createMockAuthClient());

export const supportWhatsApp = (text: string) =>
  `https://wa.me/${process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP ?? "201000000000"}?text=${encodeURIComponent(text)}`;
