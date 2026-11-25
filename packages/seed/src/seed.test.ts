import { describe, expect, it } from "vitest";
import { Destination, Hotel } from "@wayfin/types";
import { destinations, hotels } from "./index";

describe("seed data", () => {
  it("matches the schemas", () => {
    destinations.forEach((d) => Destination.parse(d));
    hotels.forEach((h) => Hotel.parse(h));
  });
  it("has unique hotel ids and member prices below public prices", () => {
    expect(new Set(hotels.map((h) => h.id)).size).toBe(hotels.length);
    hotels.flatMap((h) => h.rooms).forEach((r) => expect(r.memberNightly).toBeLessThan(r.publicNightly));
  });
});
