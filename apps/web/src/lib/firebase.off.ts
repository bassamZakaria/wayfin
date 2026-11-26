import type { DataSource } from "@wayfin/api";
import type { AuthClient } from "@wayfin/auth";

// next.config aliases "@/lib/firebase" to this file when no Firebase key is set, so mock builds ship no Firebase SDK
const off = (): never => { throw new Error("Firebase is not configured"); };
export const firebaseDataSource: () => DataSource = off;
export const firebaseAuthClient: () => AuthClient = off;
