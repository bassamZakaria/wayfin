import { getContent } from "@wayfin/backend";
import { localeParam } from "@/lib/apiResponse";

export const GET = async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const d = await getContent().getDestination((await params).id, localeParam(new URL(req.url)));
  return d ? Response.json(d) : Response.json({ message: "Not found" }, { status: 404 });
};
