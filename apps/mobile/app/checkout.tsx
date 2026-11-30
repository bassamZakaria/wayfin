import { useLocalSearchParams } from "expo-router";
import { CheckoutScreen } from "@/features/checkout/CheckoutScreen";

export default function Checkout() {
  const { hotelId, offerId, packageId } = useLocalSearchParams<{ hotelId: string; offerId?: string; packageId?: string }>();
  return <CheckoutScreen hotelId={hotelId} offerId={offerId} packageId={packageId} />;
}
