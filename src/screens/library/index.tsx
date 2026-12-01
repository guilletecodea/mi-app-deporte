import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IconButton } from "@/components/button";
import { colors, spacing, type } from "@/theme";

import { ExerciseBrowser } from "./exercise-browser";

export function Library() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <ExerciseBrowser
      topInset={insets.top + spacing.lg}
      onSelect={(e) => router.push({ pathname: "/exercises/[id]", params: { id: e.id } })}
      header={
        <View style={styles.titleRow}>
          <Text style={styles.title} accessibilityRole="header">
            Ejercicios
          </Text>
          <IconButton
            icon="plus"
            label="Crear ejercicio"
            color={colors.accent}
            onPress={() => router.push("/exercises/edit")}
          />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg - spacing.xs,
    paddingRight: spacing.sm,
  },
  title: {
    ...type.largeTitle,
    color: colors.text,
  },
});
