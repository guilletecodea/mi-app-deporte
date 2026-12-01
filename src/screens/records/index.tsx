import { useRouter } from "expo-router";
import { useMemo } from "react";
import { View } from "react-native";

import { EmptyState } from "@/components/empty-state";
import { Group, Row, Section, Separator } from "@/components/group";
import { Screen } from "@/components/screen";
import { useExerciseLookup } from "@/features/exercises/store";
import { formatSet } from "@/features/workouts/hooks";
import { allTimeBests, exerciseSessions } from "@/features/workouts/stats";
import { useWorkoutsStore } from "@/features/workouts/store";
import type { PersonalRecord } from "@/features/workouts/types";
import { formatDate, formatKg, formatNumber } from "@/lib/format";

const KIND_LABELS: Record<PersonalRecord["kind"], string> = {
  peso: "peso máximo",
  "1rm": "1RM estimado",
  "volumen-serie": "mejor serie",
};

/** Récords personales: mejores marcas por ejercicio y últimos récords conseguidos. */
export function Records() {
  const router = useRouter();
  const history = useWorkoutsStore((s) => s.history);
  const lookup = useExerciseLookup();

  const bests = useMemo(() => {
    const ids = [...new Set(history.flatMap((w) => w.exercises.map((e) => e.exerciseId)))];
    return ids
      .map((id) => {
        const sessions = exerciseSessions(history, id);
        const b = allTimeBests(sessions);
        const bestSession = sessions.find((s) => s.bests.bestE1RM === b.bestE1RM);
        return { id, name: lookup(id).name, bests: b, date: bestSession?.date };
      })
      .filter((e) => e.bests.bestSet)
      .sort((a, b) => a.name.localeCompare(b.name, "es"));
  }, [history, lookup]);

  const recent = history.flatMap((w) => w.records.map((r) => ({ ...r, date: w.startedAt, workoutId: w.id }))).slice(0, 20);

  if (bests.length === 0) {
    return (
      <Screen>
        <EmptyState title="Aún no hay récords" body="Tus récords aparecen cuando superas tus mejores marcas de un ejercicio." />
      </Screen>
    );
  }

  return (
    <Screen>
      {recent.length > 0 ? (
        <Section title="Últimos récords">
          <Group>
            {recent.map((r, i) => (
              <View key={`${r.workoutId}-${r.exerciseId}-${r.kind}`}>
                {i > 0 ? <Separator /> : null}
                <Row
                  icon="trophy"
                  label={lookup(r.exerciseId).name}
                  detail={`${formatDate(r.date)}: ${KIND_LABELS[r.kind]} ${formatKg(Math.round(r.value * 10) / 10)}, con ${formatSet(r)}`}
                  onPress={() => router.push({ pathname: "/history/[id]", params: { id: r.workoutId } })}
                />
              </View>
            ))}
          </Group>
        </Section>
      ) : null}

      <Section title="Mejores marcas por ejercicio" footer="A la derecha, el 1RM estimado (fórmula de Epley).">
        <Group>
          {bests.map((e, i) => (
            <View key={e.id}>
              {i > 0 ? <Separator /> : null}
              <Row
                label={e.name}
                detail={`Máx. ${formatKg(e.bests.maxWeight)}, mejor serie ${e.bests.bestSet ? formatSet(e.bests.bestSet) : "–"}${e.date ? ` (${formatDate(e.date)})` : ""}`}
                value={formatNumber(Math.round(e.bests.bestE1RM))}
                onPress={() => router.push({ pathname: "/exercises/[id]", params: { id: e.id } })}
              />
            </View>
          ))}
        </Group>
      </Section>
    </Screen>
  );
}
