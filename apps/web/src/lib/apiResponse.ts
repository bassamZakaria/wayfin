import { SupplierError } from "@wayfin/backend";
import type { Locale } from "@wayfin/types";
import type { z } from "zod";
import { asLocale } from "@/i18n/routing";

const SUPPLIER_UNAVAILABLE = "The hotel supplier could not answer. Try again.";
const JSON_ONLY = "Send JSON";

export const badRequest = (error: z.ZodError) => Response.json({ message: error.issues[0]?.message ?? "Invalid request" }, { status: 400 });

export const withSupplierErrors = async (run: () => Promise<Response>): Promise<Response> => {
  try {
    return await run();
  } catch (e) {
    if (!(e instanceof SupplierError)) throw e;
    console.error("supplier error", e.code, e.message);
    return Response.json({ message: SUPPLIER_UNAVAILABLE, code: e.code }, { status: 502 });
  }
};

export const localeParam = (url: URL): Locale => asLocale(url.searchParams.get("locale") ?? "");

export const isJson = (req: Request) => req.headers.get("content-type")?.split(";")[0]?.trim() === "application/json";
export const notJson = () => Response.json({ message: JSON_ONLY }, { status: 415 });

export const readJson = async (req: Request): Promise<unknown> => req.json().catch(() => null);
