import { getContent } from "@wayfin/backend";
import { PageSlug } from "@wayfin/types";
import { localeParam } from "@/lib/apiResponse";

const isSlug = (s: string): s is PageSlug => (Object.values(PageSlug) as string[]).includes(s);

export const GET = async (req: Request, { params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;
  const page = isSlug(slug) ? await getContent().getPage(slug, localeParam(new URL(req.url))) : null;
  return page ? Response.json(page) : Response.json({ message: "Not found" }, { status: 404 });
};
