import { createApi, fetchBaseQuery, type BaseQueryFn, type FetchArgs, type FetchBaseQueryError, type FetchBaseQueryMeta } from "@reduxjs/toolkit/query/react";
import {
  ApiError, ApiErrorCode, Plan, type Booking, type CreateBooking, type DestinationView, type HotelContent, type Locale, type OnboardingContent, type PlanView, type PrebookResult,
  type ProfileUpdate, type Promo, type SignIn, type StayOffer, type StaySearch, type TravelPackage, type UserProfile,
} from "@wayfin/types";
import type { Place } from "@wayfin/types";

export type BackendExtra = { apiBaseUrl?: string; getToken?: () => Promise<string | undefined>; renewToken?: () => Promise<unknown> };

const UNAUTHORIZED = 401;

type Result = Awaited<ReturnType<ReturnType<typeof fetchBaseQuery>>>;

const sessionUnknown = ({ error, data, meta }: Result): boolean =>
  meta?.response?.status === UNAUTHORIZED && ApiError.safeParse(error && "data" in error ? error.data : data).data?.code === ApiErrorCode.SessionUnknown;

// Native clients authenticate with a bearer token instead of the wf_sid cookie, so they must not send or store cookies.
const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError, object, FetchBaseQueryMeta> = async (args, api, extra) => {
  const { apiBaseUrl = "", getToken, renewToken } = api.extra as BackendExtra;
  let sent: string | undefined;
  const send = async () => fetchBaseQuery({
    baseUrl: apiBaseUrl,
    credentials: getToken ? "omit" : "include",
    prepareHeaders: async (headers) => {
      sent = await getToken?.();
      if (sent) headers.set("authorization", `Bearer ${sent}`);
      return headers;
    },
  })(args, api, extra);
  const first = await send();
  if (!renewToken || !sessionUnknown(first)) return first;
  const now = await getToken?.();
  const renewed = now && now !== sent ? Promise.resolve() : renewToken();
  return renewed.then(send, () => first);
};

export const MEMBER_SESSION_KEY = "member-session";

export enum BackendTag { Stay = "Stay", Session = "Session", Booking = "Booking", Profile = "Profile" }

// A failed request reaches the caller through the mutation result; RTK rethrows an uncaught queryFulfilled as an unhandled rejection.
const afterSuccess = <T>(queryFulfilled: Promise<{ data: T }>, run: (data: T) => void | Promise<void>): Promise<void> =>
  queryFulfilled.then(({ data }) => run(data), () => undefined);

export const backendApi = createApi({
  reducerPath: "backendApi",
  baseQuery,
  tagTypes: [BackendTag.Stay, BackendTag.Session, BackendTag.Booking, BackendTag.Profile],
  endpoints: (b) => ({
    suggestPlaces: b.query<Place[], { q: string; locale: Locale }>({
      query: ({ q, locale }) => ({ url: "/api/places", params: { q, locale } }),
      keepUnusedDataFor: 30,
    }),
    searchStays: b.query<StayOffer[], StaySearch>({
      query: (body) => ({ url: "/api/stays", method: "POST", body }),
      keepUnusedDataFor: 300,
      providesTags: [BackendTag.Stay],
    }),
    stayRates: b.query<StayOffer, { hotelId: string; search: StaySearch }>({
      query: (body) => ({ url: "/api/rates", method: "POST", body }),
      providesTags: [BackendTag.Stay],
    }),
    prebook: b.mutation<PrebookResult, string>({
      query: (offerId) => ({ url: "/api/prebook", method: "POST", body: { offerId } }),
    }),
    memberSession: b.query<{ plan: Plan }, void>({ query: () => "/api/session", providesTags: [BackendTag.Session], keepUnusedDataFor: Infinity }),
    setMemberSession: b.mutation<void, Plan>({
      query: (plan) => ({ url: "/api/session", method: "POST", body: { plan } }),
      invalidatesTags: [BackendTag.Stay, BackendTag.Session],
      onQueryStarted: async (plan, { dispatch, queryFulfilled }) => {
        const patch = dispatch(backendApi.util.updateQueryData("memberSession", undefined, (d) => { d.plan = plan; }));
        await queryFulfilled.catch(() => patch.undo());
      },
    }),
    profile: b.query<UserProfile | null, void>({
      query: () => ({ url: "/api/profile", validateStatus: (res) => res.ok || res.status === UNAUTHORIZED }),
      transformResponse: (body: UserProfile, meta) => (meta?.response?.status === UNAUTHORIZED ? null : body),
      providesTags: [BackendTag.Profile],
    }),
    saveProfile: b.mutation<UserProfile, ProfileUpdate>({
      query: (body) => ({ url: "/api/profile", method: "PUT", body }),
      onQueryStarted: (_patch, { dispatch, queryFulfilled }) =>
        afterSuccess(queryFulfilled, (data) => { dispatch(backendApi.util.upsertQueryEntries([{ endpointName: "profile", arg: undefined, value: data }])); }),
    }),
    signIn: b.mutation<UserProfile, SignIn>({
      query: (body) => ({ url: "/api/session/sign-in", method: "POST", body }),
      invalidatesTags: [BackendTag.Stay, BackendTag.Session, BackendTag.Booking],
      onQueryStarted: (_input, { dispatch, queryFulfilled }) =>
        afterSuccess(queryFulfilled, (data) => { dispatch(backendApi.util.upsertQueryEntries([{ endpointName: "profile", arg: undefined, value: data }])); }),
    }),
    signOut: b.mutation<void, void>({
      query: () => ({ url: "/api/session/sign-out", method: "POST", body: {} }),
      onQueryStarted: (_input, { dispatch, queryFulfilled, extra }) =>
        afterSuccess(queryFulfilled, async () => {
          await (extra as BackendExtra).renewToken?.().catch(() => undefined);
          dispatch(backendApi.util.resetApiState());
        }),
    }),
    myBookings: b.query<Booking[], void>({ query: () => "/api/bookings", providesTags: [BackendTag.Booking] }),
    booking: b.query<Booking, string>({ query: (id) => `/api/bookings/${encodeURIComponent(id)}`, providesTags: [BackendTag.Booking] }),
    createBooking: b.mutation<Booking, CreateBooking>({
      query: (body) => ({ url: "/api/bookings", method: "POST", body }),
      invalidatesTags: [BackendTag.Booking],
    }),
    destinations: b.query<DestinationView[], Locale>({ query: (locale) => ({ url: "/api/content/destinations", params: { locale } }) }),
    travelPackage: b.query<TravelPackage, { id: string; locale: Locale }>({
      query: ({ id, locale }) => ({ url: `/api/content/packages/${encodeURIComponent(id)}`, params: { locale } }),
    }),
    plans: b.query<PlanView[], Locale>({ query: (locale) => ({ url: "/api/content/plans", params: { locale } }) }),
    onboarding: b.query<OnboardingContent, Locale>({ query: (locale) => ({ url: "/api/content/onboarding", params: { locale } }) }),
    hotelContent: b.query<HotelContent, { id: string; locale: Locale }>({
      query: ({ id, locale }) => ({ url: `/api/hotels/${encodeURIComponent(id)}`, params: { locale } }),
    }),
    travelPackages: b.query<TravelPackage[], Locale>({ query: (locale) => ({ url: "/api/content/packages", params: { locale } }) }),
    promo: b.query<Promo | null, Locale>({ query: (locale) => ({ url: "/api/content/promo", params: { locale } }) }),
  }),
});

export const {
  useSuggestPlacesQuery: useBackendPlacesQuery, useSearchStaysQuery, useStayRatesQuery, usePrebookMutation,
  useSetMemberSessionMutation, useMemberSessionQuery, useDestinationsQuery: useDestinationViewsQuery, useTravelPackageQuery,
  usePlansQuery, useOnboardingQuery, useProfileQuery: useMyProfileQuery, useSaveProfileMutation: useSaveMyProfileMutation,
  useSignInMutation, useSignOutMutation, useMyBookingsQuery, useBookingQuery, useCreateBookingMutation: useBookMutation,
  useHotelContentQuery, useTravelPackagesQuery, usePromoQuery,
} = backendApi;

export const usePlan = (): Plan => useMemberSessionQuery().data?.plan ?? Plan.enum.free;
