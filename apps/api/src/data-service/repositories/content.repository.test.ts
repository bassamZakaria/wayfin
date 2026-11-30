import { describe, expect, it } from "vitest";
import { Locale, PageSlug } from "@wayfin/types";
import { createDatabase } from "../database/database";
import { createContentStore } from "./content.repository";

const store = createContentStore(createDatabase());
const now = new Date("2026-12-15T12:00:00Z");

describe("content store", () => {
  it("has every page in both languages with different text", async () => {
    for (const slug of Object.values(PageSlug)) {
      const [ar, en] = await Promise.all([store.getPage(slug, Locale.Ar), store.getPage(slug, Locale.En)]);
      expect(ar?.sections.length).toBeGreaterThan(0);
      expect(ar?.title).not.toEqual(en?.title);
    }
  });
  it("lists destinations in trending order with their hotel counts", async () => {
    const list = await store.getDestinations(Locale.Ar);
    expect(list[0]).toMatchObject({ id: "ist", city: "إسطنبول", hotelCount: 4 });
  });
  it("returns a destination with its hotels and null for an unknown one", async () => {
    const lon = await store.getDestination("lon", Locale.En);
    expect(lon?.destination.city).toBe("London");
    expect(lon?.hotels.length).toBe(4);
    expect(await store.getDestination("nowhere", Locale.En)).toBeNull();
  });
  it("only lists packages that are valid on the given day", async () => {
    const live = await store.getPackages(Locale.En, now);
    expect(live.map((p) => p.id)).not.toContain("london-6-nights-breakfast");
    expect(live.length).toBeGreaterThan(0);
  });
  it("returns paid plans with perks in the requested language", async () => {
    const plans = await store.getPlans(Locale.Ar);
    expect(plans.map((p) => p.id)).toEqual(["annual", "monthly"]);
    expect(plans[0]?.perks[0]).toMatch(/[؀-ۿ]/);
  });
  it("returns the promo only while it runs", async () => {
    expect(await store.getActivePromo(Locale.En, now)).not.toBeNull();
    expect(await store.getActivePromo(Locale.En, new Date("2027-06-01T00:00:00Z"))).toBeNull();
  });
  it("gives onboarding options for every quiz answer", async () => {
    const ob = await store.getOnboarding(Locale.En);
    expect(ob.frequencies).toHaveLength(6);
    expect(ob.savingsByStay[1]).toEqual({ label: "4–6 nights", amountCents: 8_000 });
    expect(ob.reviews).toHaveLength(3);
    expect(ob.nationalities.find((n) => n.value === "EG")?.label).toBe("Egypt");
    expect(ob.personas.regular).toBe("The Regular");
  });
});
