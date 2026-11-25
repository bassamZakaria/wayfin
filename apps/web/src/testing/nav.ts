import { vi } from "vitest";

export const push = vi.fn();

vi.mock("@/i18n/navigation", async () => {
  const React = await import("react");
  return {
    Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement("a", { href, ...rest }, children),
    useRouter: () => ({ push, replace: push, back: vi.fn() }),
    usePathname: () => "/",
    redirect: vi.fn(),
    getPathname: () => "/",
  };
});
