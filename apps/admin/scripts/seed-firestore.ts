/**
 * Seed Firestore with destinations + hotels.
 * Usage: set NEXT_PUBLIC_FIREBASE_* in apps/admin/.env.local, sign-in rules allow writes for admins, then:
 *   pnpm --filter @wayfin/admin seed
 */
import { initializeApp } from "firebase/app";
import { doc, getFirestore, writeBatch } from "firebase/firestore";
import { destinations, hotels } from "@wayfin/seed";

const app = initializeApp({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
});
const db = getFirestore(app);
const batch = writeBatch(db);
destinations.forEach((d) => batch.set(doc(db, "destinations", d.id), d));
hotels.forEach((h) => batch.set(doc(db, "hotels", h.id), h));
await batch.commit();
console.log(`Seeded ${destinations.length} destinations and ${hotels.length} hotels.`);
process.exit(0);
