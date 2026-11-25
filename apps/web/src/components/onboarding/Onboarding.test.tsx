// @vitest-environment jsdom
import "@/testing/nav";
import { afterEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "@/testing/render";
import { Onboarding } from "./Onboarding";

const content = {
  currencies: [{ value: "USD", label: "US Dollar" }],
  savingsByStay: [{ label: "4–6 nights", amountCents: 8_000 }],
  frequencies: [{ value: "4-6", label: "4–6 times a year" }],
  ages: [{ value: "29-44", label: "29–44" }],
  styles: [{ value: "four-star", label: "A solid four-star" }],
  reviews: [{ name: "Karim G.", stars: 5, text: "Great" }],
  nationalities: [{ value: "EG", label: "Egypt" }],
  personas: { explorer: "The Explorer", regular: "The Regular", occasional: "The Weekender" },
};

describe("Onboarding", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("reaches the persona insight from the travel answers", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(content), { headers: { "content-type": "application/json" } })));
    const user = userEvent.setup();
    renderWithProviders(<Onboarding />);
    await user.click(await screen.findByRole("button", { name: "Ready" }));
    await user.click(await screen.findByRole("button", { name: "Egypt" }));
    await user.click(screen.getByRole("button", { name: "US Dollar" }));
    await user.click(screen.getByRole("button", { name: "Sounds good" }));
    await user.click(screen.getByRole("button", { name: "4–6 times a year" }));
    await user.click(screen.getByRole("button", { name: "29–44" }));
    expect(await screen.findByText("The Regular")).toBeInTheDocument();
    expect(screen.getByText(/You travel more than 76% of people your age/)).toBeInTheDocument();
  });
});
