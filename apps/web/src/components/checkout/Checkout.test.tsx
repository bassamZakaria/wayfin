// @vitest-environment jsdom
import "@/testing/nav";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { backendApi, createMockDataSource, makeStore } from "@wayfin/api";
import { CurrencyCode, Plan, type HotelContent, type StayOffer } from "@wayfin/types";
import { renderWithProviders } from "@/testing/render";
import { push } from "@/testing/nav";
import { Checkout } from "./Checkout";

const nav = vi.hoisted(() => ({ query: "" }));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(nav.query) }));

const hotel: HotelContent = { id: "h1", destinationId: "lon", name: "Camden Lock Rooms", stars: 3, address: "Camden", about: "x", images: ["https://picsum.photos/a"], amenities: [] };
const rate = { offerId: "o1", roomName: "Double", refundable: true, publicTotal: 80_000, memberTotal: 72_500, currency: CurrencyCode.enum.USD };
const offer: StayOffer = { hotel, nights: 4, best: rate, rates: [rate] };
const json = (body: unknown) => new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });
const user = { uid: "u1", email: "a@b.c", displayName: "Sara Ali", isAnonymous: false, isAdmin: false };

const member = async () => {
  const store = makeStore(createMockDataSource(), { apiBaseUrl: "http://localhost" });
  await store.dispatch(backendApi.util.upsertQueryData("memberSession", undefined, { plan: Plan.enum.annual }));
  return store;
};

describe("Checkout", () => {
  afterEach(() => vi.unstubAllGlobals());
  beforeEach(() => { nav.query = "offer=o1&in=2027-03-10&out=2027-03-14&a=2&c=0&r=1"; });

  it("says a deal link is gone when the deal does not exist", async () => {
    nav.query = "package=nope&in=2027-03-10&out=2027-03-14&a=2&c=0&r=1";
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ message: "x" }), { status: 404, headers: { "content-type": "application/json" } })));
    renderWithProviders(<Checkout hotel={hotel} />, { store: await member(), user });
    expect(await screen.findByText(/This offer has expired/)).toBeInTheDocument();
  });
  it("offers a retry when the deal cannot be loaded", async () => {
    nav.query = "package=p1&in=2027-03-10&out=2027-03-14&a=2&c=0&r=1";
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 500, headers: { "content-type": "application/json" } })));
    renderWithProviders(<Checkout hotel={hotel} />, { store: await member(), user });
    expect(await screen.findByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("shows the new price and books the confirmed prebook on a second confirm", async () => {
    const fetchMock = vi.fn(async (req: Request) => {
      if (req.url.endsWith("/api/prebook")) return json({ offerId: "o1", prebookId: "pb-1", total: 75_400, priceChanged: true, cancellationChanged: false });
      if (req.url.endsWith("/api/bookings")) return json({ id: "b1" });
      return json(offer);
    });
    vi.stubGlobal("fetch", fetchMock);
    renderWithProviders(<Checkout hotel={hotel} />, { store: await member(), user });
    const bookingCalls = () => fetchMock.mock.calls.filter(([req]) => req.url.endsWith("/api/bookings"));

    await userEvent.click(await screen.findByRole("button", { name: "Confirm booking" }));
    expect(await screen.findByText(/changed the price to \$754/)).toBeInTheDocument();
    expect(bookingCalls()).toHaveLength(0);

    await userEvent.click(screen.getByRole("button", { name: "Book at $754" }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/trips/b1"));
    const [call] = bookingCalls();
    const sent = await call?.[0].json();
    expect(sent).toEqual({ prebookId: "pb-1", hotelId: "h1", search: expect.objectContaining({ checkIn: "2027-03-10" }), leadGuest: "Sara Ali" });
  });
});
