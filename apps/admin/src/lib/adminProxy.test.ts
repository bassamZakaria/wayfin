import { afterEach, describe, expect, it, vi } from "vitest";
import { BookingStatus } from "@wayfin/types";
import { ADMIN_KEY_HEADER, proxyAdmin } from "./adminProxy";

const ctx = (...path: string[]) => ({ params: Promise.resolve({ path }) });
const upstream = (res: Response) => {
  const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => res);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};
const sentHeaders = (fetchMock: ReturnType<typeof upstream>) => new Headers(fetchMock.mock.calls[0]?.[1].headers);

describe("admin proxy", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

  it("adds the server key, ignores the client's key and cookies, and forwards method, body and status", async () => {
    vi.stubEnv("ADMIN_API_KEY", "server-secret");
    vi.stubEnv("API_ORIGIN", "http://api.test");
    const fetchMock = upstream(Response.json({ id: "b1", status: BookingStatus.enum.cancelled }, { status: 200 }));
    const req = new Request("http://admin.test/api/admin/bookings/b1", {
      method: "PATCH", body: JSON.stringify({ status: BookingStatus.enum.cancelled }),
      headers: { [ADMIN_KEY_HEADER]: "client-guess", cookie: "sid=1", "content-type": "text/plain" },
    });

    const res = await proxyAdmin(req, ctx("bookings", "b1"));

    expect(fetchMock.mock.calls[0]?.[0]).toBe("http://api.test/api/admin/bookings/b1");
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ method: "PATCH", body: JSON.stringify({ status: BookingStatus.enum.cancelled }) });
    const headers = sentHeaders(fetchMock);
    expect(headers.get(ADMIN_KEY_HEADER)).toBe("server-secret");
    expect(headers.get("cookie")).toBeNull();
    expect(headers.get("content-type")).toBe("application/json");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ id: "b1", status: BookingStatus.enum.cancelled });
  });

  it("passes a 204 through with no body", async () => {
    upstream(new Response(null, { status: 204 }));
    const res = await proxyAdmin(new Request("http://admin.test/api/admin/packages/p1", { method: "DELETE" }), ctx("packages", "p1"));
    expect(res.status).toBe(204);
    expect(await res.text()).toBe("");
  });

  it("refuses paths outside the admin collections without calling the API", async () => {
    const fetchMock = upstream(new Response(null, { status: 200 }));
    for (const path of [["..", "session"], ["session"], ["hotels", ".."], ["hotels", "a", "b"]]) {
      const res = await proxyAdmin(new Request("http://admin.test/api/admin/x"), ctx(...path));
      expect(res.status).toBe(404);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fails closed in production when no key is configured", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ADMIN_API_KEY", "");
    const fetchMock = upstream(new Response(null, { status: 200 }));
    const res = await proxyAdmin(new Request("http://admin.test/api/admin/hotels"), ctx("hotels"));
    expect(res.status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("answers 502 when the API is unreachable", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("fetch failed"); }));
    const res = await proxyAdmin(new Request("http://admin.test/api/admin/hotels"), ctx("hotels"));
    expect(res.status).toBe(502);
  });
});
