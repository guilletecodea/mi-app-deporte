import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { activeElapsedSec, useWorkoutsStore } from "@/features/workouts/store";
import { formatClock } from "@/lib/format";
import { useNow } from "@/lib/use-now";
import { colors, radius, spacing, type } from "@/theme";

import { Icon } from "./icon";

/** Aviso de sesión en curso: permite recuperar un entrenamiento interrumpido. */
export function ActiveWorkoutBanner() {
  const router = useRouter();
  const active = useWorkoutsStore((s) => s.active);
  const now = useNow(1000, !!active);
  if (!active) return null;

  const done = active.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Continuar ${active.name}`}
      onPress={() => router.push("/workout")}
      style={({ pressed }) => [styles.banner, pressed && { opacity: 0.85 }]}
    >
      <View style={styles.text}>
        <Text style={styles.kicker}>{active.pausedAt ? "En pausa" : "Entrenando ahora"}</Text>
        <Text style={styles.name} numberOfLines={1}>
          {active.name}
        </Text>
        <Text style={styles.detail}>
          {formatClock(activeElapsedSec(active, now))}, {done === 1 ? "1 serie hecha" : `${done} series hechas`}
        </Text>
      </View>
      <View style={styles.cta}>
        <Text style={styles.ctaLabel}>Continuar</Text>
        <Icon name="chevron-right" size={18} color={colors.onLive} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.live,
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
  kicker: {
    ...type.footnote,
    color: colors.onLive,
    opacity: 0.75,
  },
  name: {
    ...type.headline,
    color: colors.onLive,
  },
  detail: {
    ...type.subhead,
    color: colors.onLive,
    fontVariant: ["tabular-nums"],
  },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xxs,
  },
  ctaLabel: {
    ...type.subheadStrong,
    color: colors.onLive,
  },
});
