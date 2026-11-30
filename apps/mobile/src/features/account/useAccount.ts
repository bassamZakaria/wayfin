import { useCallback } from "react";
import { backendApi, useMyProfileQuery, useSignInMutation, useSignOutMutation } from "@wayfin/api/native";
import type { SignIn, UserProfile } from "@wayfin/types";
import { renewToken } from "@/session";
import { useMobileDispatch } from "@/store";

const UNAUTHORIZED = 401;

export const useAccount = () => {
  const dispatch = useMobileDispatch();
  const { data: profile, isLoading } = useMyProfileQuery();
  const [signInRequest, { isLoading: signingIn }] = useSignInMutation();
  const [signOutRequest, { isLoading: signingOut }] = useSignOutMutation();

  const signIn = useCallback(async (input: SignIn): Promise<UserProfile> => {
    const first = await signInRequest(input);
    if ("data" in first && first.data) return first.data;
    const stale = "error" in first && first.error && "status" in first.error && first.error.status === UNAUTHORIZED;
    if (!stale) throw new Error("Sign-in failed");
    await renewToken();
    return signInRequest(input).unwrap();
  }, [signInRequest]);

  // A bearer sign-out deletes the session on the API, so the app needs a new token before it can talk to it again.
  const signOut = useCallback(async () => {
    await signOutRequest().unwrap();
    await renewToken();
    dispatch(backendApi.util.resetApiState());
  }, [dispatch, signOutRequest]);

  return { profile: profile ?? null, ready: !isLoading, signedIn: !!profile, signIn, signOut, busy: signingIn || signingOut };
};
