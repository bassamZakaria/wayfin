// @vitest-environment jsdom
import "@/testing/nav";
import { afterEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CurrencyCode, type HotelContent, type StayOffer } from "@wayfin/types";
import { renderWithProviders } from "@/testing/render";
import { Results } from "./Results";

const params = new URLSearchParams("dest=ist&in=2027-03-10&out=2027-03-14&a=2&c=0&r=1&label=Istanbul");
vi.mock("next/navigation", () => ({ useSearchParams: () => currentParams }));
let currentParams = params;

const hotel: HotelContent = { id: "h1", destinationId: "ist", name: "Galata Courtyard Suites", stars: 4, address: "Istanbul", about: "Nice.", images: ["https://picsum.photos/a"], amenities: [] };
const rate = { offerId: "o1", roomName: "Double", refundable: true, publicTotal: 88_600, currency: CurrencyCode.enum.USD };
const offer: StayOffer = { hotel, nights: 4, best: rate, rates: [rate] };
const json = (body: unknown) => new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });

describe("Results", () => {
  afterEach(() => { vi.unstubAllGlobals(); currentParams = params; });

  it("offers a retry when hotels fail to load, and the retry fetches again", async () => {
    const stays = vi.fn(async () => new Response(JSON.stringify({ message: "down" }), { status: 502 }));
    vi.stubGlobal("fetch", vi.fn(async (req: Request) => (req.url.endsWith("/api/stays") ? stays() : new Response("[]", { headers: { "content-type": "application/json" } }))));
    renderWithProviders(<Results />);
    await userEvent.click(await screen.findByRole("button", { name: "Try again" }));
    expect(stays).toHaveBeenCalledTimes(2);
  });
  it("shows the loading state, not the previous search's hotels, while a new search loads", async () => {
    let searches = 0;
    vi.stubGlobal("fetch", vi.fn(async (req: Request) => (req.url.endsWith("/api/stays") ? (++searches === 1 ? json([offer]) : new Promise<Response>(() => {})) : json([]))));
    const { rerender } = renderWithProviders(<Results />);
    expect(await screen.findByText(hotel.name)).toBeInTheDocument();
    currentParams = new URLSearchParams("dest=ist&in=2027-04-10&out=2027-04-14&a=2&c=0&r=1&label=Istanbul");
    rerender(<Results />);
    expect(await screen.findByText("Finding hotels")).toBeInTheDocument();
    expect(screen.queryByText(hotel.name)).not.toBeInTheDocument();
    currentParams = params;
  });
  it("asks to change the search when the dates are impossible", async () => {
    currentParams = new URLSearchParams("dest=ist&in=2027-03-14&out=2027-03-10");
    renderWithProviders(<Results />);
    expect(await screen.findByText("This search is missing dates or a destination.")).toBeInTheDocument();
    currentParams = params;
  });
});
