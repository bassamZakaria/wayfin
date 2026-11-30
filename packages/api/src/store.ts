import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { useDispatch, useSelector, type TypedUseSelectorHook } from "react-redux";
import { backendApi, type BackendExtra } from "./backendApi";
import { searchSlice, sessionSlice } from "./slices";

const rootReducer = combineReducers({
  [backendApi.reducerPath]: backendApi.reducer,
  search: searchSlice.reducer,
  session: sessionSlice.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export const makeStore = (extra: BackendExtra = {}) => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ thunk: { extraArgument: extra } }).concat(backendApi.middleware),
  });
  setupListeners(store.dispatch);
  return store;
};

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore["dispatch"];
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
