import type { Booking, Hotel, Plan, TravelPackageRecord, UserProfile } from "@wayfin/types";
import { hotels, packageSeeds } from "@wayfin/seed";

export type Session = { id: string; plan: Plan; userId?: string };
export type Prebook = { sessionId: string; prebookId: string; offerId: string; total: number };

export type Database = {
  hotels: Map<string, Hotel>;
  packages: Map<string, TravelPackageRecord>;
  members: Map<string, UserProfile>;
  sessions: Map<string, Session>;
  bookings: Map<string, Booking>;
  prebooks: Map<string, Prebook>;
};

export const DATABASE = Symbol("Database");

const byId = <T extends { id: string }>(rows: T[]) => new Map(structuredClone(rows).map((r) => [r.id, r]));

// shortcut: in-memory tables seeded from @wayfin/seed reset on every restart, swap for Postgres behind the same repositories
export const createDatabase = (): Database => ({
  hotels: byId(hotels),
  packages: byId(packageSeeds),
  members: new Map(),
  sessions: new Map(),
  bookings: new Map(),
  prebooks: new Map(),
});
