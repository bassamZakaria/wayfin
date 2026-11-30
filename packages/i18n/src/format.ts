import { Locale } from "@wayfin/types";
import type { Messages } from "./index";

export type Values = Record<string, string | number>;

type Leaves<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Leaves<T[K], `${P}${K}.`>;
}[keyof T & string];
export type MessageKey = Leaves<Messages>;

enum PluralCategory { Zero = "zero", One = "one", Two = "two", Few = "few", Many = "many", Other = "other" }

const HUNDRED = 100;

const arabicCategory = (n: number): PluralCategory => {
  const mod = n % HUNDRED;
  if (n === 0) return PluralCategory.Zero;
  if (n === 1) return PluralCategory.One;
  if (n === 2) return PluralCategory.Two;
  if (mod >= 3 && mod <= 10) return PluralCategory.Few;
  if (mod >= 11 && mod <= 99) return PluralCategory.Many;
  return PluralCategory.Other;
};

const pluralCategory = (locale: Locale, n: number): PluralCategory =>
  locale === Locale.Ar ? arabicCategory(n) : n === 1 ? PluralCategory.One : PluralCategory.Other;

const closingBrace = (s: string, open: number): number => {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === "{") depth++;
    else if (s[i] === "}" && --depth === 0) return i;
  }
  return s.length;
};

const branches = (spec: string): Map<string, string> => {
  const out = new Map<string, string>();
  let i = 0;
  while (i < spec.length) {
    const open = spec.indexOf("{", i);
    if (open < 0) break;
    const close = closingBrace(spec, open);
    out.set(spec.slice(i, open).trim(), spec.slice(open + 1, close));
    i = close + 1;
  }
  return out;
};

const PLURAL = /^\s*(\w+)\s*,\s*plural\s*,([\s\S]*)$/;

const argument = (body: string, locale: Locale, values: Values): string => {
  const plural = body.match(PLURAL);
  if (!plural) return String(values[body.trim()] ?? `{${body}}`);
  const [, name = "", spec = ""] = plural;
  const n = Number(values[name] ?? 0);
  const options = branches(spec);
  const chosen = options.get(`=${n}`) ?? options.get(pluralCategory(locale, n)) ?? options.get(PluralCategory.Other) ?? "";
  return formatMessage(chosen.replaceAll("#", String(n)), locale, values);
};

export const formatMessage = (template: string, locale: Locale, values: Values = {}): string => {
  let out = "";
  let i = 0;
  while (i < template.length) {
    const open = template.indexOf("{", i);
    if (open < 0) return out + template.slice(i);
    const close = closingBrace(template, open);
    out += template.slice(i, open) + argument(template.slice(open + 1, close), locale, values);
    i = close + 1;
  }
  return out;
};

export const translate = (messages: Messages, locale: Locale, key: MessageKey, values?: Values): string => {
  const found = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages);
  return typeof found === "string" ? formatMessage(found, locale, values) : key;
};
