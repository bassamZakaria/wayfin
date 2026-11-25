import type { FirebaseApp } from "firebase/app";
import { collection, doc, getDoc, getDocs, getFirestore, query, setDoc, updateDoc, where } from "firebase/firestore";
import { Booking, Destination, Hotel, UserProfile } from "@wayfin/types";
import type { DataSource } from "./dataSource";
import type { Place } from "@wayfin/types";
import { newId } from "./ids";

const code = () => Math.random().toString(36).slice(2, 8).toUpperCase();

/** Firestore backend. Collections: destinations, hotels, bookings, users. Seed with `pnpm --filter @wayfin/admin seed`. */
export const createFirestoreDataSource = (app: FirebaseApp, { places = [] }: { places?: Place[] } = {}): DataSource => {
  const db = getFirestore(app);
  return {
    async listDestinations() {
      const snap = await getDocs(collection(db, "destinations"));
      return snap.docs.map((d) => Destination.parse(d.data())).sort((a, b) => a.trendingRank - b.trendingRank);
    },
    async listHotels(destinationId) {
      const ref = collection(db, "hotels");
      const snap = await getDocs(destinationId ? query(ref, where("destinationId", "==", destinationId)) : ref);
      return snap.docs.map((d) => Hotel.parse(d.data()));
    },
    async getHotel(id) {
      const snap = await getDoc(doc(db, "hotels", id));
      return snap.exists() ? Hotel.parse(snap.data()) : null;
    },
    // TODO: move to a search index (Algolia/Typesense/OpenSearch) once hotels outgrow the seed list.
    async suggestPlaces(text) {
      const t = text.trim().toLowerCase();
      return t.length < 2 ? [] : places.filter((p) => p.label.toLowerCase().includes(t)).slice(0, 8);
    },
    async listBookings(uid) {
      const ref = collection(db, "bookings");
      const snap = await getDocs(uid ? query(ref, where("uid", "==", uid)) : ref);
      return snap.docs.map((d) => Booking.parse(d.data()));
    },
    async createBooking(input) {
      const b: Booking = { ...input, id: newId(), status: "confirmed", createdAt: new Date().toISOString(), voucherCode: `WF-${code()}`, pin: String(Math.floor(1000 + Math.random() * 9000)) };
      await setDoc(doc(db, "bookings", b.id), b);
      return b;
    },
    async updateBookingStatus(id, status) {
      await updateDoc(doc(db, "bookings", id), { status });
      const snap = await getDoc(doc(db, "bookings", id));
      return Booking.parse(snap.data());
    },
    async upsertHotel(h) { await setDoc(doc(db, "hotels", h.id), Hotel.parse(h)); return h; },
    async getProfile(uid) {
      const snap = await getDoc(doc(db, "users", uid));
      return snap.exists() ? UserProfile.parse(snap.data()) : null;
    },
    async saveProfile(p) { await setDoc(doc(db, "users", p.uid), UserProfile.parse(p)); return p; },
  };
};
