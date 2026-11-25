import { z } from "zod";
import { getSupplier } from "@wayfin/backend";
import { badRequest, isJson, notJson, readJson, withSupplierErrors } from "@/lib/apiResponse";
import { isMember } from "@/lib/memberSession";

const Body = z.object({ offerId: z.string().min(1) });

export const POST = async (req: Request) => {
  if (!isJson(req)) return notJson();
  if (!isMember(req)) return Response.json({ message: "Members only" }, { status: 401 });
  const b = Body.safeParse(await readJson(req));
  if (!b.success) return badRequest(b.error);
  return withSupplierErrors(async () => Response.json(await getSupplier().prebook(b.data.offerId)));
};
