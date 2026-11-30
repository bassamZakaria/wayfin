import { useLocalSearchParams } from "expo-router";
import { PaywallSheet } from "@/features/membership/PaywallSheet";

export default function Paywall() {
  const { saving } = useLocalSearchParams<{ saving?: string }>();
  const cents = Number(saving);
  return <PaywallSheet savingCents={Number.isFinite(cents) ? cents : 0} />;
}
