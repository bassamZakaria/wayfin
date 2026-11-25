/** Portable id (works on Hermes, browsers and Node without crypto.randomUUID). */
export const newId = (): string =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 6)}`;
