import { describe, expect, it } from "vitest";
import { createMockAuthClient } from "./index";

const memory = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};

describe("mock auth", () => {
  it("remembers the signed-in user across a reload", async () => {
    const storage = memory();
    await createMockAuthClient({ storage }).signInWithEmail("sara@example.com", "x");
    let seen: string | undefined;
    createMockAuthClient({ storage }).onChange((u) => { seen = u?.email; });
    expect(seen).toBe("sara@example.com");
  });
  it("forgets the user after sign out", async () => {
    const storage = memory();
    const a = createMockAuthClient({ storage });
    await a.signInWithEmail("sara@example.com", "x");
    await a.signOut();
    let seen: unknown = "unset";
    createMockAuthClient({ storage }).onChange((u) => { seen = u; });
    expect(seen).toBeNull();
  });
});
