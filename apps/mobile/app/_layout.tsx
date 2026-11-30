import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { PrefsProvider, askForRestart, loadPrefs, needsDirectionRestart, type Prefs } from "@/prefs";
import { makeMobileStore } from "@/store";
import { colors } from "@/theme";

const store = makeMobileStore();
const sheet = { presentation: "modal" } as const;

export default function RootLayout() {
  const [prefs, setPrefs] = useState<Prefs | null>(null);
  useEffect(() => {
    void loadPrefs().then((p) => {
      setPrefs(p);
      if (needsDirectionRestart(p.locale)) askForRestart(p.locale);
    });
  }, []);
  if (!prefs) return null;
  return (
    <Provider store={store}>
      <PrefsProvider initial={prefs}>
        <SafeAreaProvider>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="search" options={sheet} />
            <Stack.Screen name="filters" options={sheet} />
            <Stack.Screen name="paywall" options={sheet} />
            <Stack.Screen name="welcome" options={{ presentation: "modal" }} />
          </Stack>
        </SafeAreaProvider>
      </PrefsProvider>
    </Provider>
  );
}
