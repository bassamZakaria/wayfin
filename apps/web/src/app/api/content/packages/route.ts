import { getContent } from "@wayfin/backend";
import { localeParam } from "@/lib/apiResponse";

export const GET = async (req: Request) => Response.json(await getContent().getPackages(localeParam(new URL(req.url))));
