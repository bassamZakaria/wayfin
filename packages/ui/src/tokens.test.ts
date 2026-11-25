import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { colors } from "./tokens";

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

describe("theme.css", () => {
  it("matches tokens.ts", () => {
    const css = readFileSync(new URL("./theme.css", import.meta.url), "utf8");
    for (const [k, v] of Object.entries(colors)) expect(css).toContain(`--color-${kebab(k)}: ${v};`);
  });
});
