import { useRouter } from "expo-router";
import { View } from "react-native";

import { ActiveWorkoutBanner } from "@/components/active-workout-banner";
import { Button, IconButton } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { Group, Row, Section, Separator } from "@/components/group";
import { Screen } from "@/components/screen";
import { useRoutinesStore } from "@/features/routines/store";
import { workoutVolume } from "@/features/workouts/stats";
import { useWorkoutsStore } from "@/features/workouts/store";
import { useStartWorkout } from "@/features/workouts/use-start-workout";
import { formatDate, formatDuration, formatVolume } from "@/lib/format";
import { colors } from "@/theme";

export function Train() {
  const router = useRouter();
  const routines = useRoutinesStore((s) => s.routines);
  const createRoutine = useRoutinesStore((s) => s.createRoutine);
  const history = useWorkoutsStore((s) => s.history);
  const active = useWorkoutsStore((s) => s.active);
  const start = useStartWorkout();

  const lastByRoutine = new Map<string, number>();
  for (const w of history) {
    if (w.routineId && !lastByRoutine.has(w.routineId)) lastByRoutine.set(w.routineId, w.startedAt);
  }

  const newRoutine = () => {
    const id = createRoutine("Nueva rutina");
    router.push({ pathname: "/routines/[id]", params: { id } });
  };

  return (
    <Screen title="Entrenar">
      {active ? (
        <ActiveWorkoutBanner />
      ) : (
        <Button label="Empezar entrenamiento libre" icon="play" size="lg" onPress={() => start()} />
      )}

      <Section
        title="Rutinas"
        action={<IconButton icon="plus" label="Nueva rutina" color={colors.accent} onPress={newRoutine} />}
      >
        {routines.length === 0 ? (
          <EmptyState
            title="Crea tu primera rutina"
            body="Organiza tus ejercicios por días con series, rangos de repeticiones, RIR y descansos. Al entrenar, la app te propondrá el peso de cada serie."
            action={<Button label="Crear rutina" icon="plus" onPress={newRoutine} />}
          />
        ) : (
          <Group>
            {routines.map((r, i) => {
              const last = lastByRoutine.get(r.id);
              const count = r.exercises.length;
              return (
                <View key={r.id}>
                  {i > 0 ? <Separator /> : null}
                  <Row
                    label={r.name}
                    detail={`${count === 1 ? "1 ejercicio" : `${count} ejercicios`}${last ? `, última vez el ${formatDate(last)}` : ""}`}
                    onPress={() => router.push({ pathname: "/routines/[id]", params: { id: r.id } })}
                    right={
                      <IconButton
                        icon="play"
                        label={`Empezar ${r.name}`}
                        color={colors.accent}
                        disabled={count === 0}
                        onPress={() => start(r)}
                      />
                    }
                  />
                </View>
              );
            })}
          </Group>
        )}
      </Section>

      {history.length > 0 ? (
        <Section
          title="Últimos entrenamientos"
          action={<Button label="Ver todo" variant="ghost" onPress={() => router.push("/history")} />}
        >
          <Group>
            {history.slice(0, 4).map((w, i) => (
              <View key={w.id}>
                {i > 0 ? <Separator /> : null}
                <Row
                  label={w.name}
                  detail={`${formatDate(w.startedAt)}, ${formatDuration(w.durationSec)}, ${formatVolume(workoutVolume(w))}`}
                  onPress={() => router.push({ pathname: "/history/[id]", params: { id: w.id } })}
                />
              </View>
            ))}
          </Group>
        </Section>
      ) : null}
    </Screen>
  );
}

