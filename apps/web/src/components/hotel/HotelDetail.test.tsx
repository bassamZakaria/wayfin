// @vitest-environment jsdom
import "@/testing/nav";
import { afterEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { backendApi, createMockDataSource, makeStore } from "@wayfin/api";
import { Amenity, CurrencyCode, Plan, type HotelContent, type StayOffer } from "@wayfin/types";
import { renderWithProviders } from "@/testing/render";
import { HotelDetail } from "./HotelDetail";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams("in=2027-03-10&out=2027-03-14&a=2&c=0&r=1") }));

const hotel: HotelContent = { id: "h1", destinationId: "ist", name: "Galata Courtyard Suites", stars: 4, address: "Beyoğlu, Istanbul", about: "Nice.", images: ["https://picsum.photos/a"], amenities: [Amenity.enum.spa] };
const rate = { offerId: "o1", roomName: "Double", refundable: true, publicTotal: 88_600, currency: CurrencyCode.enum.USD };
const offer = (member: boolean): StayOffer => {
  const r = member ? { ...rate, memberTotal: 72_500 } : rate;
  return { hotel, nights: 4, best: r, rates: [r] };
};
const serve = (body: unknown) => vi.stubGlobal("fetch", vi.fn(async (req: Request) => new Response(JSON.stringify(req.url.includes("/api/content/") ? [] : body), { headers: { "content-type": "application/json" } })));
const user = { uid: "u1", email: "a@b.c", displayName: "Sara", isAnonymous: false, isAdmin: false };

describe("HotelDetail", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("asks signed-out guests to sign in and hides the member price", async () => {
    serve(offer(false));
    renderWithProviders(<HotelDetail hotel={hotel} />);
    expect(await screen.findByRole("link", { name: "Sign in to book" })).toBeInTheDocument();
    expect(screen.queryByText("$725")).not.toBeInTheDocument();
  });
  it("shows members their saving and lets them book", async () => {
    serve(offer(true));
    const store = makeStore(createMockDataSource(), { apiBaseUrl: "http://localhost" });
    await store.dispatch(backendApi.util.upsertQueryData("memberSession", undefined, { plan: Plan.enum.annual }));
    renderWithProviders(<HotelDetail hotel={hotel} />, { store, user });
    expect(await screen.findByText("You save $161")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Book now" })).toHaveAttribute("href", expect.stringContaining("/book/h1?offer=o1"));
  });
});
