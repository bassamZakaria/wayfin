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
  adults: z.number().int().min(1).max(9),
  children: z.number().int().min(0).max(6),
  rooms: z.number().int().min(1).max(5),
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

const DAY_MS = 86_400_000;
export const MAX_STAY_NIGHTS = 30;
const EARLIEST_YEAR = "2020";
const LATEST_YEAR = "2100";
const nights = (q: { checkIn: string; checkOut: string }) => (Date.parse(q.checkOut) - Date.parse(q.checkIn)) / DAY_MS;

export const StaySearch = SearchQuery.extend({ locale: z.enum(Locale) })
  .refine((q) => q.checkIn.slice(0, 4) >= EARLIEST_YEAR && q.checkOut.slice(0, 4) <= LATEST_YEAR, { message: "Dates are out of range", path: ["checkIn"] })
  .refine((q) => nights(q) >= 1 && nights(q) <= MAX_STAY_NIGHTS, { message: `Stays must be 1 to ${MAX_STAY_NIGHTS} nights`, path: ["checkOut"] });
export type StaySearch = z.infer<typeof StaySearch>;

export type PrebookResult = { offerId: string; prebookId: string; total: number; priceChanged: boolean; cancellationChanged: boolean };

export const SortKey = z.enum(["stars-desc", "price-asc", "price-desc", "saving-desc"]);
export type SortKey = z.infer<typeof SortKey>;

export const RefundFilter = z.enum(["refundable", "non-refundable"]);
export type RefundFilter = z.infer<typeof RefundFilter>;

export const Filters = z.object({
  text: z.string().optional(),
  sort: SortKey.default("stars-desc"),
  refund: z.array(RefundFilter).default([]),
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
export type BookingStatus = z.infer<typeof BookingStatus>;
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

export const Localized = z.object({ ar: z.string(), en: z.string() });
export type Localized = z.infer<typeof Localized>;
export const pick = (text: Localized, locale: Locale): string => text[locale];

export enum PageSlug { HowItWorks = "how-it-works", Faq = "faq", About = "about", Privacy = "privacy", Terms = "terms", Membership = "membership" }
export enum PackageExtra { AirportTransfer = "airport-transfer", Breakfast = "breakfast", VisaHelp = "visa-help", CityTour = "city-tour" }

export type DestinationView = {
  id: string; city: string; country: string; countryCode: string; imageUrl: string; blurb: string; trendingRank: number; hotelCount: number;
};
export type TravelPackage = {
  id: string; destinationId: string; hotelId: string; title: string; summary: string; nights: number; extras: PackageExtra[];
  priceTotal: number; publicTotal: number; currency: CurrencyCode; imageUrl: string; validFrom: string; validTo: string;
};
export type PlanView = { id: Plan; priceCents: number; perks: string[] };
export type PageSection = { heading: string; body: string };
export type ContentPage = { slug: PageSlug; title: string; intro: string; sections: PageSection[] };
export type Promo = { id: string; text: string; href: string; endsAt: string };
export type ReviewView = { name: string; stars: number; text: string };
export type Option<T extends string> = { value: T; label: string };
export type OnboardingContent = {
  currencies: Option<CurrencyCode>[];
  savingsByStay: { label: string; amountCents: number }[];
  frequencies: Option<z.infer<typeof TravelFrequency>>[];
  ages: Option<z.infer<typeof AgeBand>>[];
  styles: Option<z.infer<typeof HotelStyle>>[];
  reviews: ReviewView[];
  nationalities: Option<string>[];
  personas: Record<PersonaId, string>;
};

export enum PlaceKind { City = "city", Hotel = "hotel" }
export type Place = { id: string; kind: PlaceKind; label: string; sublabel: string; countryCode: string; destinationId: string };

export enum SupplierErrorCode { OfferExpired = "offer-expired", BadResponse = "bad-response", Unavailable = "unavailable" }
export enum ApiErrorCode { SessionUnknown = "session-unknown" }
export const ApiError = z.object({ message: z.string(), code: z.string().optional() });

export enum PersonaId { Explorer = "explorer", Regular = "regular", Occasional = "occasional" }

export const AccountSnapshot = z.object({ bookings: z.array(Booking), profiles: z.array(UserProfile) });
export type AccountSnapshot = z.infer<typeof AccountSnapshot>;

export const ProfileUpdate = z.object({
  fullName: z.string().trim().min(1).max(80),
  nationality: z.string().length(2),
  currency: CurrencyCode,
  quiz: QuizAnswers,
}).partial().strict();
export type ProfileUpdate = z.infer<typeof ProfileUpdate>;

export const SignIn = z.object({ email: z.string().trim().toLowerCase().email().max(200), name: z.string().trim().min(1).max(80).optional() }).strict();
export type SignIn = z.infer<typeof SignIn>;

const LeadGuest = z.string().trim().min(2).max(100);
const BookingTarget = z.object({ hotelId: z.string().min(1).max(200), search: StaySearch, leadGuest: LeadGuest });
export const CreateBooking = z.union([
  BookingTarget.extend({ prebookId: z.string().min(1).max(300) }).strict(),
  BookingTarget.extend({ packageId: z.string().min(1).max(200) }).strict(),
]);
export type CreateBooking = z.infer<typeof CreateBooking>;

export const TravelPackageRecord = z.object({
  id: z.string().min(1).max(200),
  destinationId: z.string().min(1),
  hotelId: z.string().min(1),
  title: Localized,
  summary: Localized,
  nights: z.number().int().min(1).max(MAX_STAY_NIGHTS),
  extras: z.array(z.enum(PackageExtra)),
  priceTotal: z.number().int().positive(),
  publicTotal: z.number().int().positive(),
  currency: CurrencyCode,
  image: z.string().url(),
  validFrom: z.string().date(),
  validTo: z.string().date(),
});
export type TravelPackageRecord = z.infer<typeof TravelPackageRecord>;

export const SessionToken = z.object({ token: z.string() });
export type SessionToken = z.infer<typeof SessionToken>;
