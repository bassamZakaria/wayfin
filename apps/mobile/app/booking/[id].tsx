import { useLocalSearchParams } from "expo-router";
import { VoucherScreen } from "@/features/trips/VoucherScreen";

export default function Booking() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <VoucherScreen id={id} />;
}
