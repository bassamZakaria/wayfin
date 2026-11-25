import { getSupplier } from "@wayfin/backend";
import { StaySearch } from "@wayfin/types";
import { badRequest, isJson, notJson, readJson, withSupplierErrors } from "@/lib/apiResponse";
import { forGuests } from "@wayfin/core";
import { isMember } from "@/lib/memberSession";

export const POST = async (req: Request) => {
  if (!isJson(req)) return notJson();
  const q = StaySearch.safeParse(await readJson(req));
  if (!q.success) return badRequest(q.error);
  return withSupplierErrors(async () => {
    const offers = await getSupplier().searchStays(q.data);
    return Response.json(isMember(req) ? offers : offers.map(forGuests));
  });
};
