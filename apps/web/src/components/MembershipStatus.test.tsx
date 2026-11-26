// @vitest-environment jsdom
import "@/testing/nav";
import { afterEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { backendApi, createMockDataSource, makeStore } from "@wayfin/api";
import { Plan, type PlanView } from "@wayfin/types";
import { renderWithProviders } from "@/testing/render";
import { MembershipStatus } from "./MembershipStatus";
import { PlanPicker } from "./Paywall";

const user = { uid: "u1", email: "a@b.c", displayName: "Sara", isAnonymous: false, isAdmin: false };
const json = (body: unknown) => new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });
const plans: PlanView[] = [{ id: Plan.enum.annual, priceCents: 9900, perks: ["Member prices"] }, { id: Plan.enum.monthly, priceCents: 1200, perks: ["Member prices"] }];

const storeOn = async (plan: Plan) => {
  const store = makeStore(createMockDataSource(), { apiBaseUrl: "http://localhost" });
  await store.dispatch(backendApi.util.upsertQueryData("memberSession", undefined, { plan }));
  return store;
};

describe("MembershipStatus", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("tells the member when cancelling fails and keeps the plan", async () => {
    vi.stubGlobal("fetch", vi.fn(async (req: Request) => (req.method === "POST" ? new Response("{}", { status: 500 }) : json({ plan: Plan.enum.annual }))));
    renderWithProviders(<MembershipStatus />, { store: await storeOn(Plan.enum.annual), user });
    await userEvent.click(screen.getByRole("button", { name: "Cancel membership" }));
    expect(await screen.findByText("Something went wrong.")).toBeInTheDocument();
    expect(screen.getByText("You're on the Annual plan")).toBeInTheDocument();
  });

  it("shows the subscribe error after the failed plan change is rolled back", async () => {
    let fail = () => {};
    vi.stubGlobal("fetch", vi.fn(async (req: Request) =>
      req.method === "POST" ? new Promise<Response>((resolve) => { fail = () => resolve(new Response("{}", { status: 500 })); }) : json(req.url.includes("/api/content/plans") ? plans : { plan: Plan.enum.free })));
    renderWithProviders(<MembershipStatus />, { store: await storeOn(Plan.enum.free), user });
    await userEvent.click(await screen.findByRole("button", { name: "Subscribe now" }));
    expect(await screen.findByRole("button", { name: "Cancel membership" })).toBeInTheDocument();
    fail();
    expect(await screen.findByText("Something went wrong.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Subscribe now" })).toBeEnabled();
  });
  it("clears a failed membership change when leaving the page", async () => {
    vi.stubGlobal("fetch", vi.fn(async (req: Request) => (req.method === "POST" ? new Response("{}", { status: 500 }) : json(req.url.includes("/api/content/plans") ? plans : { plan: Plan.enum.annual }))));
    const store = await storeOn(Plan.enum.annual);
    const page = renderWithProviders(<MembershipStatus />, { store, user });
    await userEvent.click(screen.getByRole("button", { name: "Cancel membership" }));
    expect(await screen.findByText("Something went wrong.")).toBeInTheDocument();
    page.unmount();
    renderWithProviders(<PlanPicker />, { store, user });
    expect(await screen.findByRole("button", { name: "Subscribe now" })).toBeInTheDocument();
    expect(screen.queryByText("Something went wrong.")).not.toBeInTheDocument();
  });
});
