const REGIONAL_INDICATOR_A = 0x1f1e6;
const ASCII_A = 65;

export const flagOf = (countryCode: string): string =>
  String.fromCodePoint(...[...countryCode.toUpperCase()].map((c) => REGIONAL_INDICATOR_A + c.charCodeAt(0) - ASCII_A));
