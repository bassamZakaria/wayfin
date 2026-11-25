import { describe, expect, it } from "vitest";
import { Locale } from "@wayfin/types";
import { messages } from "./index";

const keys = (o: object, prefix = ""): string[] =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]));

describe("messages", () => {
  it("has every English key in Arabic and nothing extra", () => {
    expect(keys(messages[Locale.Ar]).sort()).toEqual(keys(messages[Locale.En]).sort());
  });
  it("uses Latin digits in Arabic copy", () => {
    expect(JSON.stringify(messages[Locale.Ar])).not.toMatch(/[٠-٩]/);
  });
});
