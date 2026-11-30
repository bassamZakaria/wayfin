import { Locale } from "@wayfin/types";
import ar from "./ar.json";
import en from "./en.json";

export type Messages = typeof en;
export const messages: Record<Locale, Messages> = { [Locale.Ar]: ar, [Locale.En]: en };
export * from "./format";
