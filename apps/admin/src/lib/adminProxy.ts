export const ADMIN_KEY_HEADER = "x-admin-key";
// Must match AdminGuard's dev default in apps/api/src/common/auth/guards.ts.
const DEV_ADMIN_KEY = "wayfin-dev-admin";
enum AdminCollection { Hotels = "hotels", Bookings = "bookings", Members = "members", Packages = "packages" }
const COLLECTIONS = new Set<string>(Object.values(AdminCollection));
const WITH_BODY = new Set(["PUT", "PATCH"]);
const NO_BODY_STATUSES = new Set([204, 304]);
const UPSTREAM_TIMEOUT_MS = 10_000;

export type ProxyContext = { params: Promise<{ path: string[] }> };

const fail = (status: number, message: string) => Response.json({ message }, { status });

const adminKey = (): string | undefined => process.env.ADMIN_API_KEY || (process.env.NODE_ENV === "production" ? undefined : DEV_ADMIN_KEY);

const isSafePath = (path: string[]): boolean => COLLECTIONS.has(path[0] ?? "") && path.length <= 2 && path.every((s) => s !== "" && s !== "." && s !== "..");

// shortcut: admin sign-in is a mock, so anyone who can reach this app can call the admin API; gate this proxy with a real admin session and role check before deploying
export const proxyAdmin = async (req: Request, { params }: ProxyContext): Promise<Response> => {
  const key = adminKey();
  if (!key) return fail(503, "Admin API is not configured");
  const { path } = await params;
  if (!isSafePath(path)) return fail(404, "Not found");
  const origin = process.env.API_ORIGIN ?? "http://localhost:4100";
  const body = WITH_BODY.has(req.method) ? await req.text() : undefined;
  const headers: Record<string, string> = { [ADMIN_KEY_HEADER]: key };
  if (body !== undefined) headers["content-type"] = "application/json";
  try {
    const res = await fetch(`${origin}/api/admin/${path.map(encodeURIComponent).join("/")}`, {
      method: req.method, headers, body, cache: "no-store", signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (NO_BODY_STATUSES.has(res.status)) return new Response(null, { status: res.status });
    return new Response(await res.text(), { status: res.status, headers: { "content-type": res.headers.get("content-type") ?? "application/json" } });
  } catch {
    return fail(502, "The Wayfin API is not reachable. Try again.");
  }
};
