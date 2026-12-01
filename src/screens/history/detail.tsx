import { Stack, useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/button";
import { Chip } from "@/components/chip";
import { EmptyState } from "@/components/empty-state";
import { TextField } from "@/components/fields";
import { Group, Row, Section, Separator } from "@/components/group";
import { Icon } from "@/components/icon";
import { MuscleBars } from "@/components/muscle-bars";
import { Screen } from "@/components/screen";
import { Stat } from "@/components/stat";
import { useExerciseLookup } from "@/features/exercises/store";
import { formatSet, useWorkout } from "@/features/workouts/hooks";
import {
  setsByMuscle,
  workoutRepCount,
  workoutSetCount,
  workoutVolume,
} from "@/features/workouts/stats";
import { useWorkoutsStore } from "@/features/workouts/store";
import { SET_TYPE_LABELS, type PersonalRecord } from "@/features/workouts/types";
import { confirmAction } from "@/lib/confirm";
import { formatDuration, formatKg, formatLongDate, formatNumber, formatVolume } from "@/lib/format";
import { colors, spacing, type } from "@/theme";

const RECORD_LABELS: Record<PersonalRecord["kind"], string> = {
  peso: "Peso máximo",
  "1rm": "1RM estimado",
  "volumen-serie": "Mejor serie (peso × reps)",
};

/** Resumen de un entrenamiento: se muestra al terminar (fresh) y desde el historial. */
export function WorkoutDetail({ id, fresh }: { id: string; fresh: boolean }) {
  const router = useRouter();
  const workout = useWorkout(id);
  const history = useWorkoutsStore((s) => s.history);
  const updateWorkout = useWorkoutsStore((s) => s.updateWorkout);
  const deleteWorkout = useWorkoutsStore((s) => s.deleteWorkout);
  const lookup = useExerciseLookup();

  if (!workout) {
    return (
      <Screen>
        <EmptyState title="Entrenamiento no encontrado" body="Puede que se haya eliminado." />
      </Screen>
    );
  }

  const volume = workoutVolume(workout);
  const sets = workoutSetCount(workout);
  const reps = workoutRepCount(workout);
  const muscles = setsByMuscle([workout], lookup);
  const previous = history.find(
    (w) =>
      w.id !== workout.id &&
      w.startedAt < workout.startedAt &&
      (workout.routineId ? w.routineId === workout.routineId : w.name === workout.name),
  );

  return (
    <>
      <Stack.Screen options={{ title: fresh ? "Resumen" : "Entrenamiento", headerBackVisible: !fresh, gestureEnabled: !fresh }} />
      <Screen>
        <View style={styles.hero}>
          {fresh ? <Text style={styles.kicker}>Entrenamiento guardado</Text> : null}
          <Text style={styles.title}>{workout.name}</Text>
          <Text style={styles.date}>{formatLongDate(workout.startedAt)}</Text>
        </View>

        <Group style={styles.statsBox}>
          <View style={styles.statsRow}>
            <Stat label="Duración" value={formatDuration(workout.durationSec)} />
            <Stat label="Volumen" value={formatVolume(volume)} tone="accent" />
          </View>
          <View style={styles.statsRow}>
            <Stat label="Series efectivas" value={String(sets)} />
            <Stat label="Repeticiones" value={String(reps)} />
          </View>
        </Group>

        {workout.records.length > 0 ? (
          <Section title="Récords personales">
            <Group>
              {workout.records.map((r, i) => (
                <View key={`${r.exerciseId}-${r.kind}`}>
                  {i > 0 ? <Separator /> : null}
                  <Row
                    icon="trophy"
                    iconColor={colors.live}
                    label={lookup(r.exerciseId).name}
                    detail={`${RECORD_LABELS[r.kind]}: ${formatKg(Math.round(r.value * 10) / 10)}${
                      r.previous != null ? ` (antes ${formatKg(Math.round(r.previous * 10) / 10)})` : ""
                    }, con ${formatSet(r)}`}
                  />
                </View>
              ))}
            </Group>
          </Section>
        ) : null}

        {previous ? (
          <Section title="Frente a la sesión anterior" footer={`Comparado con el ${formatLongDate(previous.startedAt).toLowerCase()}.`}>
            <Group style={styles.statsBox}>
              <View style={styles.statsRow}>
                <Delta label="Volumen" now={volume} before={workoutVolume(previous)} format={(v) => formatVolume(Math.abs(v))} />
                <Delta label="Series" now={sets} before={workoutSetCount(previous)} format={(v) => formatNumber(Math.abs(v))} />
                <Delta
                  label="Duración"
                  now={workout.durationSec}
                  before={previous.durationSec}
                  format={(v) => formatDuration(Math.abs(v))}
                  neutral
                />
              </View>
            </Group>
          </Section>
        ) : null}

        <Section title="Grupos musculares" footer="Series efectivas: 1 por músculo principal y 0,5 por secundario.">
          <Group style={styles.padded}>
            <MuscleBars data={muscles} />
          </Group>
        </Section>

        <Section title="Esfuerzo percibido" footer="1 = muy fácil, 10 = máximo esfuerzo posible.">
          <View style={styles.effort}>
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <Chip
                key={n}
                label={String(n)}
                selected={workout.effort === n}
                onPress={() => updateWorkout(workout.id, { effort: workout.effort === n ? undefined : n })}
              />
            ))}
          </View>
        </Section>

        <TextField
          label="Notas personales"
          value={workout.notes}
          onChange={(notes) => updateWorkout(workout.id, { notes })}
          placeholder="¿Cómo te has sentido?"
          multiline
        />

        <Section title="Ejercicios">
          {workout.exercises.map((e) => {
            const exercise = lookup(e.exerciseId);
            return (
              <Group key={e.id} style={styles.padded}>
                <Text
                  style={styles.exerciseName}
                  onPress={() => router.push({ pathname: "/exercises/[id]", params: { id: e.exerciseId } })}
                >
                  {exercise.name}
                </Text>
                {e.sets.map((s, i) => (
                  <View key={s.id} style={styles.setLine}>
                    <Text style={styles.setIndex}>{s.type === "calentamiento" ? "C" : i + 1}</Text>
                    <Text style={styles.setText}>{formatSet(s)}</Text>
                    <Text style={styles.setMeta}>
                      {[
                        s.type !== "efectiva" ? SET_TYPE_LABELS[s.type] : null,
                        s.rir != null ? `RIR ${s.rir}` : null,
                        s.rpe != null ? `RPE ${String(s.rpe).replace(".", ",")}` : null,
                        s.side ? (s.side === "izq" ? "izquierdo" : "derecho") : null,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </Text>
                  </View>
                ))}
                {e.notes ? <Text style={styles.setMeta}>{e.notes}</Text> : null}
              </Group>
            );
          })}
        </Section>

        {fresh ? (
          <Button label="Hecho" size="lg" onPress={() => router.replace("/")} />
        ) : (
          <Button
            label="Eliminar del historial"
            variant="danger"
            icon="trash"
            onPress={async () => {
              const ok = await confirmAction(
                "Eliminar entrenamiento",
                "Se borrará del historial y de las estadísticas. No se puede deshacer.",
                "Eliminar",
              );
              if (ok) {
                deleteWorkout(workout.id);
                router.back();
              }
            }}
          />
        )}
      </Screen>
    </>
  );
}

function Delta({
  label,
  now,
  before,
  format,
  neutral,
}: {
  label: string;
  now: number;
  before: number;
  format: (v: number) => string;
  neutral?: boolean;
}) {
  const diff = now - before;
  const up = diff > 0;
  const color = neutral || diff === 0 ? colors.text : up ? colors.accent : colors.textMuted;
  return (
    <View style={styles.delta}>
      <View style={styles.deltaValue}>
        {diff !== 0 ? <Icon name={up ? "arrow-up" : "arrow-down"} size={16} color={color} /> : null}
        <Text style={[styles.deltaText, { color }]}>{diff === 0 ? "Igual" : format(diff)}</Text>
      </View>
      <Text style={styles.deltaLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  kicker: {
    ...type.subheadStrong,
    color: colors.accent,
  },
  title: {
    ...type.largeTitle,
    color: colors.text,
  },
  date: {
    ...type.subhead,
    color: colors.textMuted,
  },
  statsBox: {
    padding: spacing.md,
    gap: spacing.lg,
  },
  statsRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  padded: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  effort: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  exerciseName: {
    ...type.bodyStrong,
    color: colors.text,
  },
  setLine: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: spacing.md,
  },
  setIndex: {
    ...type.metric,
    fontSize: 16,
    color: colors.textFaint,
    width: 16,
  },
  setText: {
    ...type.metric,
    fontSize: 18,
    color: colors.text,
  },
  setMeta: {
    ...type.footnote,
    color: colors.textMuted,
    flex: 1,
  },
  delta: {
    flex: 1,
    gap: spacing.xxs,
  },
  deltaValue: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xxs,
  },
  deltaText: {
    ...type.metric,
  },
  deltaLabel: {
    ...type.footnote,
    color: colors.textMuted,
  },
});
