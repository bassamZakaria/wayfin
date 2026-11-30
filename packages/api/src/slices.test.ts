import { describe, expect, it } from "vitest";
import { makeStore, searchActions } from "./index";

describe("price filter scope", () => {
  it("keeps the price range for the same search and clears it for a new one", () => {
    const store = makeStore();
    store.dispatch(searchActions.scopePrice("ist|2027-01-07|free"));
    store.dispatch(searchActions.setFilters({ priceMin: 100, priceMax: 900 }));
    store.dispatch(searchActions.scopePrice("ist|2027-01-07|free"));
    expect(store.getState().search.filters.priceMin).toBe(100);
    store.dispatch(searchActions.scopePrice("ist|2027-02-01|free"));
    expect(store.getState().search.filters).toMatchObject({ priceMin: undefined, priceMax: undefined });
  });
});
