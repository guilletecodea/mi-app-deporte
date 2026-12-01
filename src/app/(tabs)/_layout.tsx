import { Tabs } from "expo-router";
import { StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon, type IconName } from "@/components/icon";
import { colors } from "@/theme";

function tabIcon(name: IconName) {
  function TabIcon({ focused }: { focused: boolean }) {
    return <Icon name={name} size={24} color={focused ? colors.text : colors.textFaint} />;
  }
  return TabIcon;
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, 6);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.textFaint,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.separator,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: 60 + bottom,
          paddingTop: 6,
          paddingBottom: bottom,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Inicio", tabBarIcon: tabIcon("home") }} />
      <Tabs.Screen name="train" options={{ title: "Entrenar", tabBarIcon: tabIcon("train") }} />
      <Tabs.Screen name="library" options={{ title: "Ejercicios", tabBarIcon: tabIcon("library") }} />
      <Tabs.Screen name="progress" options={{ title: "Progreso", tabBarIcon: tabIcon("progress") }} />
      <Tabs.Screen name="settings" options={{ title: "Ajustes", tabBarIcon: tabIcon("settings") }} />
    </Tabs>
  );
}
