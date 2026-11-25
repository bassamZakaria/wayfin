import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppSelector } from "@wayfin/api";
import { useAuth } from "@/AuthContext";
import { colors, s, space } from "@/theme";

const Row = ({ label, value, onPress }: { label: string; value?: string; onPress?: () => void }) => (
  <Pressable onPress={onPress} accessibilityRole="button" style={{ flexDirection: "row", justifyContent: "space-between", padding: space.lg, borderBottomWidth: 1, borderBottomColor: colors.line }}>
    <Text style={s.body}>{label}</Text><Text style={s.muted}>{value} ›</Text>
  </Pressable>
);

export default function Profile() {
  const { user, client } = useAuth();
  const plan = useAppSelector((st) => st.session.plan);
  const signedIn = !!user && !user.isAnonymous;
  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <ScrollView contentContainerStyle={[s.pad, { gap: space.lg, paddingBottom: 120 }]}>
        <Text style={[s.h1, { marginTop: space.md }]}>{signedIn ? user.displayName ?? user.email : "Profile"}</Text>
        {!signedIn && (
          <Pressable style={s.btn} onPress={() => client.signInWithGoogle()}><Text style={s.btnText}>Sign in (demo)</Text></Pressable>
        )}
        <Text style={s.muted}>ACCOUNT & MEMBERSHIP</Text>
        <View style={s.card}>
          <Row label="Personal details" value={user?.email} />
          <Row label="Membership" value={plan === "free" ? "Free plan" : plan} onPress={() => router.push({ pathname: "/paywall", params: { saving: "0" } })} />
          <Row label="Payment methods" />
        </View>
        <Text style={s.muted}>PREFERENCES</Text>
        <View style={s.card}><Row label="Currency" value="USD" /></View>
        <Text style={s.muted}>PRIVACY & LEGAL</Text>
        <View style={s.card}><Row label="Privacy and data" /><Row label="Legal" /></View>
        {signedIn && <Pressable onPress={() => client.signOut()} style={[s.btn, { backgroundColor: "#FDECE4" }]}><Text style={[s.btnText, { color: colors.danger }]}>Sign out</Text></Pressable>}
        <Text style={[s.muted, { textAlign: "center" }]}>v0.1.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
