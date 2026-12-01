import { StyleSheet, Text, View } from "react-native";

import { formatNumber } from "@/lib/format";
import { colors, radius, spacing, type } from "@/theme";

export type Bar = { label: string; value: number };

/** Barras verticales simples. La última se resalta (periodo actual). */
export function BarChart({ bars, height = 120 }: { bars: Bar[]; height?: number }) {
  const max = Math.max(1, ...bars.map((b) => b.value));
  return (
    <View style={styles.wrap}>
      <View style={[styles.bars, { height }]}>
        {bars.map((b, i) => (
          <View key={`${b.label}-${i}`} style={styles.col}>
            <Text style={styles.value}>{b.value > 0 ? formatNumber(b.value) : ""}</Text>
            <View
              style={[
                styles.bar,
                { height: Math.max(2, (b.value / max) * (height - 20)) },
                i === bars.length - 1 && styles.current,
              ]}
            />
          </View>
        ))}
      </View>
      <View style={styles.labels}>
        {bars.map((b, i) => (
          <Text key={`${b.label}-${i}`} style={styles.label} numberOfLines={1}>
            {b.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
  },
  bars: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing.xs,
  },
  col: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    gap: spacing.xxs,
  },
  bar: {
    width: "70%",
    borderRadius: radius.sm / 2,
    backgroundColor: colors.surfacePressed,
  },
  current: {
    backgroundColor: colors.accent,
  },
  value: {
    ...type.caption,
    fontSize: 10,
    color: colors.textMuted,
  },
  labels: {
    flexDirection: "row",
    gap: spacing.xs,
  },
  label: {
    ...type.caption,
    fontSize: 10,
    color: colors.textMuted,
    flex: 1,
    textAlign: "center",
  },
});
