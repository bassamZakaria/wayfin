import { router } from "expo-router";
import { useState, type ReactNode } from "react";
import { I18nManager, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { sessionActions, useOnboardingQuery } from "@wayfin/api/native";
import { personaFor, travelPercentile } from "@wayfin/core";
import { AgeBand, CurrencyCode, HotelStyle, TravelFrequency, type Option } from "@wayfin/types";
import { Button, ButtonVariant } from "@/components/Button";
import { Finn, FinnSays } from "@/components/Finn";
import { ErrorRetry, Loading } from "@/components/States";
import { useMoney, usePrefs, useT } from "@/prefs";
import { useMobileDispatch, useMobileSelector } from "@/store";
import { MIN_TOUCH, colors, radius, s, space } from "@/theme";

enum Step { Hi, Nationality, Currency, Savings, Frequency, Age, Insight, Style, Reviews, Save }
const LAST = Step.Save;
const NATIONALITY_RESULTS = 12;
const MIN_BAR_PERCENT = 6;

const Choice = <T extends string>({ option, onPick }: { option: Option<T>; onPick: (v: T) => void }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={option.label} onPress={() => onPick(option.value)} style={styles.choice}>
    <Text style={s.body}>{option.label}</Text>
  </Pressable>
);

const Choices = <T extends string>({ options, onPick }: { options: Option<T>[]; onPick: (v: T) => void }) => (
  <View style={styles.gap}>{options.map((o) => <Choice key={o.value} option={o} onPick={onPick} />)}</View>
);

export const OnboardingScreen = () => {
  const t = useT();
  const money = useMoney();
  const { locale, finishOnboarding } = usePrefs();
  const dispatch = useMobileDispatch();
  const answers = useMobileSelector((st) => st.session.quiz);
  const { data, isError, refetch } = useOnboardingQuery(locale);
  const [step, setStep] = useState(Step.Hi);
  const [country, setCountry] = useState("");
  const next = () => setStep((x) => Math.min(LAST, x + 1));
  const finish = (signUp: boolean) => {
    dispatch(sessionActions.finishOnboarding());
    finishOnboarding();
    router.replace("/");
    if (signUp) router.push("/welcome");
  };

  if (isError) return <SafeAreaView style={[s.screen, s.pad]}><ErrorRetry onRetry={refetch} /></SafeAreaView>;
  if (!data) return <SafeAreaView style={s.screen}><Loading /></SafeAreaView>;

  const persona = personaFor(answers);
  const max = Math.max(...data.savingsByStay.map((x) => x.amountCents));
  const currencyLabel = data.currencies.find((c) => c.value === answers.currency)?.label;
  const proceed = <Button label={t("onboarding.soundsGood")} onPress={next} />;

  const screens: Record<Step, { say: string; body: ReactNode }> = {
    [Step.Hi]: { say: t("onboarding.hi"), body: <Button label={t("onboarding.ready")} onPress={next} /> },
    [Step.Nationality]: {
      say: t("onboarding.nationality"),
      body: (
        <View style={styles.gap}>
          <TextInput accessibilityLabel={t("onboarding.nationalityPlaceholder")} placeholder={t("onboarding.nationalityPlaceholder")} placeholderTextColor={colors.inkMuted} value={country} onChangeText={setCountry} style={s.input} />
          <Choices
            options={data.nationalities.filter((n) => n.label.toLowerCase().includes(country.trim().toLowerCase())).slice(0, NATIONALITY_RESULTS)}
            onPick={(v) => { dispatch(sessionActions.answerQuiz({ nationality: v })); next(); }}
          />
        </View>
      ),
    },
    [Step.Currency]: { say: t("onboarding.currency"), body: <Choices options={data.currencies} onPick={(v) => { dispatch(sessionActions.answerQuiz({ currency: CurrencyCode.parse(v) })); next(); }} /> },
    [Step.Savings]: {
      say: `${currencyLabel ? `${t("onboarding.currencyPicked", { currency: currencyLabel })} ` : ""}${t("onboarding.savings")}`,
      body: (
        <View style={styles.gap}>
          {data.savingsByStay.map((x) => (
            <View key={x.label} style={s.row} accessible accessibilityLabel={`${x.label}: ${money(x.amountCents)}`}>
              <Text style={[s.body, styles.barLabel]}>{x.label}</Text>
              <View style={styles.flex}><View style={[styles.bar, { width: `${Math.max(MIN_BAR_PERCENT, Math.sqrt(x.amountCents / max) * 100)}%` }]} /></View>
              <Text style={s.strong}>{money(x.amountCents)}</Text>
            </View>
          ))}
          {proceed}
        </View>
      ),
    },
    [Step.Frequency]: { say: t("onboarding.frequency"), body: <Choices options={data.frequencies} onPick={(v) => { dispatch(sessionActions.answerQuiz({ frequency: TravelFrequency.parse(v) })); next(); }} /> },
    [Step.Age]: { say: t("onboarding.age"), body: <Choices options={data.ages} onPick={(v) => { dispatch(sessionActions.answerQuiz({ age: AgeBand.parse(v) })); next(); }} /> },
    [Step.Insight]: {
      say: answers.frequency ? t("onboarding.insight", { percent: travelPercentile(answers.frequency) }) : t("onboarding.persona"),
      body: (
        <View style={styles.gap}>
          <Text style={s.muted}>{t("onboarding.persona")}</Text>
          {persona && <Text style={styles.persona}>{data.personas[persona.id]}</Text>}
          {proceed}
        </View>
      ),
    },
    [Step.Style]: { say: t("onboarding.style"), body: <Choices options={data.styles} onPick={(v) => { dispatch(sessionActions.answerQuiz({ style: HotelStyle.parse(v) })); next(); }} /> },
    [Step.Reviews]: {
      say: t("onboarding.reviews"),
      body: (
        <View style={styles.gap}>
          {data.reviews.map((r) => (
            <View key={r.name} style={[s.card, styles.review]}>
              <Text style={styles.stars} accessibilityLabel={t("hotel.stars", { count: r.stars })}>{"★".repeat(r.stars)}</Text>
              <Text style={s.body}>{r.text}</Text>
              <Text style={s.muted}>{r.name}</Text>
            </View>
          ))}
          <Button label={t("onboarding.continue")} onPress={next} />
        </View>
      ),
    },
    [Step.Save]: {
      say: t("onboarding.save"),
      body: (
        <View style={styles.gap}>
          <Text style={s.muted}>{t("onboarding.saveBody")}</Text>
          <Button label={t("onboarding.continue")} onPress={() => finish(true)} />
          <Button label={t("onboarding.later")} variant={ButtonVariant.Ghost} onPress={() => finish(false)} />
        </View>
      ),
    },
  };

  const screen = screens[step];
  return (
    <SafeAreaView style={s.screen}>
      <View style={[s.pad, s.row, styles.top]}>
        <Pressable accessibilityRole="button" accessibilityLabel={t("onboarding.back")} accessibilityState={{ disabled: step === Step.Hi }} disabled={step === Step.Hi} onPress={() => setStep((x) => Math.max(Step.Hi, x - 1))} style={[styles.icon, step === Step.Hi && styles.off]}>
          <Text style={styles.glyph}>{I18nManager.isRTL ? "›" : "‹"}</Text>
        </Pressable>
        <View style={styles.track} accessible accessibilityRole="progressbar" accessibilityLabel={t("onboarding.progress", { step: step + 1, total: LAST + 1 })} accessibilityValue={{ min: 0, max: LAST, now: step }}>
          <View style={[styles.fill, { width: `${(step / LAST) * 100}%` }]} />
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={t("onboarding.skip")} onPress={() => finish(false)} style={styles.skip}>
          <Text style={[s.strong, styles.brand]}>{t("onboarding.skip")}</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {step === Step.Hi
          ? <View style={styles.hi}><Finn size={120} /><Text style={[s.h1, styles.centerText]}>{screen.say}</Text></View>
          : <FinnSays>{screen.say}</FinnSays>}
        {screen.body}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  top: { paddingVertical: space.sm },
  content: { padding: space.lg, gap: space.xl },
  gap: { gap: space.md },
  flex: { flex: 1 },
  choice: { minHeight: MIN_TOUCH + space.sm, justifyContent: "center", paddingHorizontal: space.lg, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  barLabel: { width: 110 },
  bar: { height: 14, borderRadius: radius.pill, backgroundColor: colors.accent },
  persona: { alignSelf: "flex-start", fontSize: 18, fontWeight: "700", color: colors.accent, backgroundColor: colors.accentSoft, borderRadius: radius.pill, paddingHorizontal: space.lg, paddingVertical: space.sm, overflow: "hidden" },
  review: { padding: space.lg, gap: space.xs },
  stars: { color: colors.star },
  icon: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: "center", justifyContent: "center" },
  glyph: { fontSize: 26, color: colors.ink },
  off: { opacity: 0.3 },
  track: { flex: 1, height: space.sm, borderRadius: radius.pill, backgroundColor: colors.line, overflow: "hidden" },
  fill: { height: "100%", backgroundColor: colors.brand },
  skip: { minHeight: MIN_TOUCH, justifyContent: "center", paddingHorizontal: space.sm },
  brand: { color: colors.brand },
  hi: { alignItems: "center", gap: space.lg },
  centerText: { textAlign: "center" },
});
