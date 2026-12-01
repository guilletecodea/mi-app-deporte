import { Stack, useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button, IconButton } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { TextField } from "@/components/fields";
import { Screen } from "@/components/screen";
import { useOpenPicker } from "@/features/exercises/use-open-picker";
import { advanceProgramIfWeekComplete } from "@/features/programs/use-active-program";
import { activeElapsedSec, useWorkoutsStore } from "@/features/workouts/store";
import { confirmAction } from "@/lib/confirm";
import { formatClock } from "@/lib/format";
import { useNow } from "@/lib/use-now";
import { colors, radius, spacing, type } from "@/theme";

import { ExerciseBlock } from "./exercise-block";
import { RestBar } from "./rest-bar";

/** Entrenamiento en directo. Todo se guarda en cada cambio. */
export function LiveWorkout() {
  const router = useRouter();
  const active = useWorkoutsStore((s) => s.active);
  const actions = useWorkoutsStore.getState();
  const openPicker = useOpenPicker();
  /** Evita la redirección automática cuando somos nosotros quienes cerramos la sesión. */
  const leaving = useRef(false);

  useEffect(() => {
    // Si se abre esta pantalla sin sesión (p. ej. enlace antiguo), vuelve a Entrenar.
    if (!active && !leaving.current) router.replace("/train");
  }, [active, router]);

  if (!active) return null;

  const pendingWithData = active.exercises.reduce(
    (n, e) => n + e.sets.filter((s) => !s.done && (s.weight != null || s.reps != null)).length,
    0,
  );
  const doneSets = active.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);

  const finish = async () => {
    if (doneSets === 0) {
      const discard = await confirmAction(
        "No hay series completadas",
        "Marca al menos una serie para guardar el entrenamiento. ¿Quieres descartarlo?",
        "Descartar",
      );
      if (discard) {
        leaving.current = true;
        actions.discardWorkout();
        router.replace("/train");
      }
      return;
    }
    if (pendingWithData > 0) {
      const ok = await confirmAction(
        "Series sin marcar",
        `${pendingWithData === 1 ? "Hay 1 serie con datos sin marcar" : `Hay ${pendingWithData} series con datos sin marcar`}. Solo se guardan las series marcadas.`,
        "Terminar",
      );
      if (!ok) return;
    }
    leaving.current = true;
    const id = actions.finishWorkout();
    advanceProgramIfWeekComplete();
    if (id) router.replace({ pathname: "/history/[id]", params: { id, fresh: "1" } });
  };

  const discard = async () => {
    const ok = await confirmAction(
      "Descartar entrenamiento",
      "Se borrará esta sesión y no quedará en el historial.",
      "Descartar",
    );
    if (ok) {
      leaving.current = true;
      actions.discardWorkout();
      router.replace("/train");
    }
  };

  return (
    <View style={styles.root}>
      <Stack.Screen
        options={{
          headerTitle: () => <ElapsedTitle />,
          headerLeft: () => (
            <IconButton icon="chevron-down" label="Minimizar entrenamiento" onPress={() => router.back()} />
          ),
          headerRight: () => <Button label="Terminar" onPress={finish} style={styles.finish} />,
          gestureEnabled: false,
        }}
      />
      <Screen bottomInset={active.rest ? 110 : 0}>
        <View style={styles.top}>
          <TextField
            value={active.name}
            onChange={actions.renameWorkout}
            accessibilityLabel="Nombre del entrenamiento"
          />
          <Button
            label={active.pausedAt ? "Reanudar entrenamiento" : "Pausar"}
            icon={active.pausedAt ? "play" : "pause"}
            variant={active.pausedAt ? "live" : "secondary"}
            onPress={() => (active.pausedAt ? actions.resumeWorkout() : actions.pauseWorkout())}
          />
        </View>

        {active.exercises.length === 0 ? (
          <EmptyState
            title="Añade tu primer ejercicio"
            body="Busca en la biblioteca y registra cada serie con peso, repeticiones y RIR."
          />
        ) : null}

        {active.exercises.map((item, index) => {
          const prev = active.exercises[index - 1];
          const next = active.exercises[index + 1];
          return (
            <ExerciseBlock
              key={item.id}
              item={item}
              index={index}
              count={active.exercises.length}
              supersetStart={!!item.supersetId && prev?.supersetId !== item.supersetId}
              linkedWithNext={!!item.supersetId && next?.supersetId === item.supersetId}
            />
          );
        })}

        <Button
          label="Añadir ejercicio"
          icon="plus"
          variant="secondary"
          size="lg"
          onPress={() => openPicker("Añadir ejercicio", (id) => actions.addExercise(id))}
        />

        <TextField
          label="Notas del entrenamiento"
          value={active.notes}
          onChange={actions.setWorkoutNotes}
          placeholder="Sensaciones, molestias, contexto…"
          multiline
        />

        <View style={styles.bottomActions}>
          <Button label="Terminar entrenamiento" icon="flag" size="lg" onPress={finish} />
          <Button label="Descartar entrenamiento" variant="danger" icon="trash" onPress={discard} />
        </View>
      </Screen>
      <RestBar />
    </View>
  );
}

function ElapsedTitle() {
  const active = useWorkoutsStore((s) => s.active);
  const now = useNow(1000, !!active && !active.pausedAt);
  if (!active) return null;
  return (
    <View style={styles.titleBox}>
      <Text style={[styles.clock, active.pausedAt != null && { color: colors.live }]}>
        {formatClock(activeElapsedSec(active, now))}
      </Text>
      <Text style={styles.clockLabel}>{active.pausedAt ? "En pausa" : "Tiempo total"}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  top: {
    gap: spacing.sm,
  },
  finish: {
    minHeight: 36,
    borderRadius: radius.pill,
    marginRight: spacing.sm,
  },
  titleBox: {
    alignItems: "center",
  },
  clock: {
    ...type.metric,
    color: colors.text,
  },
  clockLabel: {
    ...type.caption,
    color: colors.textMuted,
  },
  bottomActions: {
    gap: spacing.sm,
  },
});
