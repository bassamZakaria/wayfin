import { getSupplier } from "@wayfin/backend";
import { localeParam } from "@/lib/apiResponse";

export const GET = async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const hotel = await getSupplier().getHotel((await params).id, localeParam(new URL(req.url)));
  return hotel ? Response.json(hotel) : Response.json({ message: "Hotel not found" }, { status: 404 });
};
