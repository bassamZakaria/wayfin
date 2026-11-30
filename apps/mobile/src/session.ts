import { ensureSessionToken, mintSessionToken, type TokenStore } from "@wayfin/api/native";
import { API_ORIGIN } from "./config";
import { StoreKey, readItem, writeItem } from "./storage";

const store: TokenStore = { read: () => readItem(StoreKey.Token), write: (token) => writeItem(StoreKey.Token, token) };

let pending: Promise<string> | undefined;

const remember = (attempt: Promise<string>): Promise<string> => {
  pending = attempt;
  attempt.catch(() => { if (pending === attempt) pending = undefined; });
  return attempt;
};

export const getToken = (): Promise<string | undefined> =>
  (pending ?? remember(ensureSessionToken(API_ORIGIN, store))).catch(() => undefined);

let renewing: Promise<string> | undefined;

export const renewToken = (): Promise<string> =>
  (renewing ??= remember(mintSessionToken(API_ORIGIN, store)).finally(() => { renewing = undefined; }));
