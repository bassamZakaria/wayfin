import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { createApi, fetchBaseQuery, type BaseQueryFn, type FetchArgs, type FetchBaseQueryError, type FetchBaseQueryMeta } from "@reduxjs/toolkit/query/react";
import type { Booking, BookingStatus, Hotel, TravelPackageRecord, UserProfile } from "@wayfin/types";

export const ADMIN_PROXY_PATH = "/api/admin";

export enum AdminCollection { Hotels = "hotels", Bookings = "bookings", Members = "members", Packages = "packages" }

export enum AdminTag { Hotel = "Hotel", Booking = "Booking", Member = "Member", Package = "Package" }

type AdminExtra = { adminBaseUrl: string };

const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError, object, FetchBaseQueryMeta> = (args, api, extra) =>
  fetchBaseQuery({ baseUrl: (api.extra as AdminExtra).adminBaseUrl })(args, api, extra);

const at = (collection: AdminCollection, id: string) => `/${collection}/${encodeURIComponent(id)}`;

export const adminApi = createApi({
  reducerPath: "adminApi",
  baseQuery,
  tagTypes: [AdminTag.Hotel, AdminTag.Booking, AdminTag.Member, AdminTag.Package],
  endpoints: (b) => ({
    hotels: b.query<Hotel[], void>({ query: () => `/${AdminCollection.Hotels}`, providesTags: [AdminTag.Hotel] }),
    hotel: b.query<Hotel, string>({ query: (id) => at(AdminCollection.Hotels, id), providesTags: [AdminTag.Hotel] }),
    saveHotel: b.mutation<Hotel, Hotel>({
      query: (hotel) => ({ url: at(AdminCollection.Hotels, hotel.id), method: "PUT", body: hotel }),
      invalidatesTags: [AdminTag.Hotel],
    }),
    bookings: b.query<Booking[], void>({ query: () => `/${AdminCollection.Bookings}`, providesTags: [AdminTag.Booking] }),
    setBookingStatus: b.mutation<Booking, { id: string; status: BookingStatus }>({
      query: ({ id, status }) => ({ url: at(AdminCollection.Bookings, id), method: "PATCH", body: { status } }),
      onQueryStarted: (_arg, { dispatch, queryFulfilled }) =>
        queryFulfilled.then(({ data }) => {
          dispatch(adminApi.util.updateQueryData("bookings", undefined, (rows) => {
            const i = rows.findIndex((r) => r.id === data.id);
            if (i >= 0) rows[i] = data;
          }));
        }, () => undefined),
    }),
    members: b.query<UserProfile[], void>({ query: () => `/${AdminCollection.Members}`, providesTags: [AdminTag.Member] }),
    packages: b.query<TravelPackageRecord[], void>({ query: () => `/${AdminCollection.Packages}`, providesTags: [AdminTag.Package] }),
    package: b.query<TravelPackageRecord, string>({ query: (id) => at(AdminCollection.Packages, id), providesTags: [AdminTag.Package] }),
    savePackage: b.mutation<TravelPackageRecord, TravelPackageRecord>({
      query: (record) => ({ url: at(AdminCollection.Packages, record.id), method: "PUT", body: record }),
      invalidatesTags: [AdminTag.Package],
    }),
    deletePackage: b.mutation<void, string>({
      query: (id) => ({ url: at(AdminCollection.Packages, id), method: "DELETE" }),
      invalidatesTags: [AdminTag.Package],
    }),
  }),
});

export const {
  useHotelsQuery: useAdminHotelsQuery, useHotelQuery: useAdminHotelQuery, useSaveHotelMutation: useAdminSaveHotelMutation,
  useBookingsQuery: useAdminBookingsQuery, useSetBookingStatusMutation: useAdminSetBookingStatusMutation,
  useMembersQuery: useAdminMembersQuery, usePackagesQuery: useAdminPackagesQuery, usePackageQuery: useAdminPackageQuery,
  useSavePackageMutation: useAdminSavePackageMutation, useDeletePackageMutation: useAdminDeletePackageMutation,
} = adminApi;

export const makeAdminStore = (adminBaseUrl: string = ADMIN_PROXY_PATH) => {
  const store = configureStore({
    reducer: { [adminApi.reducerPath]: adminApi.reducer },
    middleware: (gdm) => gdm({ thunk: { extraArgument: { adminBaseUrl } satisfies AdminExtra } }).concat(adminApi.middleware),
  });
  setupListeners(store.dispatch);
  return store;
};

export type AdminStore = ReturnType<typeof makeAdminStore>;
