import { StyleSheet, Text, View } from "react-native";

import { colors, spacing, type } from "@/theme";

import { Chip } from "./chip";

type ScalePickerProps = {
  label: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  hints: [string, string];
};

/** Escala 1–5 con los extremos explicados. Tocar el valor elegido lo quita. */
export function ScalePicker({ label, value, onChange, hints }: ScalePickerProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Chip key={n} label={String(n)} selected={value === n} onPress={() => onChange(value === n ? undefined : n)} />
        ))}
      </View>
      <View style={styles.hints}>
        <Text style={styles.hint}>1 = {hints[0]}</Text>
        <Text style={styles.hint}>5 = {hints[1]}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
  },
  label: {
    ...type.subheadStrong,
    color: colors.text,
  },
  row: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  hints: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  hint: {
    ...type.caption,
    color: colors.textMuted,
  },
});
