import { Stack } from "expo-router";
import { MonedaProvider } from "@/context/MonedaContext";

export default function RootLayout() {
  return (
    <MonedaProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </MonedaProvider>
  );
}