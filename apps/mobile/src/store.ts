import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import { backendApi, searchSlice, sessionSlice, type BackendExtra } from "@wayfin/api/native";
import { API_ORIGIN } from "./config";
import { getToken } from "./session";

const reducer = combineReducers({
  [backendApi.reducerPath]: backendApi.reducer,
  search: searchSlice.reducer,
  session: sessionSlice.reducer,
});

const extra: BackendExtra = { apiBaseUrl: API_ORIGIN, getToken };

export const makeMobileStore = () =>
  configureStore({ reducer, middleware: (gdm) => gdm({ thunk: { extraArgument: extra } }).concat(backendApi.middleware) });

export type MobileStore = ReturnType<typeof makeMobileStore>;
export type MobileState = ReturnType<typeof reducer>;
export const useMobileDispatch = useDispatch.withTypes<MobileStore["dispatch"]>();
export const useMobileSelector = useSelector.withTypes<MobileState>();
