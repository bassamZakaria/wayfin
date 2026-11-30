import { makeStore } from "@wayfin/api/native";
import { API_ORIGIN } from "./config";
import { getToken, renewToken } from "./session";

export const makeMobileStore = () => makeStore({ apiBaseUrl: API_ORIGIN, getToken, renewToken });

export { useAppDispatch as useMobileDispatch, useAppSelector as useMobileSelector } from "@wayfin/api/native";
