import { Locale } from "@wayfin/types";
import { z } from "zod";

const locale = z.enum(Locale).catch(Locale.Ar);

export const LocaleQuery = z.object({ locale });
export const PlacesQuery = z.object({ q: z.string().catch(""), locale });
