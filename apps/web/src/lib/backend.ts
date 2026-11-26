import { createMockDataSource, type DataSource } from "@wayfin/api";
import { createMockAuthClient, type AuthClient } from "@wayfin/auth";
import { firebaseAuthClient, firebaseDataSource } from "@/lib/firebase";

export enum BackendMode { Firebase = "firebase", Mock = "mock" }
export const backendMode = process.env.NEXT_PUBLIC_FIREBASE_API_KEY ? BackendMode.Firebase : BackendMode.Mock;

const browserStorage = (): Storage | undefined => {
  try {
    return typeof window === "undefined" ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
};

let ds: DataSource | undefined;
export const getDataSource = (): DataSource =>
  (ds ??= backendMode === BackendMode.Firebase ? firebaseDataSource() : createMockDataSource({ storage: browserStorage() }));

let auth: AuthClient | undefined;
export const getAuthClient = (): AuthClient =>
  (auth ??= backendMode === BackendMode.Firebase ? firebaseAuthClient() : createMockAuthClient({ storage: browserStorage() }));

export const supportWhatsApp = (text: string) =>
  `https://wa.me/${process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP ?? "201000000000"}?text=${encodeURIComponent(text)}`;
