import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Button, IconButton } from "@/components/button";
import { TextField } from "@/components/fields";
import { useOpenPicker } from "@/features/exercises/use-open-picker";
import { useExercise } from "@/features/exercises/store";
import { MUSCLE_LABELS } from "@/features/exercises/types";
import { adviseProgression, type ProgressionAdvice } from "@/features/progression/rules";
import { useSettingsStore } from "@/features/settings/store";
import { formatSet, useExerciseSessions } from "@/features/workouts/hooks";
import { useWorkoutsStore } from "@/features/workouts/store";
import type { WorkoutExercise } from "@/features/workouts/types";
import { notify } from "@/lib/confirm";
import { primeAudio } from "@/lib/beep";
import { formatClock, formatDate } from "@/lib/format";
import { colors, radius, spacing, type } from "@/theme";

import { SetHeader, SetRow } from "./set-row";

const ADVICE_COLORS: Record<ProgressionAdvice["kind"], string> = {
  "primera-vez": colors.textMuted,
  "subir-peso": colors.accent,
  "subir-reps": colors.text,
  mantener: colors.text,
  estancado: colors.live,
};

type ExerciseBlockProps = {
  item: WorkoutExercise;
  index: number;
  count: number;
  supersetStart: boolean;
  linkedWithNext: boolean;
};

export function ExerciseBlock({ item, index, count, supersetStart, linkedWithNext }: ExerciseBlockProps) {
  const router = useRouter();
  const exercise = useExercise(item.exerciseId);
  const sessions = useExerciseSessions(item.exerciseId);
  const incrementKg = useSettingsStore((s) => s.preferences.weightIncrementKg);
  const actions = useWorkoutsStore.getState();
  const openPicker = useOpenPicker();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(!!item.notes);

  const target = item.target;
  const advice = useMemo(() => {
    // Las sesiones de descarga no cuentan para la progresión.
    const base = adviseProgression({
      repMin: target?.repMin ?? 8,
      repMax: target?.repMax ?? 12,
      targetWeight: target?.weight,
      incrementKg,
      sessions: sessions.filter((s) => !s.deload),
    });
    const factor = target?.deloadWeightFactor;
    if (!factor) return base;
    const weight = base.weight != null ? Math.round(base.weight * factor * 2) / 2 : null;
    return {
      ...base,
      weight,
      reason: `Semana de descarga: ${Math.round(factor * 100)} % del peso${weight != null ? ` (${String(weight).replace(".", ",")} kg)` : ""} y menos series. Sin buscar el fallo.`,
    };
  }, [target, incrementKg, sessions]);

  const last = sessions[0];
  const lastWorking = last?.sets.filter((s) => s.type !== "calentamiento") ?? [];
  const lastWarmups = last?.sets.filter((s) => s.type === "calentamiento") ?? [];
  const doneCount = item.sets.filter((s) => s.done).length;

  // Numeración: las series de calentamiento no cuentan; cada una se compara con la misma de la última vez.
  const rows: { setIndex: number; label: string; prevSet?: (typeof lastWorking)[number] }[] = [];
  for (let i = 0, w = 0, c = 0; i < item.sets.length; i++) {
    if (item.sets[i].type === "calentamiento") rows.push({ setIndex: i, label: "C", prevSet: lastWarmups[c++] });
    else rows.push({ setIndex: i, label: String(++w), prevSet: lastWorking[w - 1] });
  }

  return (
    <View style={[styles.card, item.supersetId && styles.superset]}>
      {supersetStart ? <Text style={styles.supersetLabel}>Superserie</Text> : null}

      <View style={styles.header}>
        <Pressable
          style={styles.titleWrap}
          accessibilityRole="button"
          accessibilityLabel={`${exercise.name}. Ver ficha del ejercicio`}
          onPress={() => router.push({ pathname: "/exercises/[id]", params: { id: exercise.id } })}
        >
          <Text style={styles.name}>{exercise.name}</Text>
          <Text style={styles.meta}>
            {MUSCLE_LABELS[exercise.primary]}, {doneCount}/{item.sets.length} series
          </Text>
        </Pressable>
        <IconButton
          icon="more"
          label="Opciones del ejercicio"
          color={menuOpen ? colors.accent : colors.text}
          onPress={() => setMenuOpen((m) => !m)}
        />
      </View>

      {menuOpen ? (
        <View style={styles.menu}>
          <IconButton icon="arrow-up" label="Subir" disabled={index === 0} onPress={() => actions.moveExercise(item.id, -1)} />
          <IconButton icon="arrow-down" label="Bajar" disabled={index === count - 1} onPress={() => actions.moveExercise(item.id, 1)} />
          <IconButton
            icon="link"
            label={linkedWithNext ? "Separar de la superserie" : "Superserie con el siguiente"}
            color={linkedWithNext ? colors.accent : colors.text}
            disabled={index === count - 1}
            onPress={() => actions.toggleSupersetWithNext(item.id)}
          />
          <IconButton
            icon="swap"
            label="Sustituir ejercicio"
            onPress={() => openPicker("Sustituir ejercicio", (id) => actions.replaceExercise(item.id, id))}
          />
          <IconButton icon="note" label="Notas del ejercicio" onPress={() => setNotesOpen((n) => !n)} />
          <View style={styles.flex} />
          <IconButton icon="trash" label="Quitar ejercicio" color={colors.danger} onPress={() => actions.removeExercise(item.id)} />
        </View>
      ) : null}

      <View style={styles.info}>
        {target ? (
          <Text style={styles.target}>
            Objetivo: {target.sets} × {target.repMin === target.repMax ? target.repMin : `${target.repMin}–${target.repMax}`}
            {target.rir != null ? `, RIR ${target.rir}` : ""}
            {target.rpe != null ? `, RPE ${String(target.rpe).replace(".", ",")}` : ""}
            {target.restSec ? `, descanso ${formatClock(target.restSec)}` : ""}
          </Text>
        ) : null}
        <Text style={[styles.advice, { color: ADVICE_COLORS[advice.kind] }]}>{advice.reason}</Text>
        {last ? (
          <Text style={styles.lastTime}>
            Última vez ({formatDate(last.date)}): {lastWorking.map(formatSet).join(", ") || "sin series efectivas"}
          </Text>
        ) : null}
        {target?.notes ? <Text style={styles.lastTime}>Nota de la rutina: {target.notes}</Text> : null}
      </View>

      {notesOpen ? (
        <TextField
          value={item.notes}
          onChange={(notes) => actions.setExerciseNotes(item.id, notes)}
          placeholder="Notas de hoy para este ejercicio"
          accessibilityLabel={`Notas de ${exercise.name}`}
        />
      ) : null}

      <View style={styles.sets}>
        <SetHeader />
        {rows.map(({ setIndex, label, prevSet }) => {
          const set = item.sets[setIndex];
          const isWarmup = set.type === "calentamiento";

          const placeholderWeight = isWarmup ? prevSet?.weight ?? null : advice.weight ?? prevSet?.weight ?? null;
          const placeholderReps = isWarmup ? prevSet?.reps ?? null : advice.reps;

          return (
            <SetRow
              key={set.id}
              set={set}
              label={label}
              previous={prevSet ? formatSet(prevSet).replace(" kg", "") : undefined}
              placeholderWeight={placeholderWeight}
              placeholderReps={placeholderReps}
              unilateral={exercise.unilateral}
              onChange={(patch) => actions.updateSet(item.id, set.id, patch)}
              onRemove={() => actions.removeSet(item.id, set.id)}
              onToggleDone={() => {
                if (!set.done && (set.reps ?? placeholderReps) == null) {
                  notify("Faltan repeticiones", "Escribe cuántas repeticiones has hecho.");
                  return;
                }
                primeAudio();
                actions.toggleSetDone(item.id, set.id, { weight: placeholderWeight, reps: placeholderReps });
              }}
            />
          );
        })}
      </View>

      <View style={styles.footer}>
        <Button label="Añadir serie" icon="plus" variant="ghost" onPress={() => actions.addSet(item.id)} />
        <Button label="Calentamiento" variant="ghost" onPress={() => actions.addSet(item.id, "calentamiento")} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    gap: spacing.md,
  },
  superset: {
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
  },
  supersetLabel: {
    ...type.footnote,
    color: colors.accent,
    fontWeight: "600",
    paddingHorizontal: spacing.sm,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  titleWrap: {
    flex: 1,
    gap: spacing.xxs,
    paddingHorizontal: spacing.sm,
  },
  name: {
    ...type.headline,
    color: colors.text,
  },
  meta: {
    ...type.footnote,
    color: colors.textMuted,
  },
  menu: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.input,
    borderRadius: radius.sm,
  },
  flex: {
    flex: 1,
  },
  info: {
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  target: {
    ...type.subheadStrong,
    color: colors.text,
  },
  advice: {
    ...type.subhead,
  },
  lastTime: {
    ...type.footnote,
    color: colors.textMuted,
  },
  sets: {
    gap: spacing.xs,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
});
