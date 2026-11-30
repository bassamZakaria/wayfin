import { describe, expect, it } from "vitest";
import { Locale } from "@wayfin/types";
import { formatMessage, messages, translate } from "./index";

describe("formatMessage", () => {
  it("fills simple arguments", () => {
    expect(translate(messages[Locale.En], Locale.En, "home.hello", { name: "Sara" })).toBe("Welcome back, Sara");
  });
  it("picks English plural branches and =0", () => {
    const party = (adults: number, children: number, rooms: number) => translate(messages[Locale.En], Locale.En, "search.partySummary", { adults, children, rooms });
    expect(party(1, 0, 1)).toBe("1 adult · 1 room");
    expect(party(2, 1, 2)).toBe("2 adults · 1 child · 2 rooms");
  });
  it("uses Arabic zero, one, two, few and many", () => {
    const count = (n: number) => translate(messages[Locale.Ar], Locale.Ar, "results.count", { count: n });
    expect(count(0)).toBe("مفيش فنادق");
    expect(count(1)).toBe("فندق واحد");
    expect(count(2)).toBe("فندقين");
    expect(count(5)).toBe("5 فنادق");
    expect(count(11)).toBe("11 فندق");
    expect(count(100)).toBe("100 فندق");
  });
  it("formats an argument nested inside a plural branch", () => {
    expect(translate(messages[Locale.Ar], Locale.Ar, "hotel.stars", { count: 4 })).toBe("فندق 4 نجوم");
  });
  it("leaves unknown arguments visible", () => {
    expect(formatMessage("Hi {who}", Locale.En)).toBe("Hi {who}");
  });
});
