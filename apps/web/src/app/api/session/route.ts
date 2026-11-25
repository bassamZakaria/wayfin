import { z } from "zod";
import { Plan } from "@wayfin/types";
import { badRequest, isJson, notJson, readJson } from "@/lib/apiResponse";
import { PLAN_COOKIE, planOf } from "@/lib/memberSession";

const Body = z.object({ plan: Plan });
const YEAR_SECONDS = 60 * 60 * 24 * 365;

const cookie = (value: string, maxAge: number) =>
  `${PLAN_COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`;

export const GET = async (req: Request) => Response.json({ plan: planOf(req) }, { headers: { "cache-control": "no-store" } });

export const POST = async (req: Request) => {
  if (!isJson(req)) return notJson();
  const b = Body.safeParse(await readJson(req));
  if (!b.success) return badRequest(b.error);
  const paid = b.data.plan !== Plan.enum.free;
  return new Response(null, { status: 204, headers: { "set-cookie": cookie(paid ? b.data.plan : "", paid ? YEAR_SECONDS : 0) } });
};

export const DELETE = async () => new Response(null, { status: 204, headers: { "set-cookie": cookie("", 0) } });
