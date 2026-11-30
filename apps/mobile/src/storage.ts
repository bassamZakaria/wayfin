import * as SecureStore from "expo-secure-store";

export enum StoreKey { Token = "wf_token", Locale = "wf_locale", Onboarded = "wf_onboarded" }

export const readItem = (key: StoreKey): Promise<string | null> => SecureStore.getItemAsync(key);
export const writeItem = (key: StoreKey, value: string): Promise<void> => SecureStore.setItemAsync(key, value);
