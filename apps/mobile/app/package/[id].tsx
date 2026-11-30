import { useLocalSearchParams } from "expo-router";
import { PackageScreen } from "@/features/packages/PackageScreen";

export default function Package() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PackageScreen id={id} />;
}
