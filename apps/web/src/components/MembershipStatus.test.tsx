// @vitest-environment jsdom
import "@/testing/nav";
import { afterEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { backendApi, createMockDataSource, makeStore } from "@wayfin/api";
import { renderWithProviders } from "@/testing/render";
import { MembershipStatus } from "./MembershipStatus";

const user = { uid: "u1", email: "a@b.c", displayName: "Sara", isAnonymous: false, isAdmin: false };

describe("MembershipStatus", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("tells the member when cancelling fails and keeps the plan", async () => {
    vi.stubGlobal("fetch", vi.fn(async (req: Request) =>
      req.method === "POST" ? new Response("{}", { status: 500 }) : new Response(JSON.stringify({ plan: "annual" }), { headers: { "content-type": "application/json" } })));
    const store = makeStore(createMockDataSource(), { apiBaseUrl: "http://localhost" });
    await store.dispatch(backendApi.util.upsertQueryData("memberSession", undefined, { plan: "annual" }));
    renderWithProviders(<MembershipStatus />, { store, user });
    await userEvent.click(screen.getByRole("button", { name: "Cancel membership" }));
    expect(await screen.findByText("Something went wrong.")).toBeInTheDocument();
    expect(screen.getByText("You're on the Annual plan")).toBeInTheDocument();
  });
});
