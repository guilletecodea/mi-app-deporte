import { Pressable, ScrollView, StyleSheet, Text } from "react-native";

import { colors, radius, spacing, type } from "@/theme";

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
};

export function Chip({ label, selected, onPress }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.selected,
        pressed && !selected && { backgroundColor: colors.surfacePressed },
      ]}
    >
      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
    </Pressable>
  );
}

/** Fila horizontal desplazable de chips. */
export function ChipRow<T extends string>({
  options,
  value,
  onChange,
  labels,
  allLabel,
  bleed,
}: {
  options: readonly T[];
  value: T | null;
  onChange: (value: T | null) => void;
  labels: Record<T, string>;
  /** Si se indica, añade una opción para quitar el filtro. */
  allLabel?: string;
  /** Dentro de una pantalla con margen: la fila llega hasta los bordes. */
  bleed?: boolean;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={bleed ? styles.bleed : undefined}
      contentContainerStyle={styles.row}
    >
      {allLabel ? <Chip label={allLabel} selected={value == null} onPress={() => onChange(null)} /> : null}
      {options.map((o) => (
        <Chip key={o} label={labels[o]} selected={value === o} onPress={() => onChange(value === o && allLabel ? null : o)} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bleed: {
    marginHorizontal: -spacing.md,
    flexGrow: 0,
  },
  row: {
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  chip: {
    minHeight: 34,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    justifyContent: "center",
  },
  selected: {
    backgroundColor: colors.text,
  },
  label: {
    ...type.subhead,
    color: colors.text,
  },
  labelSelected: {
    color: colors.background,
    fontWeight: "600",
  },
});
