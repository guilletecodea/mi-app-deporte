import { BarlowCondensed_600SemiBold } from "@expo-google-fonts/barlow-condensed/600SemiBold";
import { BarlowCondensed_700Bold } from "@expo-google-fonts/barlow-condensed/700Bold";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { useDataHydrated } from "@/features/data/hydration";
import { requestPersistentStorage } from "@/lib/kv";
import { colors, fonts } from "@/theme";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    BarlowCondensed_600SemiBold,
    BarlowCondensed_700Bold,
  });
  const hydrated = useDataHydrated();
  const ready = (fontsLoaded || fontError != null) && hydrated;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  useEffect(() => {
    requestPersistentStorage();
  }, []);

  if (!ready) return null;

  // Expo Router da márgenes seguros a 0 en la web: este proveedor mide los reales del iPhone
  // (barra de estado, isla dinámica, indicador de inicio) con env(safe-area-inset-*).
  return (
    <SafeAreaProvider style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: colors.background },
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerTitleStyle: { fontFamily: fonts.displaySemi, fontSize: 20, color: colors.text },
          headerShadowVisible: false,
          headerBackTitle: "Atrás",
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: "Inicio" }} />
        <Stack.Screen name="workout" options={{ title: "Entrenamiento" }} />
        <Stack.Screen name="history/index" options={{ title: "Historial" }} />
        <Stack.Screen name="history/[id]" options={{ title: "Entrenamiento" }} />
        <Stack.Screen name="routines/[id]" options={{ title: "Rutina" }} />
        <Stack.Screen name="exercises/[id]" options={{ title: "" }} />
        <Stack.Screen name="exercises/edit" options={{ title: "Nuevo ejercicio" }} />
        <Stack.Screen name="exercise-picker" options={{ title: "Elegir ejercicio", presentation: "modal" }} />
        <Stack.Screen name="weight" options={{ title: "Peso corporal" }} />
        <Stack.Screen name="schedule" options={{ title: "Calendario semanal" }} />
        <Stack.Screen name="measurements" options={{ title: "Medidas corporales" }} />
        <Stack.Screen name="photos" options={{ title: "Fotos de progreso" }} />
        <Stack.Screen name="performance/index" options={{ title: "Marcas físicas" }} />
        <Stack.Screen name="performance/[id]" options={{ title: "Marca" }} />
        <Stack.Screen name="programs/index" options={{ title: "Programas" }} />
        <Stack.Screen name="programs/[id]" options={{ title: "Programa" }} />
        <Stack.Screen name="records" options={{ title: "Récords personales" }} />
        <Stack.Screen name="nutrition/index" options={{ title: "Nutrición" }} />
        <Stack.Screen name="nutrition/add" options={{ title: "Añadir comida" }} />
        <Stack.Screen name="nutrition/library" options={{ title: "Alimentos y comidas" }} />
        <Stack.Screen name="nutrition/meal" options={{ title: "Comida guardada" }} />
        <Stack.Screen name="nutrition/food" options={{ title: "Alimento" }} />
        <Stack.Screen name="nutrition/goals" options={{ title: "Objetivos de nutrición" }} />
        <Stack.Screen name="calendar" options={{ title: "Calendario" }} />
        <Stack.Screen name="recovery/index" options={{ title: "Recuperación" }} />
        <Stack.Screen name="recovery/import" options={{ title: "Importar de Apple Salud" }} />
      </Stack>
    </SafeAreaProvider>
  );
}
