import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { useDispatch, useSelector, type TypedUseSelectorHook } from "react-redux";
import type { DataSource } from "./dataSource";
import { wayfinApi } from "./api";
import { backendApi } from "./backendApi";
import { searchSlice, sessionSlice } from "./slices";

const rootReducer = combineReducers({
  [wayfinApi.reducerPath]: wayfinApi.reducer,
  [backendApi.reducerPath]: backendApi.reducer,
  search: searchSlice.reducer,
  session: sessionSlice.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export type StoreOptions = { apiBaseUrl?: string; preloadedState?: Partial<RootState> };

export const makeStore = (dataSource: DataSource, { apiBaseUrl, preloadedState }: StoreOptions = {}) => {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (gdm) =>
      gdm({ thunk: { extraArgument: { dataSource, apiBaseUrl } } }).concat(wayfinApi.middleware, backendApi.middleware),
  });
  setupListeners(store.dispatch);
  return store;
};

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore["dispatch"];
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
