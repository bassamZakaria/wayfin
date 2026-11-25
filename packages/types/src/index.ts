import { z } from "zod";

export const CurrencyCode = z.enum(["USD", "EUR", "AED", "EGP"]);
export type CurrencyCode = z.infer<typeof CurrencyCode>;

export const Amenity = z.enum([
  "spa", "internet", "shower", "bath", "tea-coffee", "safe", "tv", "minibar", "pool", "gym", "breakfast", "parking",
]);
export type Amenity = z.infer<typeof Amenity>;

export const Destination = z.object({
  id: z.string(),
  city: z.string(),
  country: z.string(),
  countryCode: z.string().length(2),
  imageUrl: z.string().url(),
  trendingRank: z.number().int().nonnegative(),
});
export type Destination = z.infer<typeof Destination>;

export const Room = z.object({
  id: z.string(),
  name: z.string(),
  refundable: z.boolean(),
  /** public price per night in USD cents */
  publicNightly: z.number().int().positive(),
  /** member price per night in USD cents */
  memberNightly: z.number().int().positive(),
  maxGuests: z.number().int().positive(),
});
export type Room = z.infer<typeof Room>;

export const Hotel = z.object({
  id: z.string(),
  destinationId: z.string(),
  name: z.string(),
  stars: z.number().int().min(1).max(5),
  address: z.string(),
  about: z.string(),
  images: z.array(z.string().url()).min(1),
  amenities: z.array(Amenity),
  rooms: z.array(Room).min(1),
});
export type Hotel = z.infer<typeof Hotel>;

export const Travellers = z.object({
  adults: z.number().int().min(1),
  children: z.number().int().min(0),
  rooms: z.number().int().min(1),
});
export type Travellers = z.infer<typeof Travellers>;

export const SearchQuery = z.object({
  destinationId: z.string(),
  checkIn: z.string().date(),
  checkOut: z.string().date(),
  travellers: Travellers,
});
export type SearchQuery = z.infer<typeof SearchQuery>;

export enum Locale { Ar = "ar", En = "en" }
export const DEFAULT_LOCALE = Locale.Ar;

export const HotelContent = Hotel.omit({ rooms: true });
export type HotelContent = z.infer<typeof HotelContent>;

export const RateOffer = z.object({
  offerId: z.string(),
  roomName: z.string(),
  boardName: z.string().optional(),
  refundable: z.boolean(),
  cancelUntil: z.string().optional(),
  publicTotal: z.number().int().nonnegative(),
  memberTotal: z.number().int().nonnegative().optional(),
  currency: CurrencyCode,
});
export type RateOffer = z.infer<typeof RateOffer>;

export type StayOffer = { hotel: HotelContent; nights: number; best: RateOffer; rates: RateOffer[] };

export const StaySearch = SearchQuery.extend({ locale: z.enum(Locale) }).refine((q) => q.checkOut > q.checkIn, {
  message: "checkOut must be after checkIn",
  path: ["checkOut"],
});
export type StaySearch = z.infer<typeof StaySearch>;

export type PrebookResult = { offerId: string; prebookId: string; total: number; priceChanged: boolean; cancellationChanged: boolean };

export const SortKey = z.enum(["stars-desc", "price-asc", "price-desc", "saving-desc"]);
export type SortKey = z.infer<typeof SortKey>;

export const Filters = z.object({
  text: z.string().optional(),
  sort: SortKey.default("stars-desc"),
  refund: z.array(z.enum(["refundable", "non-refundable"])).default([]),
  stars: z.array(z.number().int().min(1).max(5)).default([]),
  priceMin: z.number().int().nonnegative().optional(),
  priceMax: z.number().int().nonnegative().optional(),
  /** Visa-ready mode: only free-cancellation rooms, so a refused visa costs nothing. */
  visaReady: z.boolean().optional(),
});
export type Filters = z.infer<typeof Filters>;

/** One row on the results screen: the cheapest matching room of a hotel, priced for the stay. */
export type HotelOffer = {
  hotel: Hotel;
  room: Room;
  nights: number;
  publicTotal: number;
  memberTotal: number;
  savingPercent: number;
  /** Cheapest free-cancellation alternative, used by visa-ready mode. Absent when the hotel has none that fits. */
  refundableOffer?: HotelOffer;
};

export const Plan = z.enum(["free", "monthly", "annual"]);
export type Plan = z.infer<typeof Plan>;

export const TravelFrequency = z.enum(["yearly-or-less", "2-3", "4-6", "6-plus", "monthly", "more-than-monthly"]);
export const AgeBand = z.enum(["18-28", "29-44", "45-60", "61-plus"]);
export const HotelStyle = z.enum(["five-star", "four-star", "three-star", "varies"]);

export const QuizAnswers = z.object({
  nationality: z.string().optional(),
  currency: CurrencyCode.optional(),
  frequency: TravelFrequency.optional(),
  age: AgeBand.optional(),
  style: HotelStyle.optional(),
});
export type QuizAnswers = z.infer<typeof QuizAnswers>;

export const UserProfile = z.object({
  uid: z.string(),
  fullName: z.string(),
  email: z.string().email().optional(),
  nationality: z.string().optional(),
  currency: CurrencyCode.default("USD"),
  plan: Plan.default("free"),
  planRenewsAt: z.string().datetime().optional(),
  quiz: QuizAnswers.default({}),
  isAdmin: z.boolean().default(false),
});
export type UserProfile = z.infer<typeof UserProfile>;

export const BookingStatus = z.enum(["confirmed", "cancelled", "refunded"]);
export const Booking = z.object({
  id: z.string(),
  uid: z.string(),
  hotelId: z.string(),
  roomId: z.string(),
  checkIn: z.string().date(),
  checkOut: z.string().date(),
  travellers: Travellers,
  total: z.number().int().positive(),
  currency: CurrencyCode,
  status: BookingStatus,
  createdAt: z.string().datetime(),
  voucherCode: z.string(),
  /** Hotel confirmation PIN, shown on the embassy-ready confirmation. */
  pin: z.string().regex(/^\d{4}$/),
  leadGuest: z.string().min(1),
  offerId: z.string().optional(),
  hotelName: z.string().optional(),
  roomName: z.string().optional(),
});
export type Booking = z.infer<typeof Booking>;
