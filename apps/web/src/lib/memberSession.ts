import { Plan, type StayOffer } from "@wayfin/types";

export const PLAN_COOKIE = "wf_plan";
const PAID = new Set<string>([Plan.enum.annual, Plan.enum.monthly]);

const cookieValue = (req: Request, name: string): string | undefined =>
  req.headers.get("cookie")?.split(/;\s*/).find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1);

// shortcut: unsigned cookie in mock mode, replace with a verified Auth0/Firebase token when real auth lands
export const isMember = (req: Request): boolean => PAID.has(cookieValue(req, PLAN_COOKIE) ?? "");

export const stripMemberPrices = (o: StayOffer): StayOffer => {
  const strip = ({ memberTotal: _m, ...r }: StayOffer["best"]) => r;
  return { ...o, best: strip(o.best), rates: o.rates.map(strip) };
};
