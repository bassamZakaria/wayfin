import { destinations, hotels, places } from "@wayfin/seed";
import { getApps, initializeApp } from "firebase/app";
import { createFirestoreDataSource, createMockDataSource, type DataSource } from "@wayfin/api";
import { createFirebaseAuthClient, createMockAuthClient, type AuthClient } from "@wayfin/auth";

const cfg = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};
export const backendMode = cfg.apiKey ? "firebase" : "mock";
const app = () => getApps()[0] ?? initializeApp(cfg);

let ds: DataSource | undefined;
export const getDataSource = () => (ds ??= backendMode === "firebase" ? createFirestoreDataSource(app(), { places }) : createMockDataSource({ catalog: { destinations, hotels, places } }));
let auth: AuthClient | undefined;
// TODO(firebase on native): initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) }) and
// expo-auth-session for Google/Apple, then pass that Auth instance to createFirebaseAuthClient.
export const getAuthClient = () => (auth ??= backendMode === "firebase" ? createFirebaseAuthClient(app()) : createMockAuthClient());
