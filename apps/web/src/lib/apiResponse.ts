import { SupplierError } from "@wayfin/backend";
import { Locale, DEFAULT_LOCALE } from "@wayfin/types";
import type { z } from "zod";

export const badRequest = (error: z.ZodError) => Response.json({ message: error.issues[0]?.message ?? "Invalid request" }, { status: 400 });

export const withSupplierErrors = async (run: () => Promise<Response>): Promise<Response> => {
  try {
    return await run();
  } catch (e) {
    if (e instanceof SupplierError) return Response.json({ message: e.message, code: e.code }, { status: 502 });
    throw e;
  }
};

export const localeParam = (url: URL): Locale => {
  const l = url.searchParams.get("locale");
  return l === Locale.En || l === Locale.Ar ? l : DEFAULT_LOCALE;
};

export const readJson = async (req: Request): Promise<unknown> => req.json().catch(() => null);
