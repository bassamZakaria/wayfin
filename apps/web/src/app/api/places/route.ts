import { getSupplier } from "@wayfin/backend";
import { localeParam } from "@/lib/apiResponse";

export const GET = async (req: Request) => {
  const url = new URL(req.url);
  return Response.json(await getSupplier().suggestPlaces(url.searchParams.get("q") ?? "", localeParam(url)));
};
