import { useMemo } from "react";
import { shallowEqual } from "react-redux";
import { selectSearchQuery } from "@wayfin/api/native";
import { StaySearch } from "@wayfin/types";
import { usePrefs } from "@/prefs";
import { useMobileSelector } from "@/store";

export const useStaySearch = (destinationId?: string): StaySearch | null => {
  const q = useMobileSelector(selectSearchQuery, shallowEqual);
  const { locale } = usePrefs();
  return useMemo(() => {
    if (!q) return null;
    const parsed = StaySearch.safeParse({ ...q, destinationId: destinationId ?? q.destinationId, locale });
    return parsed.success ? parsed.data : null;
  }, [q, destinationId, locale]);
};

const pad = (n: number) => String(n).padStart(2, "0");
export const localToday = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export enum SearchExit { Results = "results", Back = "back" }
export enum SearchStep { Where = 0, When = 1, Travellers = 2 }
