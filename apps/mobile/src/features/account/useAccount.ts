import { useCallback } from "react";
import { useMyProfileQuery, useSignInMutation, useSignOutMutation } from "@wayfin/api/native";
import type { SignIn, UserProfile } from "@wayfin/types";

export const useAccount = () => {
  const { data: profile, isLoading } = useMyProfileQuery();
  const [signInRequest, { isLoading: signingIn }] = useSignInMutation();
  const [signOutRequest, { isLoading: signingOut }] = useSignOutMutation();

  const signIn = useCallback((input: SignIn): Promise<UserProfile> => signInRequest(input).unwrap(), [signInRequest]);
  const signOut = useCallback(async () => { await signOutRequest().unwrap(); }, [signOutRequest]);

  return { profile: profile ?? null, ready: !isLoading, signedIn: !!profile, signIn, signOut, busy: signingIn || signingOut };
};
