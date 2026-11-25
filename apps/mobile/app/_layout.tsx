import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useRef } from "react";
import { Provider } from "react-redux";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { makeStore, type AppStore } from "@wayfin/api";
import { AuthProvider } from "@/AuthContext";
import { getDataSource } from "@/backend";
import { colors } from "@/theme";

export default function RootLayout() {
  const store = useRef<AppStore | null>(null);
  store.current ??= makeStore(getDataSource());
  return (
    <Provider store={store.current}>
      <AuthProvider>
        <SafeAreaProvider>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="search" options={{ presentation: "formSheet", sheetAllowedDetents: [0.92], sheetGrabberVisible: true }} />
            <Stack.Screen name="paywall" options={{ presentation: "formSheet", sheetAllowedDetents: [0.7], sheetGrabberVisible: true }} />
          </Stack>
        </SafeAreaProvider>
      </AuthProvider>
    </Provider>
  );
}
