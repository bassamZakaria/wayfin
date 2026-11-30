import Constants from "expo-constants";
import { apiOriginFor } from "@wayfin/api/native";

export const API_ORIGIN = apiOriginFor(process.env.EXPO_PUBLIC_API_ORIGIN, Constants.expoConfig?.hostUri);

const SUPPORT_NUMBER = process.env.EXPO_PUBLIC_SUPPORT_WHATSAPP || "201000000000";
export const supportWhatsApp = (text: string): string => `https://wa.me/${SUPPORT_NUMBER}?text=${encodeURIComponent(text)}`;
