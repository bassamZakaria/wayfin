import { createApi, fetchBaseQuery, type BaseQueryFn, type FetchArgs, type FetchBaseQueryError } from "@reduxjs/toolkit/query/react";
import type {
  ContentPage, DestinationView, HotelContent, Locale, OnboardingContent, PageSlug, Plan, PlanView, PrebookResult, Promo,
  StayOffer, StaySearch, TravelPackage,
} from "@wayfin/types";
import type { Place } from "@wayfin/seed";

export type BackendExtra = { apiBaseUrl?: string };

const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = (args, api, extra) =>
  fetchBaseQuery({ baseUrl: (api.extra as BackendExtra).apiBaseUrl ?? "", credentials: "include" })(args, api, extra);

export enum BackendTag { Stay = "Stay" }

export const backendApi = createApi({
  reducerPath: "backendApi",
  baseQuery,
  tagTypes: [BackendTag.Stay],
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
    hotelContent: b.query<HotelContent, { id: string; locale: Locale }>({
      query: ({ id, locale }) => ({ url: `/api/hotels/${encodeURIComponent(id)}`, params: { locale } }),
    }),
    prebook: b.mutation<PrebookResult, string>({
      query: (offerId) => ({ url: "/api/prebook", method: "POST", body: { offerId } }),
    }),
    setMemberSession: b.mutation<void, Plan>({
      query: (plan) => ({ url: "/api/session", method: "POST", body: { plan } }),
      invalidatesTags: [BackendTag.Stay],
    }),
    destinations: b.query<DestinationView[], Locale>({ query: (locale) => ({ url: "/api/content/destinations", params: { locale } }) }),
    packages: b.query<TravelPackage[], Locale>({ query: (locale) => ({ url: "/api/content/packages", params: { locale } }) }),
    travelPackage: b.query<TravelPackage, { id: string; locale: Locale }>({
      query: ({ id, locale }) => ({ url: `/api/content/packages/${encodeURIComponent(id)}`, params: { locale } }),
    }),
    plans: b.query<PlanView[], Locale>({ query: (locale) => ({ url: "/api/content/plans", params: { locale } }) }),
    onboarding: b.query<OnboardingContent, Locale>({ query: (locale) => ({ url: "/api/content/onboarding", params: { locale } }) }),
    page: b.query<ContentPage, { slug: PageSlug; locale: Locale }>({
      query: ({ slug, locale }) => ({ url: `/api/content/pages/${slug}`, params: { locale } }),
    }),
    promo: b.query<Promo | null, Locale>({ query: (locale) => ({ url: "/api/content/promo", params: { locale } }) }),
  }),
});

export const {
  useSuggestPlacesQuery: useBackendPlacesQuery, useSearchStaysQuery, useStayRatesQuery, useHotelContentQuery, usePrebookMutation,
  useSetMemberSessionMutation, useDestinationsQuery: useDestinationViewsQuery, usePackagesQuery, useTravelPackageQuery,
  usePlansQuery, useOnboardingQuery, usePageQuery, usePromoQuery,
} = backendApi;
