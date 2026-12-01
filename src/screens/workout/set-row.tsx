import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Chip } from "@/components/chip";
import { NumberField, TextField } from "@/components/fields";
import { Icon } from "@/components/icon";
import { Button } from "@/components/button";
import { SET_TYPES, SET_TYPE_LABELS, SET_TYPE_SHORT, type WorkoutSet } from "@/features/workouts/types";
import { colors, radius, spacing, touchTarget, type } from "@/theme";

export type SetRowProps = {
  set: WorkoutSet;
  /** Número de serie efectiva (las de calentamiento no cuentan). */
  label: string;
  previous?: string;
  placeholderWeight?: number | null;
  placeholderReps?: number | null;
  unilateral?: boolean;
  onChange: (patch: Partial<WorkoutSet>) => void;
  onToggleDone: () => void;
  onRemove: () => void;
};

const numberText = (v: number | null | undefined) => (v == null ? undefined : String(v).replace(".", ","));

/**
 * Fila de serie: pulsa el número para ver tipo, RPE, lado, notas o eliminarla.
 * Si dejas peso/reps vacíos y marcas la serie, se rellenan con los valores sugeridos (en gris).
 */
export function SetRow({
  set,
  label,
  previous,
  placeholderWeight,
  placeholderReps,
  unilateral,
  onChange,
  onToggleDone,
  onRemove,
}: SetRowProps) {
  const [expanded, setExpanded] = useState(false);
  const typeLetter = SET_TYPE_SHORT[set.type];

  return (
    <View style={[styles.wrap, set.done && styles.done]}>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Serie ${label}, ${SET_TYPE_LABELS[set.type]}. Opciones`}
          onPress={() => setExpanded((e) => !e)}
          style={({ pressed }) => [styles.badge, pressed && { backgroundColor: colors.surfacePressed }]}
        >
          <Text style={[styles.badgeText, set.type !== "efectiva" && styles.badgeTyped]}>
            {typeLetter || label}
          </Text>
          {set.side ? <Text style={styles.side}>{set.side === "izq" ? "Izq" : "Der"}</Text> : null}
        </Pressable>
        <Text style={styles.previous} numberOfLines={1}>
          {previous ?? "–"}
        </Text>
        <NumberField
          bare={set.done}
          decimal
          accessibilityLabel={`Peso serie ${label}`}
          value={set.weight}
          placeholder={numberText(placeholderWeight) ?? "kg"}
          onChange={(weight) => onChange({ weight })}
          style={styles.weight}
        />
        <NumberField
          bare={set.done}
          accessibilityLabel={`Repeticiones serie ${label}`}
          value={set.reps}
          placeholder={numberText(placeholderReps) ?? "reps"}
          onChange={(reps) => onChange({ reps })}
          style={styles.reps}
        />
        <NumberField
          bare={set.done}
          accessibilityLabel={`RIR serie ${label}`}
          value={set.rir}
          placeholder="–"
          onChange={(rir) => onChange({ rir })}
          style={styles.rir}
        />
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: set.done }}
          accessibilityLabel={`Completar serie ${label}`}
          onPress={onToggleDone}
          style={({ pressed }) => [
            styles.check,
            set.done && styles.checkDone,
            pressed && !set.done && { backgroundColor: colors.surfacePressed },
          ]}
        >
          <Icon name="check" size={20} color={set.done ? colors.onAccent : colors.textMuted} strokeWidth={2.4} />
        </Pressable>
      </View>

      {expanded ? (
        <View style={styles.editor}>
          <View style={styles.chips}>
            {SET_TYPES.map((t) => (
              <Chip key={t} label={SET_TYPE_LABELS[t]} selected={set.type === t} onPress={() => onChange({ type: t })} />
            ))}
          </View>
          <View style={styles.editorRow}>
            <View style={styles.rpe}>
              <Text style={styles.editorLabel}>RPE</Text>
              <NumberField
                decimal
                accessibilityLabel={`RPE serie ${label}`}
                value={set.rpe}
                placeholder="–"
                onChange={(rpe) => onChange({ rpe })}
              />
            </View>
            {unilateral ? (
              <View style={styles.sideChips}>
                <Text style={styles.editorLabel}>Lado</Text>
                <View style={styles.chips}>
                  <Chip label="Ambos" selected={!set.side} onPress={() => onChange({ side: undefined })} />
                  <Chip label="Izquierdo" selected={set.side === "izq"} onPress={() => onChange({ side: "izq" })} />
                  <Chip label="Derecho" selected={set.side === "der"} onPress={() => onChange({ side: "der" })} />
                </View>
              </View>
            ) : null}
          </View>
          <TextField
            value={set.notes ?? ""}
            onChange={(notes) => onChange({ notes })}
            placeholder="Nota de la serie"
            accessibilityLabel={`Nota serie ${label}`}
          />
          <View style={styles.editorActions}>
            <Button label="Eliminar serie" variant="danger" icon="trash" onPress={onRemove} />
            <Button label="Listo" variant="secondary" onPress={() => setExpanded(false)} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

/** Cabecera de columnas, alineada con SetRow. */
export function SetHeader() {
  return (
    <View style={[styles.row, styles.header]}>
      <Text style={[styles.headerText, styles.badgeCol]}>Serie</Text>
      <Text style={[styles.headerText, styles.previous]}>Anterior</Text>
      <Text style={[styles.headerText, styles.weight]}>kg</Text>
      <Text style={[styles.headerText, styles.reps]}>Reps</Text>
      <Text style={[styles.headerText, styles.rir]}>RIR</Text>
      <View style={styles.checkCol} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radius.sm,
  },
  done: {
    backgroundColor: colors.accentSoft,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingVertical: spacing.xxs,
    paddingHorizontal: spacing.xxs,
  },
  header: {
    paddingVertical: 0,
  },
  headerText: {
    ...type.caption,
    color: colors.textMuted,
    textAlign: "center",
  },
  badgeCol: {
    width: 40,
  },
  badge: {
    width: 40,
    height: touchTarget - 4,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    ...type.metric,
    fontSize: 18,
    color: colors.text,
  },
  badgeTyped: {
    color: colors.live,
  },
  side: {
    ...type.caption,
    fontSize: 10,
    lineHeight: 12,
    color: colors.textMuted,
  },
  previous: {
    ...type.footnote,
    color: colors.textMuted,
    flex: 1,
    minWidth: 0,
    textAlign: "center",
  },
  weight: {
    width: 66,
  },
  reps: {
    width: 52,
  },
  rir: {
    width: 42,
  },
  checkCol: {
    width: touchTarget,
  },
  check: {
    width: touchTarget,
    height: touchTarget - 4,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.input,
  },
  checkDone: {
    backgroundColor: colors.accent,
  },
  editor: {
    padding: spacing.sm,
    gap: spacing.md,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  editorRow: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "flex-start",
  },
  rpe: {
    width: 72,
    gap: spacing.xs,
  },
  sideChips: {
    flex: 1,
    gap: spacing.xs,
  },
  editorLabel: {
    ...type.footnote,
    color: colors.textMuted,
  },
  editorActions: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
});
