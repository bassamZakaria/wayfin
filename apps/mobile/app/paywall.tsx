import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { sessionActions, useAppDispatch } from "@wayfin/api";
import { PLANS, annualSavingCents, formatMoney } from "@wayfin/core";
import { Finn } from "@/components/Finn";
import { colors, s, space } from "@/theme";

export default function Paywall() {
  const { saving } = useLocalSearchParams<{ saving?: string }>();
  const dispatch = useAppDispatch();
  const [plan, setPlan] = useState<"annual" | "monthly">("annual");
  const cents = Number(saving ?? 0);
  return (
    <View style={{ flex: 1, padding: space.xl, gap: space.lg, alignItems: "center", backgroundColor: colors.canvas }}>
      <Finn size={72} />
      <Text style={[s.h2, { textAlign: "center" }]}>{cents > 0 ? `Save ${formatMoney(cents)} on this booking! ` : ""}Join and unlock member rates.</Text>
      {(["annual", "monthly"] as const).map((id) => (
        <Pressable key={id} accessibilityRole="radio" accessibilityState={{ checked: plan === id }} onPress={() => setPlan(id)}
          style={[s.card, { width: "100%", padding: space.lg, borderWidth: 2, borderColor: plan === id ? colors.brand : colors.line, flexDirection: "row", justifyContent: "space-between" }]}>
          <View><Text style={{ fontWeight: "700" }}>{PLANS[id].label}</Text>{id === "annual" && <Text style={s.muted}>Save {formatMoney(annualSavingCents())}</Text>}</View>
          <Text style={{ fontWeight: "700" }}>{formatMoney(PLANS[id].priceCents)}/{id === "annual" ? "year" : "month"}</Text>
        </Pressable>
      ))}
      <Pressable style={[s.btn, { width: "100%" }]} onPress={() => { dispatch(sessionActions.setPlan(plan)); router.back(); }}>
        <Text style={s.btnText}>Subscribe now</Text>
      </Pressable>
      <Text style={s.muted}>Demo checkout. No card is charged.</Text>
    </View>
  );
}
