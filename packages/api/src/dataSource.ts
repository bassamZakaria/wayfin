import type { Booking, Destination, Hotel, UserProfile } from "@wayfin/types";
import type { Place } from "@wayfin/types";

/**
 * The only seam between the apps and the backend. Web, mobile and admin talk to RTK Query,
 * RTK Query talks to a DataSource. Swap mock ⇄ Firestore ⇄ a real REST API without touching UI.
 */
export interface DataSource {
  listDestinations(): Promise<Destination[]>;
  listHotels(destinationId?: string): Promise<Hotel[]>;
  getHotel(id: string): Promise<Hotel | null>;
  suggestPlaces(text: string): Promise<Place[]>;
  listBookings(uid?: string): Promise<Booking[]>;
  createBooking(input: Omit<Booking, "id" | "createdAt" | "voucherCode" | "status" | "pin">): Promise<Booking>;
  updateBookingStatus(id: string, status: Booking["status"]): Promise<Booking>;
  upsertHotel(hotel: Hotel): Promise<Hotel>;
  getProfile(uid: string): Promise<UserProfile | null>;
  saveProfile(profile: UserProfile): Promise<UserProfile>;
}
