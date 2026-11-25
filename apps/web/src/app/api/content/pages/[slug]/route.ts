import { getContent } from "@wayfin/backend";
import { PageSlug } from "@wayfin/types";
import { localeParam } from "@/lib/apiResponse";

export const GET = async (req: Request, { params }: { params: Promise<{ slug: string }> }) => {
  const s = Object.values(PageSlug).find((v) => v === (await params).slug);
  const page = s ? await getContent().getPage(s, localeParam(new URL(req.url))) : null;
  return page ? Response.json(page) : Response.json({ message: "Not found" }, { status: 404 });
};
