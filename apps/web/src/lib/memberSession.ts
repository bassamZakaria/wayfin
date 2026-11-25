import { Plan } from "@wayfin/types";

export const PLAN_COOKIE = "wf_plan";

const cookieValue = (req: Request, name: string): string | undefined =>
  req.headers.get("cookie")?.split(/;\s*/).find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1);

// shortcut: unsigned cookie in mock mode, replace with a verified Auth0/Firebase token when real auth lands
export const planOf = (req: Request): Plan => {
  const p = Plan.safeParse(cookieValue(req, PLAN_COOKIE));
  return p.success ? p.data : Plan.enum.free;
};

export const isMember = (req: Request): boolean => planOf(req) !== Plan.enum.free;
