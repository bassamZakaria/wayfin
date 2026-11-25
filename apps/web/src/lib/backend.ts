import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { createFirestoreDataSource, createMockDataSource, type DataSource } from "@wayfin/api";
import { createFirebaseAuthClient, createMockAuthClient, type AuthClient } from "@wayfin/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export enum BackendMode { Firebase = "firebase", Mock = "mock" }
export const backendMode = firebaseConfig.apiKey ? BackendMode.Firebase : BackendMode.Mock;

const firebaseApp = (): FirebaseApp => getApps()[0] ?? initializeApp(firebaseConfig);
const browserStorage = (): Storage | undefined => {
  try {
    return typeof window === "undefined" ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
};

let ds: DataSource | undefined;
export const getDataSource = (): DataSource =>
  (ds ??= backendMode === BackendMode.Firebase ? createFirestoreDataSource(firebaseApp()) : createMockDataSource({ storage: browserStorage() }));

let auth: AuthClient | undefined;
export const getAuthClient = (): AuthClient =>
  (auth ??= backendMode === BackendMode.Firebase ? createFirebaseAuthClient(firebaseApp()) : createMockAuthClient({ storage: browserStorage() }));

export const supportWhatsApp = (text: string) =>
  `https://wa.me/${process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP ?? "201000000000"}?text=${encodeURIComponent(text)}`;
