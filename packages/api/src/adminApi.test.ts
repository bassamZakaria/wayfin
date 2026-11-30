import { afterEach, describe, expect, it, vi } from "vitest";
import { BookingStatus, CurrencyCode, type Booking } from "@wayfin/types";
import { adminApi, makeAdminStore } from "./index";

const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });

const booking = (id: string): Booking => ({
  id, uid: "u1", hotelId: "h1", roomId: "r1", checkIn: "2027-01-07", checkOut: "2027-01-10", travellers: { adults: 1, children: 0, rooms: 1 },
  total: 1000, currency: CurrencyCode.enum.USD, status: BookingStatus.enum.confirmed, createdAt: "2027-01-01T00:00:00.000Z", voucherCode: id, pin: "1234", leadGuest: "Guest",
});

describe("adminApi", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("patches one booking's status and swaps only that row in the cached list", async () => {
    const first = booking("b1");
    const second = booking("b2");
    const fetchMock = vi.fn(async (req: Request) => (req.method === "PATCH" ? ok({ ...second, status: BookingStatus.enum.cancelled }) : ok([first, second])));
    vi.stubGlobal("fetch", fetchMock);
    const store = makeAdminStore("http://localhost/api/admin");
    await store.dispatch(adminApi.endpoints.bookings.initiate());
    const before = adminApi.endpoints.bookings.select()(store.getState()).data;

    await store.dispatch(adminApi.endpoints.setBookingStatus.initiate({ id: "b2", status: BookingStatus.enum.cancelled }));

    const req = fetchMock.mock.calls[1]?.[0];
    expect(req?.url).toBe("http://localhost/api/admin/bookings/b2");
    expect(await req?.json()).toEqual({ status: BookingStatus.enum.cancelled });
    const after = adminApi.endpoints.bookings.select()(store.getState()).data;
    expect(after?.[1]?.status).toBe(BookingStatus.enum.cancelled);
    expect(after?.[0]).toBe(before?.[0]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
