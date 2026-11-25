import { getContent } from "@wayfin/backend";
import { localeParam } from "@/lib/apiResponse";

export const GET = async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const p = await getContent().getPackage((await params).id, localeParam(new URL(req.url)));
  return p ? Response.json(p) : Response.json({ message: "Not found" }, { status: 404 });
};
