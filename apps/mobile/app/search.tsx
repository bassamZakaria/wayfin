import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { searchActions, useAppDispatch, useAppSelector, useSuggestPlacesQuery } from "@wayfin/api";
import { formatStayRange, nightsBetween } from "@wayfin/core";
import { useAuth } from "@/AuthContext";
import { Finn } from "@/components/Finn";
import { colors, radius, s, space } from "@/theme";

type Step = "where" | "when" | "who";
const PROMPT: Record<Step, string> = { where: "Where would you like to go?", when: "Let's set your dates.", who: "Who is travelling with you?" };
const iso = (d: Date) => d.toISOString().slice(0, 10);

const MonthGrid = ({ offset, checkIn, checkOut, onPick }: { offset: number; checkIn?: string; checkOut?: string; onPick: (d: string) => void }) => {
  const now = new Date();
  const first = new Date(Date.UTC(now.getFullYear(), now.getMonth() + offset, 1));
  const lead = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const today = iso(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
  const cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => iso(new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), i + 1))))];
  return (
    <View style={{ marginBottom: space.lg }}>
      <Text style={[s.body, { fontWeight: "600", marginBottom: 6 }]}>{first.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })}</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {cells.map((d, i) => {
          if (!d) return <View key={`e${i}`} style={{ width: `${100 / 7}%`, height: 38 }} />;
          const edge = d === checkIn || d === checkOut;
          const between = !!checkIn && !!checkOut && d > checkIn && d < checkOut;
          const past = d < today;
          return (
            <Pressable key={d} disabled={past} onPress={() => onPick(d)} accessibilityLabel={`Choose ${d}`} accessibilityState={{ selected: edge, disabled: past }}
              style={{ width: `${100 / 7}%`, height: 38, alignItems: "center", justifyContent: "center", backgroundColor: between ? colors.brandSoft : undefined }}>
              <View style={{ width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center", backgroundColor: edge ? colors.brand : undefined }}>
                <Text style={{ color: edge ? "#fff" : past ? colors.line : colors.ink, fontWeight: edge ? "700" : "400" }}>{Number(d.slice(8))}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const Stepper = ({ label, hint, value, min, max, onChange }: { label: string; hint: string; value: number; min: number; max: number; onChange: (n: number) => void }) => (
  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 10 }}>
    <View><Text style={s.body}>{label}</Text><Text style={s.muted}>{hint}</Text></View>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
      <Pressable accessibilityLabel={`Fewer ${label}`} disabled={value <= min} onPress={() => onChange(value - 1)} style={[s.ghostBtn, { paddingHorizontal: 12, paddingVertical: 4, opacity: value <= min ? 0.3 : 1 }]}><Text>−</Text></Pressable>
      <Text>{value}</Text>
      <Pressable accessibilityLabel={`More ${label}`} disabled={value >= max} onPress={() => onChange(value + 1)} style={[s.ghostBtn, { paddingHorizontal: 12, paddingVertical: 4, opacity: value >= max ? 0.3 : 1 }]}><Text>+</Text></Pressable>
    </View>
  </View>
);

export default function SearchSheet() {
  const dispatch = useAppDispatch();
  const st = useAppSelector((x) => x.search);
  const { user } = useAuth();
  const [step, setStep] = useState<Step>(st.destinationId ? "when" : "where");
  const [text, setText] = useState("");
  const { data: places = [] } = useSuggestPlacesQuery(text, { skip: text.trim().length < 2 });
  const isGuest = !user || user.isAnonymous;
  const canNext = useMemo(() => (step === "where" ? !!st.destinationId : step === "when" ? !!st.checkIn && !!st.checkOut : true), [step, st]);

  const pick = (d: string) => {
    if (!st.checkIn || st.checkOut || d <= st.checkIn) dispatch(searchActions.setDates({ checkIn: d, checkOut: "" }));
    else dispatch(searchActions.setDates({ checkIn: st.checkIn, checkOut: d }));
  };
  const next = () => {
    if (step === "where") return setStep("when");
    if (step === "when") return setStep("who");
    router.dismiss();
    router.push("/results");
  };
  const Collapsed = ({ id, label, value, ph }: { id: Step; label: string; value?: string; ph: string }) => (
    <Pressable onPress={() => setStep(id)} style={[s.card, { padding: space.lg, flexDirection: "row", justifyContent: "space-between" }]}>
      <Text style={s.muted}>{label}</Text><Text style={{ color: value ? colors.ink : colors.brand, fontWeight: "500" }}>{value || ph}</Text>
    </Pressable>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas, padding: space.lg }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: space.lg }}>
        <Finn size={44} />
        <View style={{ backgroundColor: colors.surface, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 8 }}><Text>{PROMPT[step]}</Text></View>
      </View>
      <ScrollView contentContainerStyle={{ gap: space.md, paddingBottom: 100 }} keyboardShouldPersistTaps="handled">
        {step === "where" ? (
          <View style={[s.card, { padding: space.lg }]}>
            <Text style={[s.h2, { marginBottom: 8 }]}>Where</Text>
            <TextInput autoFocus accessibilityLabel="Destination" placeholder="Find a hotel or destination" value={text} onChangeText={setText} style={{ borderWidth: 1, borderColor: colors.line, borderRadius: 12, padding: 12 }} />
            {places.map((p) => (
              <Pressable key={p.id} accessibilityRole="button" onPress={() => { dispatch(searchActions.setWhere({ id: p.destinationId, label: p.label })); setStep("when"); }} style={{ paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.line }}>
                <Text style={s.body}>{p.kind === "hotel" ? "🏨 " : "📍 "}{p.label}</Text><Text style={s.muted}>{p.sublabel}</Text>
              </Pressable>
            ))}
          </View>
        ) : <Collapsed id="where" label="Where" value={st.destinationLabel} ph="Add destination" />}
        {step === "when" ? (
          <View style={[s.card, { padding: space.lg }]}>
            <Text style={[s.h2, { marginBottom: 8 }]}>When</Text>
            {[0, 1, 2].map((m) => <MonthGrid key={m} offset={m} checkIn={st.checkIn} checkOut={st.checkOut || undefined} onPick={pick} />)}
          </View>
        ) : <Collapsed id="when" label="When" value={st.checkIn && st.checkOut ? `${formatStayRange(st.checkIn, st.checkOut)} · ${nightsBetween(st.checkIn, st.checkOut)} nights` : undefined} ph="Add dates" />}
        {step === "who" ? (
          <View style={[s.card, { padding: space.lg }]}>
            <Text style={s.h2}>Travellers</Text>
            <Stepper label="Adults" hint="12+" value={st.travellers.adults} min={1} max={8} onChange={(adults) => dispatch(searchActions.setTravellers({ ...st.travellers, adults }))} />
            <Stepper label="Children" hint="0 to 12" value={st.travellers.children} min={0} max={6} onChange={(children) => dispatch(searchActions.setTravellers({ ...st.travellers, children }))} />
            <Stepper label="Rooms" hint={isGuest ? "More rooms need an account" : ""} value={st.travellers.rooms} min={1} max={isGuest ? 1 : 4} onChange={(rooms) => dispatch(searchActions.setTravellers({ ...st.travellers, rooms }))} />
          </View>
        ) : <Collapsed id="who" label="Travellers" value={`${st.travellers.adults + st.travellers.children} guests · ${st.travellers.rooms} room`} ph="Add guests" />}
      </ScrollView>
      <View style={{ position: "absolute", left: space.lg, right: space.lg, bottom: 30, flexDirection: "row", justifyContent: "space-between" }}>
        <Pressable onPress={() => { dispatch(searchActions.clearSearch()); setText(""); setStep("where"); }} style={[s.ghostBtn, { backgroundColor: colors.surface }]}><Text>Clear</Text></Pressable>
        <Pressable disabled={!canNext} onPress={next} style={[s.btn, { paddingHorizontal: 32, opacity: canNext ? 1 : 0.4 }]}><Text style={s.btnText}>{step === "who" ? "Search" : "Next"}</Text></Pressable>
      </View>
    </View>
  );
}
