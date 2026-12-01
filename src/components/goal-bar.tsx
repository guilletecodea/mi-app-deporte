import { StyleSheet, Text, View } from "react-native";

import { formatNumber } from "@/lib/format";
import { colors, radius, spacing, type } from "@/theme";

type GoalBarProps = {
  label: string;
  value: number;
  goal?: number | null;
  unit: string;
  /** Resaltar (p. ej. la proteína, el objetivo principal). */
  strong?: boolean;
};

/** Barra de progreso hacia un objetivo diario. Sin objetivo, muestra solo el valor. */
export function GoalBar({ label, value, goal, unit, strong }: GoalBarProps) {
  const pct = goal ? Math.round((value / goal) * 100) : null;
  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={[styles.label, strong && styles.labelStrong]}>{label}</Text>
        <Text style={styles.value}>
          {formatNumber(Math.round(value))}
          {goal ? <Text style={styles.goal}> / {formatNumber(goal)} {unit}</Text> : <Text style={styles.goal}> {unit}</Text>}
          {pct != null ? <Text style={[styles.goal, pct >= 100 && styles.done]}>  {pct} %</Text> : null}
        </Text>
      </View>
      {goal ? (
        <View style={styles.track}>
          <View
            style={[
              styles.fill,
              { width: `${Math.min(100, (value / goal) * 100)}%` },
              strong && styles.fillStrong,
              pct != null && pct >= 100 && styles.fillDone,
            ]}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  label: {
    ...type.subhead,
    color: colors.textMuted,
  },
  labelStrong: {
    color: colors.text,
    fontWeight: "600",
  },
  value: {
    ...type.metric,
    fontSize: 18,
    color: colors.text,
  },
  goal: {
    ...type.footnote,
    color: colors.textMuted,
  },
  done: {
    color: colors.accent,
    fontWeight: "600",
  },
  track: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.input,
    overflow: "hidden",
  },
  fill: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.textMuted,
  },
  fillStrong: {
    backgroundColor: colors.accent,
  },
  fillDone: {
    backgroundColor: colors.accent,
  },
});
