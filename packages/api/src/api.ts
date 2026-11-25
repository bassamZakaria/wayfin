import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Booking, Destination, Hotel, HotelOffer, SearchQuery, UserProfile } from "@wayfin/types";
import type { Place } from "@wayfin/types";
import { searchOffers } from "@wayfin/core";
import type { DataSource } from "./dataSource";

type Extra = { dataSource: DataSource };
type ErrorShape = { message: string };

const run = async <T>(fn: () => Promise<T>): Promise<{ data: T } | { error: ErrorShape }> => {
  try { return { data: await fn() }; } catch (e) { return { error: { message: e instanceof Error ? e.message : String(e) } }; }
};

/** One API definition shared by web, mobile and admin. Endpoints become hooks: useSearchHotelsQuery, … */
export const wayfinApi = createApi({
  reducerPath: "wayfinApi",
  baseQuery: fakeBaseQuery<ErrorShape>(),
  tagTypes: ["Destination", "Hotel", "Booking", "Profile"],
  endpoints: (b) => ({
    destinations: b.query<Destination[], void>({
      queryFn: (_a, { extra }) => run(() => (extra as Extra).dataSource.listDestinations()),
      providesTags: ["Destination"],
    }),
    searchHotels: b.query<HotelOffer[], SearchQuery>({
      queryFn: (q, { extra }) => run(async () => searchOffers(await (extra as Extra).dataSource.listHotels(q.destinationId), q)),
      providesTags: ["Hotel"],
    }),
    hotel: b.query<Hotel | null, string>({
      queryFn: (id, { extra }) => run(() => (extra as Extra).dataSource.getHotel(id)),
      providesTags: (_r, _e, id) => [{ type: "Hotel", id }],
    }),
    allHotels: b.query<Hotel[], void>({
      queryFn: (_a, { extra }) => run(() => (extra as Extra).dataSource.listHotels()),
      providesTags: ["Hotel"],
    }),
    suggestPlaces: b.query<Place[], string>({
      queryFn: (text, { extra }) => run(() => (extra as Extra).dataSource.suggestPlaces(text)),
      keepUnusedDataFor: 30,
    }),
    bookings: b.query<Booking[], string | undefined>({
      queryFn: (uid, { extra }) => run(() => (extra as Extra).dataSource.listBookings(uid)),
      providesTags: ["Booking"],
    }),
    createBooking: b.mutation<Booking, Parameters<DataSource["createBooking"]>[0]>({
      queryFn: (input, { extra }) => run(() => (extra as Extra).dataSource.createBooking(input)),
      invalidatesTags: ["Booking"],
    }),
    updateBookingStatus: b.mutation<Booking, { id: string; status: Booking["status"] }>({
      queryFn: ({ id, status }, { extra }) => run(() => (extra as Extra).dataSource.updateBookingStatus(id, status)),
      invalidatesTags: ["Booking"],
    }),
    upsertHotel: b.mutation<Hotel, Hotel>({
      queryFn: (h, { extra }) => run(() => (extra as Extra).dataSource.upsertHotel(h)),
      invalidatesTags: (_r, _e, h) => ["Hotel", { type: "Hotel", id: h.id }],
    }),
    profile: b.query<UserProfile | null, string>({
      queryFn: (uid, { extra }) => run(() => (extra as Extra).dataSource.getProfile(uid)),
      providesTags: ["Profile"],
    }),
    saveProfile: b.mutation<UserProfile, UserProfile>({
      queryFn: (p, { extra }) => run(() => (extra as Extra).dataSource.saveProfile(p)),
      invalidatesTags: ["Profile"],
    }),
  }),
});

export const {
  useDestinationsQuery, useSearchHotelsQuery, useHotelQuery, useAllHotelsQuery, useSuggestPlacesQuery,
  useBookingsQuery, useCreateBookingMutation, useUpdateBookingStatusMutation, useUpsertHotelMutation,
  useProfileQuery, useSaveProfileMutation,
} = wayfinApi;
