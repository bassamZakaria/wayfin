import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MEMBER_SESSION_KEY, usePlansQuery, useSetMemberSessionMutation } from "@wayfin/api/native";
import { annualSavingCents } from "@wayfin/core";
import { Plan, type PlanView } from "@wayfin/types";
import { Button } from "@/components/Button";
import { Tag } from "@/components/Chip";
import { ErrorRetry, Loading } from "@/components/States";
import { useMoney, usePrefs, useT } from "@/prefs";
import { colors, radius, s, space } from "@/theme";

const MONTHS_IN_YEAR = 12;

export const useResetOnUnmount = (reset: () => void) => {
  const latest = useRef(reset);
  latest.current = reset;
  useEffect(() => () => latest.current(), []);
};

const PlanOption = ({ plan, selected, onSelect }: { plan: PlanView; selected: boolean; onSelect: (p: Plan) => void }) => {
  const t = useT();
  const money = useMoney();
  const annual = plan.id === Plan.enum.annual;
  const name = t(annual ? "paywall.annual" : "paywall.monthly");
  return (
    <Pressable accessibilityRole="radio" accessibilityLabel={`${name}, ${money(plan.priceCents)}`} accessibilityState={{ checked: selected }} onPress={() => onSelect(plan.id)} style={[styles.option, selected && styles.selected]}>
      <View style={s.between}>
        <Text style={s.strong}>{name} · {money(plan.priceCents)}</Text>
        {annual && <Tag label={t("paywall.saveYearly", { amount: money(annualSavingCents()) })} background={colors.accentSoft} color={colors.accent} />}
      </View>
      {annual && <Text style={s.muted}>{t("paywall.onlyPerMonth", { amount: money(Math.round(plan.priceCents / MONTHS_IN_YEAR)) })}</Text>}
      <Text style={s.muted}>{plan.perks.join(" · ")}</Text>
    </Pressable>
  );
};

export const PlanPicker = ({ onSubscribed }: { onSubscribed?: () => void }) => {
  const t = useT();
  const { locale } = usePrefs();
  const { data: plans, isError, refetch } = usePlansQuery(locale);
  const [setSession, { isLoading, isError: failed }] = useSetMemberSessionMutation({ fixedCacheKey: MEMBER_SESSION_KEY });
  const [plan, setPlan] = useState<Plan>(Plan.enum.annual);

  if (isError) return <ErrorRetry onRetry={refetch} />;
  if (!plans) return <Loading />;

  const subscribe = async () => {
    if (isLoading) return;
    const res = await setSession(plan);
    if (!("error" in res)) onSubscribed?.();
  };

  return (
    <View style={styles.gap} accessibilityRole="radiogroup" accessibilityLabel={t("paywall.title")}>
      {plans.filter((p) => p.id !== Plan.enum.free).map((p) => <PlanOption key={p.id} plan={p} selected={plan === p.id} onSelect={setPlan} />)}
      {failed && <Text style={s.error} accessibilityRole="alert">{t("common.error")}</Text>}
      <Button label={t("paywall.subscribe")} onPress={() => void subscribe()} busy={isLoading} />
    </View>
  );
};

const styles = StyleSheet.create({
  gap: { gap: space.md },
  option: { borderWidth: 2, borderColor: colors.line, borderRadius: radius.md, padding: space.lg, gap: space.xs, backgroundColor: colors.surface },
  selected: { borderColor: colors.brand },
});
