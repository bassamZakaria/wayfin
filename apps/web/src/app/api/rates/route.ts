import { z } from "zod";
import { getSupplier } from "@wayfin/backend";
import { StaySearch } from "@wayfin/types";
import { badRequest, isJson, notJson, readJson, withSupplierErrors } from "@/lib/apiResponse";
import { forGuests } from "@wayfin/core";
import { isMember } from "@/lib/memberSession";

const Body = z.object({ hotelId: z.string().min(1), search: StaySearch });

export const POST = async (req: Request) => {
  if (!isJson(req)) return notJson();
  const b = Body.safeParse(await readJson(req));
  if (!b.success) return badRequest(b.error);
  return withSupplierErrors(async () => {
    const offer = await getSupplier().getRates(b.data.hotelId, b.data.search);
    if (!offer) return Response.json({ message: "No rooms for these dates" }, { status: 404 });
    return Response.json(isMember(req) ? offer : forGuests(offer));
  });
};
