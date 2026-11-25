// @vitest-environment jsdom
import "@/testing/nav";
import { afterEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Locale } from "@wayfin/types";
import { renderWithProviders } from "@/testing/render";
import { push } from "@/testing/nav";
import { SearchWizard, WizardStep } from "./SearchWizard";

const istanbul = { id: "ist", kind: "city", label: "Istanbul", sublabel: "Turkey", countryCode: "TR", destinationId: "ist" };

describe("SearchWizard", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("finds Istanbul, moves to dates, and only lets you continue once a range is picked", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify([istanbul]), { headers: { "content-type": "application/json" } })));
    const user = userEvent.setup();
    renderWithProviders(<SearchWizard open onClose={() => {}} today="2027-03-01" />);
    await user.type(screen.getByLabelText("Destination"), "Ista");
    await user.click(await screen.findByRole("option", { name: /Istanbul/ }));
    const next = await screen.findByRole("button", { name: "Next" });
    expect(next).toBeDisabled();
    await user.click(screen.getByRole("button", { name: /Choose .*March 10, 2027 as check-in/ }));
    await user.click(screen.getByRole("button", { name: /Choose .*March 14, 2027 as check-out/ }));
    expect(next).toBeEnabled();
    await user.click(next);
    await user.click(screen.getByRole("button", { name: "Search" }));
    await waitFor(() => expect(push).toHaveBeenCalledWith(expect.stringContaining("/search?dest=ist&in=2027-03-10&out=2027-03-14")));
  });

  it("starts the Arabic week on Saturday", async () => {
    const { store } = renderWithProviders(<SearchWizard open onClose={() => {}} today="2027-03-01" initialStep={WizardStep.When} />, { locale: Locale.Ar });
    expect(store).toBeDefined();
    const headers = screen.getAllByRole("columnheader");
    expect(headers[0]).toHaveAccessibleName("السبت");
  });
});
