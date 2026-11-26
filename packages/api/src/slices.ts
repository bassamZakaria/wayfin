import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Filters, Plan, QuizAnswers, SearchQuery, Travellers } from "@wayfin/types";

export type SearchState = {
  destinationId?: string;
  destinationLabel?: string;
  checkIn?: string;
  checkOut?: string;
  travellers: Travellers;
  filters: Filters;
  priceScope?: string;
};

export const initialFilters: Filters = { sort: "stars-desc", refund: [], stars: [], text: undefined, priceMin: undefined, priceMax: undefined, visaReady: undefined };

const initialSearch: SearchState = { travellers: { adults: 1, children: 0, rooms: 1 }, filters: initialFilters };

export const searchSlice = createSlice({
  name: "search",
  initialState: initialSearch,
  reducers: {
    setWhere: (s, a: PayloadAction<{ id: string; label: string }>) => { s.destinationId = a.payload.id; s.destinationLabel = a.payload.label; },
    setDates: (s, a: PayloadAction<{ checkIn: string; checkOut: string }>) => { s.checkIn = a.payload.checkIn; s.checkOut = a.payload.checkOut; },
    setTravellers: (s, a: PayloadAction<Travellers>) => { s.travellers = a.payload; },
    setFilters: (s, a: PayloadAction<Partial<Filters>>) => { s.filters = { ...s.filters, ...a.payload }; },
    clearFilters: (s) => { s.filters = initialFilters; },
    scopePrice: (s, a: PayloadAction<string>) => {
      if (s.priceScope === a.payload) return;
      s.priceScope = a.payload;
      s.filters.priceMin = undefined;
      s.filters.priceMax = undefined;
    },
    clearSearch: () => initialSearch,
  },
});

export const selectSearchQuery = (s: { search: SearchState }): SearchQuery | null => {
  const { destinationId, checkIn, checkOut, travellers } = s.search;
  return destinationId && checkIn && checkOut ? { destinationId, checkIn, checkOut, travellers } : null;
};

export type SessionState = { uid?: string; displayName?: string; plan: Plan; quiz: QuizAnswers; onboarded: boolean };

export const sessionSlice = createSlice({
  name: "session",
  initialState: { plan: "free", quiz: {}, onboarded: false } as SessionState,
  reducers: {
    signedIn: (s, a: PayloadAction<{ uid: string; displayName?: string }>) => { s.uid = a.payload.uid; s.displayName = a.payload.displayName; },
    signedOut: (s) => { s.uid = undefined; s.displayName = undefined; s.plan = "free"; },
    setPlan: (s, a: PayloadAction<Plan>) => { s.plan = a.payload; },
    answerQuiz: (s, a: PayloadAction<Partial<QuizAnswers>>) => { s.quiz = { ...s.quiz, ...a.payload }; },
    finishOnboarding: (s) => { s.onboarded = true; },
  },
});

export const searchActions = searchSlice.actions;
export const sessionActions = sessionSlice.actions;
