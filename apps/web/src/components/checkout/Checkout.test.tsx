// @vitest-environment jsdom
import "@/testing/nav";
import { afterEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { backendApi, createMockDataSource, makeStore, sessionActions, wayfinApi } from "@wayfin/api";
import type { HotelContent, StayOffer } from "@wayfin/types";
import { renderWithProviders } from "@/testing/render";
import { push } from "@/testing/nav";
import { Checkout } from "./Checkout";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams("offer=o1&in=2027-03-10&out=2027-03-14&a=2&c=0&r=1") }));

const hotel: HotelContent = { id: "h1", destinationId: "lon", name: "Camden Lock Rooms", stars: 3, address: "Camden", about: "x", images: ["https://picsum.photos/a"], amenities: [] };
const rate = { offerId: "o1", roomName: "Double", refundable: true, publicTotal: 80_000, memberTotal: 72_500, currency: "USD" as const };
const offer: StayOffer = { hotel, nights: 4, best: rate, rates: [rate] };
const json = (body: unknown) => new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });
const user = { uid: "u1", email: "a@b.c", displayName: "Sara Ali", isAnonymous: false, isAdmin: false };

describe("Checkout", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("shows the new price and waits for a second confirm when the hotel changes it", async () => {
    vi.stubGlobal("fetch", vi.fn(async (req: Request) =>
      req.url.endsWith("/api/prebook") ? json({ offerId: "o1", prebookId: "pb", total: 75_400, priceChanged: true, cancellationChanged: false }) : json(offer)));
    const store = makeStore(createMockDataSource(), { apiBaseUrl: "http://localhost" });
    await store.dispatch(backendApi.util.upsertQueryData("memberSession", undefined, { plan: "annual" }));
    store.dispatch(sessionActions.signedIn({ uid: "u1", displayName: "Sara Ali" }));
    renderWithProviders(<Checkout hotel={hotel} />, { store, user });

    await userEvent.click(await screen.findByRole("button", { name: "Confirm booking" }));
    expect(await screen.findByText(/changed the price to \$754/)).toBeInTheDocument();
    const bookings = await store.dispatch(wayfinApi.endpoints.bookings.initiate("u1"));
    expect(bookings.data).toHaveLength(0);

    await userEvent.click(screen.getByRole("button", { name: "Book at $754" }));
    await waitFor(() => expect(push).toHaveBeenCalledWith(expect.stringMatching(/^\/trips\//)));
  });
});
