import { ApiError } from "@wayfin/types";

const FALLBACK = "Something went wrong. Try again.";

export const errorMessage = (error: unknown): string => {
  if (typeof error !== "object" || error === null || !("data" in error)) return FALLBACK;
  const parsed = ApiError.safeParse(error.data);
  return parsed.success ? parsed.data.message : FALLBACK;
};
