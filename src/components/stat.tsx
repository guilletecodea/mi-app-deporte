import { StyleSheet, Text, View } from "react-native";

import { colors, spacing, type } from "@/theme";

/** Cifra con etiqueta (marcador). */
export function Stat({ label, value, unit, tone = "default" }: { label: string; value: string; unit?: string; tone?: "default" | "accent" | "live" }) {
  const color = tone === "accent" ? colors.accent : tone === "live" ? colors.live : colors.text;
  return (
    <View style={styles.stat}>
      <Text style={styles.valueRow}>
        <Text style={[styles.value, { color }]}>{value}</Text>
        {unit ? <Text style={styles.unit}> {unit}</Text> : null}
      </Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stat: {
    flex: 1,
    gap: spacing.xxs,
    minWidth: 0,
  },
  valueRow: {
    flexDirection: "row",
  },
  value: {
    ...type.metricLarge,
  },
  unit: {
    ...type.subhead,
    color: colors.textMuted,
  },
  label: {
    ...type.footnote,
    color: colors.textMuted,
  },
});
