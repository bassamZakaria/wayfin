import { createApi, fetchBaseQuery, type BaseQueryFn, type FetchArgs, type FetchBaseQueryError } from "@reduxjs/toolkit/query/react";
import { Plan, type DestinationView, type Locale, type OnboardingContent, type PlanView, type PrebookResult, type StayOffer, type StaySearch, type TravelPackage } from "@wayfin/types";
import type { Place } from "@wayfin/types";

export type BackendExtra = { apiBaseUrl?: string };

const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = (args, api, extra) =>
  fetchBaseQuery({ baseUrl: (api.extra as BackendExtra).apiBaseUrl ?? "", credentials: "include" })(args, api, extra);

export const MEMBER_SESSION_KEY = "member-session";

export enum BackendTag { Stay = "Stay", Session = "Session" }

export const backendApi = createApi({
  reducerPath: "backendApi",
  baseQuery,
  tagTypes: [BackendTag.Stay, BackendTag.Session],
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
    destinations: b.query<DestinationView[], Locale>({ query: (locale) => ({ url: "/api/content/destinations", params: { locale } }) }),
    travelPackage: b.query<TravelPackage, { id: string; locale: Locale }>({
      query: ({ id, locale }) => ({ url: `/api/content/packages/${encodeURIComponent(id)}`, params: { locale } }),
    }),
    plans: b.query<PlanView[], Locale>({ query: (locale) => ({ url: "/api/content/plans", params: { locale } }) }),
    onboarding: b.query<OnboardingContent, Locale>({ query: (locale) => ({ url: "/api/content/onboarding", params: { locale } }) }),
  }),
});

export const {
  useSuggestPlacesQuery: useBackendPlacesQuery, useSearchStaysQuery, useStayRatesQuery, usePrebookMutation,
  useSetMemberSessionMutation, useMemberSessionQuery, useDestinationsQuery: useDestinationViewsQuery, useTravelPackageQuery,
  usePlansQuery, useOnboardingQuery,
} = backendApi;

export const usePlan = (): Plan => useMemberSessionQuery().data?.plan ?? Plan.enum.free;
