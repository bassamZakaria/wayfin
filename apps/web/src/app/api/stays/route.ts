import { getSupplier } from "@wayfin/backend";
import { StaySearch } from "@wayfin/types";
import { badRequest, readJson, withSupplierErrors } from "@/lib/apiResponse";
import { isMember, stripMemberPrices } from "@/lib/memberSession";

export const POST = async (req: Request) => {
  const q = StaySearch.safeParse(await readJson(req));
  if (!q.success) return badRequest(q.error);
  return withSupplierErrors(async () => {
    const offers = await getSupplier().searchStays(q.data);
    return Response.json(isMember(req) ? offers : offers.map(stripMemberPrices));
  });
};
