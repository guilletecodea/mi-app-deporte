import { StyleSheet, Text, View } from "react-native";

import { MUSCLE_LABELS, type Muscle } from "@/features/exercises/types";
import { formatNumber } from "@/lib/format";
import { colors, radius, spacing, type } from "@/theme";

/** Series por grupo muscular en barras horizontales, de más a menos. */
export function MuscleBars({ data }: { data: Partial<Record<Muscle, number>> }) {
  const entries = (Object.entries(data) as [Muscle, number][])
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...entries.map(([, v]) => v));

  if (entries.length === 0) return <Text style={styles.empty}>Sin series registradas.</Text>;

  return (
    <View style={styles.list}>
      {entries.map(([muscle, value]) => (
        <View key={muscle} style={styles.row}>
          <Text style={styles.label} numberOfLines={1}>
            {MUSCLE_LABELS[muscle]}
          </Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${(value / max) * 100}%` }]} />
          </View>
          <Text style={styles.value}>{formatNumber(value)}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  label: {
    ...type.subhead,
    color: colors.text,
    width: 108,
  },
  track: {
    flex: 1,
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.input,
    overflow: "hidden",
  },
  fill: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  value: {
    ...type.metric,
    fontSize: 18,
    color: colors.text,
    width: 36,
    textAlign: "right",
  },
  empty: {
    ...type.subhead,
    color: colors.textMuted,
  },
});
