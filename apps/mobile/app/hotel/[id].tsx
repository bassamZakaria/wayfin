import { useLocalSearchParams } from "expo-router";
import { HotelScreen } from "@/features/hotel/HotelScreen";

export default function Hotel() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <HotelScreen id={id} />;
}
