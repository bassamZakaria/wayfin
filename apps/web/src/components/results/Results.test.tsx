// @vitest-environment jsdom
import "@/testing/nav";
import { afterEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "@/testing/render";
import { Results } from "./Results";

const params = new URLSearchParams("dest=ist&in=2027-03-10&out=2027-03-14&a=2&c=0&r=1&label=Istanbul");
vi.mock("next/navigation", () => ({ useSearchParams: () => currentParams }));
let currentParams = params;

describe("Results", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("offers a retry when hotels fail to load, and the retry fetches again", async () => {
    const stays = vi.fn(async () => new Response(JSON.stringify({ message: "down" }), { status: 502 }));
    vi.stubGlobal("fetch", vi.fn(async (req: Request) => (req.url.endsWith("/api/stays") ? stays() : new Response("[]", { headers: { "content-type": "application/json" } }))));
    renderWithProviders(<Results />);
    await userEvent.click(await screen.findByRole("button", { name: "Try again" }));
    expect(stays).toHaveBeenCalledTimes(2);
  });
  it("asks to change the search when the dates are impossible", async () => {
    currentParams = new URLSearchParams("dest=ist&in=2027-03-14&out=2027-03-10");
    renderWithProviders(<Results />);
    expect(await screen.findByText("This search is missing dates or a destination.")).toBeInTheDocument();
    currentParams = params;
  });
});
