import { createMockDataSource, type DataSource } from "@wayfin/api";
import type { AuthClient } from "@wayfin/auth";
import { firebaseAuthClient, firebaseDataSource } from "@/lib/firebase";

export enum BackendMode { Firebase = "firebase", Mock = "mock" }
export const backendMode = process.env.NEXT_PUBLIC_FIREBASE_API_KEY ? BackendMode.Firebase : BackendMode.Mock;

let ds: DataSource | undefined;
export const getDataSource = (): DataSource => (ds ??= backendMode === BackendMode.Firebase ? firebaseDataSource() : createMockDataSource());

let auth: AuthClient | undefined;
export const getFirebaseAuthClient = (): AuthClient => (auth ??= firebaseAuthClient());

export const supportWhatsApp = (text: string) =>
  `https://wa.me/${process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP ?? "201000000000"}?text=${encodeURIComponent(text)}`;
