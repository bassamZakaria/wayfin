// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SortKey } from "@wayfin/types";
import { renderWithProviders } from "@/testing/render";
import { FiltersSheet } from "./FiltersSheet";

const base = { sort: SortKey.enum["stars-desc"], refund: [], stars: [] };

describe("FiltersSheet", () => {
  it("applies the chosen star rating", async () => {
    const onApply = vi.fn();
    renderWithProviders(<FiltersSheet open filters={base} bounds={{ min: 10_000, max: 90_000 }} onApply={onApply} onClose={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "5 stars" }));
    await userEvent.click(screen.getByRole("button", { name: "Show results" }));
    expect(onApply).toHaveBeenCalledWith(expect.objectContaining({ stars: [5] }));
  });
  it("clears everything back to defaults", async () => {
    const onApply = vi.fn();
    renderWithProviders(<FiltersSheet open filters={{ ...base, stars: [4], text: "galata", priceMin: 100, priceMax: 200 }} bounds={null} onApply={onApply} onClose={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    await userEvent.click(screen.getByRole("button", { name: "Show results" }));
    expect(onApply.mock.calls[0]![0]).toStrictEqual({ sort: SortKey.enum["stars-desc"], refund: [], stars: [], text: undefined, priceMin: undefined, priceMax: undefined, visaReady: undefined });
  });
});
