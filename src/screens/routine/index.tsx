import { Stack, useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Button, IconButton } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { LabeledNumber, TextField } from "@/components/fields";
import { Group, Row, Section, Separator } from "@/components/group";
import { Screen } from "@/components/screen";
import { useOpenPicker } from "@/features/exercises/use-open-picker";
import { useExerciseLookup } from "@/features/exercises/store";
import { MUSCLE_LABELS } from "@/features/exercises/types";
import { useActiveProgram } from "@/features/programs/use-active-program";
import { useRoutinesStore } from "@/features/routines/store";
import type { RoutineExercise } from "@/features/routines/types";
import { workoutVolume } from "@/features/workouts/stats";
import { useWorkoutsStore } from "@/features/workouts/store";
import { useStartWorkout } from "@/features/workouts/use-start-workout";
import { confirmAction } from "@/lib/confirm";
import { formatDate, formatDuration, formatVolume } from "@/lib/format";
import { colors, radius, spacing, type } from "@/theme";

export function RoutineEditor({ id }: { id: string }) {
  const router = useRouter();
  const routine = useRoutinesStore((s) => s.routines.find((r) => r.id === id));
  const store = useRoutinesStore.getState;
  const history = useWorkoutsStore((s) => s.history);
  const lookup = useExerciseLookup();
  const openPicker = useOpenPicker();
  const start = useStartWorkout();
  const program = useActiveProgram();

  if (!routine) {
    return (
      <Screen>
        <EmptyState title="Rutina no encontrada" body="Puede que se haya eliminado." />
      </Screen>
    );
  }

  const past = history.filter((w) => w.routineId === id);
  const update = (itemId: string, patch: Partial<RoutineExercise>) => store().updateExercise(id, itemId, patch);

  return (
    <>
      <Stack.Screen options={{ title: routine.name || "Rutina" }} />
      <Screen>
        <View style={styles.form}>
          <TextField
            label="Nombre"
            value={routine.name}
            onChange={(name) => store().updateRoutine(id, { name })}
            placeholder="Ej. Torso A"
          />
          <TextField
            label="Notas"
            value={routine.notes}
            onChange={(notes) => store().updateRoutine(id, { notes })}
            placeholder="Objetivo, calentamiento, indicaciones…"
            multiline
          />
        </View>

        <Section title="Ejercicios" footer="Los cambios se guardan solos.">
          {routine.exercises.length === 0 ? (
            <EmptyState title="Sin ejercicios" body="Añade ejercicios de la biblioteca y define series, repeticiones y descanso." />
          ) : null}
          {routine.exercises.map((item, index) => {
            const exercise = lookup(item.exerciseId);
            const prev = routine.exercises[index - 1];
            const next = routine.exercises[index + 1];
            const inSuperset = !!item.supersetId;
            const linkedWithNext = inSuperset && next?.supersetId === item.supersetId;
            const startsSuperset = inSuperset && prev?.supersetId !== item.supersetId;
            return (
              <View key={item.id} style={[styles.card, inSuperset && styles.supersetCard]}>
                {startsSuperset ? <Text style={styles.supersetLabel}>Superserie</Text> : null}
                <View style={styles.cardHeader}>
                  <Text style={styles.index}>{index + 1}</Text>
                  <View style={styles.cardTitle}>
                    <Text style={styles.exerciseName}>{exercise.name}</Text>
                    <Text style={styles.muscle}>{MUSCLE_LABELS[exercise.primary]}</Text>
                  </View>
                </View>

                <View style={styles.fields}>
                  <LabeledNumber
                    label="Series"
                    accessibilityLabel="Series"
                    value={item.sets}
                    onChange={(v) => update(item.id, { sets: Math.max(1, Math.min(20, v ?? 1)) })}
                  />
                  <LabeledNumber
                    label="Reps mín."
                    accessibilityLabel="Repeticiones mínimas"
                    value={item.repMin}
                    onChange={(v) => update(item.id, { repMin: Math.max(1, v ?? 1) })}
                  />
                  <LabeledNumber
                    label="Reps máx."
                    accessibilityLabel="Repeticiones máximas"
                    value={item.repMax}
                    onChange={(v) => update(item.id, { repMax: Math.max(item.repMin, v ?? item.repMin) })}
                  />
                </View>
                <View style={styles.fields}>
                  <LabeledNumber
                    label="Peso obj."
                    suffix="kg"
                    decimal
                    accessibilityLabel="Peso objetivo en kilos"
                    placeholder="Auto"
                    value={item.targetWeight}
                    onChange={(v) => update(item.id, { targetWeight: v ?? undefined })}
                  />
                  <LabeledNumber
                    label="RIR"
                    accessibilityLabel="RIR objetivo"
                    placeholder="–"
                    value={item.rir}
                    onChange={(v) => update(item.id, { rir: v ?? undefined })}
                  />
                  <LabeledNumber
                    label="RPE"
                    decimal
                    accessibilityLabel="RPE objetivo"
                    placeholder="–"
                    value={item.rpe}
                    onChange={(v) => update(item.id, { rpe: v ?? undefined })}
                  />
                  <LabeledNumber
                    label="Descanso"
                    suffix="s"
                    accessibilityLabel="Descanso en segundos"
                    value={item.restSec}
                    onChange={(v) => update(item.id, { restSec: Math.max(0, v ?? 0) })}
                  />
                </View>
                <TextField
                  value={item.notes}
                  onChange={(notes) => update(item.id, { notes })}
                  placeholder="Notas del ejercicio"
                  accessibilityLabel={`Notas de ${exercise.name}`}
                />

                <View style={styles.toolbar}>
                  <IconButton
                    icon="arrow-up"
                    label="Subir"
                    disabled={index === 0}
                    onPress={() => store().moveExercise(id, item.id, -1)}
                  />
                  <IconButton
                    icon="arrow-down"
                    label="Bajar"
                    disabled={!next}
                    onPress={() => store().moveExercise(id, item.id, 1)}
                  />
                  <IconButton
                    icon="link"
                    label={linkedWithNext ? "Separar de la superserie" : "Hacer superserie con el siguiente"}
                    color={linkedWithNext ? colors.accent : colors.text}
                    disabled={!next}
                    onPress={() => store().toggleSupersetWithNext(id, item.id)}
                  />
                  <IconButton
                    icon="swap"
                    label="Sustituir ejercicio"
                    onPress={() =>
                      openPicker("Sustituir ejercicio", (exerciseId) => store().replaceExercise(id, item.id, exerciseId))
                    }
                  />
                  <View style={styles.flex} />
                  <IconButton
                    icon="trash"
                    label="Quitar ejercicio"
                    color={colors.danger}
                    onPress={() => store().removeExercise(id, item.id)}
                  />
                </View>
              </View>
            );
          })}
          <Button
            label="Añadir ejercicio"
            icon="plus"
            variant="secondary"
            onPress={() => openPicker("Añadir a la rutina", (exerciseId) => store().addExercise(id, exerciseId))}
          />
        </Section>

        <View style={styles.actions}>
          <Button
            label="Empezar esta rutina"
            icon="play"
            size="lg"
            disabled={routine.exercises.length === 0}
            onPress={() => start(routine, program?.program.routineIds.includes(routine.id) ? program.options : undefined)}
          />
          <View style={styles.row}>
            <Button
              label="Duplicar"
              icon="copy"
              variant="secondary"
              style={styles.flex}
              onPress={() => {
                const copyId = store().duplicateRoutine(id);
                if (copyId) router.replace({ pathname: "/routines/[id]", params: { id: copyId } });
              }}
            />
            <Button
              label="Eliminar"
              icon="trash"
              variant="danger"
              style={styles.flex}
              onPress={async () => {
                const ok = await confirmAction(
                  "Eliminar rutina",
                  `Se eliminará «${routine.name}». Los entrenamientos ya hechos se conservan en el historial.`,
                  "Eliminar",
                );
                if (ok) {
                  store().removeRoutine(id);
                  router.back();
                }
              }}
            />
          </View>
        </View>

        {past.length > 0 ? (
          <Section title="Historial de la rutina">
            <Group>
              {past.slice(0, 10).map((w, i) => (
                <View key={w.id}>
                  {i > 0 ? <Separator /> : null}
                  <Row
                    label={formatDate(w.startedAt)}
                    detail={`${formatDuration(w.durationSec)}, ${formatVolume(workoutVolume(w))}`}
                    onPress={() => router.push({ pathname: "/history/[id]", params: { id: w.id } })}
                  />
                </View>
              ))}
            </Group>
          </Section>
        ) : null}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.md,
  },
  supersetCard: {
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
  },
  supersetLabel: {
    ...type.footnote,
    color: colors.accent,
    fontWeight: "600",
  },
  cardHeader: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "flex-start",
  },
  index: {
    ...type.headline,
    color: colors.textFaint,
    minWidth: 18,
  },
  cardTitle: {
    flex: 1,
    gap: spacing.xxs,
  },
  exerciseName: {
    ...type.bodyStrong,
    color: colors.text,
  },
  muscle: {
    ...type.footnote,
    color: colors.textMuted,
  },
  fields: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: -spacing.sm,
    marginBottom: -spacing.sm,
  },
  flex: {
    flex: 1,
  },
  actions: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: "row",
    gap: spacing.sm,
  },
});
