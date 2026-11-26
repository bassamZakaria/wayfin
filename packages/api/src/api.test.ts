import { describe, expect, it } from "vitest";
import { destinations, hotels, places } from "@wayfin/seed";
import { createMockDataSource, makeStore, searchActions, selectSearchQuery, wayfinApi } from "./index";

describe("api + store", () => {
  it("searches hotels through RTK Query with the mock data source", async () => {
    const store = makeStore(createMockDataSource({ catalog: { destinations, hotels, places } }));
    store.dispatch(searchActions.setWhere({ id: "ist", label: "Istanbul" }));
    store.dispatch(searchActions.setDates({ checkIn: "2027-01-07", checkOut: "2027-01-10" }));
    const q = selectSearchQuery(store.getState());
    expect(q).not.toBeNull();
    const res = await store.dispatch(wayfinApi.endpoints.searchHotels.initiate(q!));
    expect(res.data?.length).toBeGreaterThan(0);
    expect(res.data?.every((o) => o.nights === 3)).toBe(true);
  });

  it("creates a booking and lists it for the user", async () => {
    const store = makeStore(createMockDataSource({ catalog: { destinations, hotels, places } }));
    await store.dispatch(wayfinApi.endpoints.createBooking.initiate({
      uid: "u1", hotelId: "x", roomId: "y", checkIn: "2027-01-07", checkOut: "2027-01-10",
      travellers: { adults: 1, children: 0, rooms: 1 }, total: 1000, currency: "USD", leadGuest: "Test Guest",
    }));
    const list = await store.dispatch(wayfinApi.endpoints.bookings.initiate("u1"));
    expect(list.data).toHaveLength(1);
    expect(list.data?.[0]?.voucherCode).toMatch(/^WF-/);
    expect(list.data?.[0]?.pin).toMatch(/^\d{4}$/);
  });
});

describe("price filter scope", () => {
  it("keeps the price range for the same search and clears it for a new one", () => {
    const store = makeStore(createMockDataSource());
    store.dispatch(searchActions.scopePrice("ist|2027-01-07|free"));
    store.dispatch(searchActions.setFilters({ priceMin: 100, priceMax: 900 }));
    store.dispatch(searchActions.scopePrice("ist|2027-01-07|free"));
    expect(store.getState().search.filters.priceMin).toBe(100);
    store.dispatch(searchActions.scopePrice("ist|2027-02-01|free"));
    expect(store.getState().search.filters).toMatchObject({ priceMin: undefined, priceMax: undefined });
  });
});
