import { Booking, UserProfile, type AccountSnapshot, type Destination, type Hotel, type Place } from "@wayfin/types";
import type { DataSource } from "./dataSource";
import { newId } from "./ids";

const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms));
const code = () => Math.random().toString(36).slice(2, 8).toUpperCase();

export type KeyValueStorage = Pick<Storage, "getItem" | "setItem">;
const STORAGE_KEY = "wayfin:v1";
const cloneHotel = (h: Hotel): Hotel => JSON.parse(JSON.stringify(h)) as Hotel;

const load = (storage?: KeyValueStorage): AccountSnapshot => {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    const data: { bookings?: unknown[]; profiles?: unknown[] } = raw ? JSON.parse(raw) : {};
    return {
      bookings: (data.bookings ?? []).flatMap((b) => { const r = Booking.safeParse(b); return r.success ? [r.data] : []; }),
      profiles: (data.profiles ?? []).flatMap((p) => { const r = UserProfile.safeParse(p); return r.success ? [r.data] : []; }),
    };
  } catch {
    return { bookings: [], profiles: [] };
  }
};

/** In-memory backend over the seed data. Good for demos, tests and offline dev. */
export type MockCatalog = { destinations: Destination[]; hotels: Hotel[]; places: Place[] };
const EMPTY_CATALOG: MockCatalog = { destinations: [], hotels: [], places: [] };

// Catalog is injected so the web client bundle never ships the seed price table.
export const createMockDataSource = ({ storage, catalog = EMPTY_CATALOG }: { storage?: KeyValueStorage; catalog?: MockCatalog } = {}): DataSource => {
  const { destinations, places } = catalog;
  const hotels = new Map(catalog.hotels.map((h) => [h.id, cloneHotel(h)]));
  const saved = load(storage);
  const bookings = new Map<string, Booking>(saved.bookings.map((b) => [b.id, b]));
  const profiles = new Map<string, UserProfile>(saved.profiles.map((p) => [p.uid, p]));
  const persist = () => {
    try {
      storage?.setItem(STORAGE_KEY, JSON.stringify({ bookings: [...bookings.values()], profiles: [...profiles.values()] }));
    } catch {
      return;
    }
  };

  return {
    async listDestinations() { await delay(); return [...destinations].sort((a, b) => a.trendingRank - b.trendingRank); },
    async listHotels(destinationId) {
      await delay(600);
      return [...hotels.values()].filter((h) => !destinationId || h.destinationId === destinationId);
    },
    async getHotel(id) { await delay(); return hotels.get(id) ?? null; },
    async suggestPlaces(text) {
      const t = text.trim().toLowerCase();
      if (t.length < 2) return [];
      return places.filter((p) => p.label.toLowerCase().includes(t) || p.sublabel.toLowerCase().includes(t)).slice(0, 8);
    },
    async listBookings(uid) { await delay(); return [...bookings.values()].filter((b) => !uid || b.uid === uid); },
    async createBooking(input) {
      await delay();
      const b: Booking = { ...input, id: newId(), status: "confirmed", createdAt: new Date().toISOString(), voucherCode: `WF-${code()}`, pin: String(Math.floor(1000 + Math.random() * 9000)) };
      bookings.set(b.id, b);
      persist();
      return b;
    },
    async updateBookingStatus(id, status) {
      const b = bookings.get(id);
      if (!b) throw new Error(`Booking ${id} not found`);
      const next = { ...b, status };
      bookings.set(id, next);
      persist();
      return next;
    },
    async upsertHotel(h: Hotel) { hotels.set(h.id, h); return h; },
    async getProfile(uid) { return profiles.get(uid) ?? null; },
    async saveProfile(p) { profiles.set(p.uid, p); persist(); return p; },
  };
};
