import { describe, expect, it, vi } from "vitest";
import { InMemoryCache } from "./cache";

describe("InMemoryCache", () => {
  it("shares one in-flight load between callers", async () => {
    const cache = new InMemoryCache();
    const load = vi.fn(async () => 1);
    await Promise.all([cache.wrap("k", 1000, load), cache.wrap("k", 1000, load)]);
    expect(load).toHaveBeenCalledTimes(1);
  });
  it("loads again once the entry expires", async () => {
    let t = 0;
    const cache = new InMemoryCache(() => t);
    const load = vi.fn(async () => t);
    await cache.wrap("k", 1000, load);
    t = 1001;
    expect(await cache.wrap("k", 1000, load)).toBe(1001);
    expect(load).toHaveBeenCalledTimes(2);
  });
  it("forgets a failed load so the next call retries", async () => {
    const cache = new InMemoryCache();
    await expect(cache.wrap("k", 1000, async () => { throw new Error("down"); })).rejects.toThrow("down");
    expect(await cache.wrap("k", 1000, async () => 2)).toBe(2);
  });
});
