import { useMemo } from "react";

import { allTimeBests, exerciseSessions } from "./stats";
import { useWorkoutsStore } from "./store";
import type { WorkoutSet } from "./types";

export function useExerciseSessions(exerciseId: string) {
  const history = useWorkoutsStore((s) => s.history);
  return useMemo(() => exerciseSessions(history, exerciseId), [history, exerciseId]);
}

export function useExerciseBests(exerciseId: string) {
  const sessions = useExerciseSessions(exerciseId);
  return useMemo(() => allTimeBests(sessions), [sessions]);
}

export function useWorkout(id: string) {
  return useWorkoutsStore((s) => s.history.find((w) => w.id === id));
}

/** "80 kg × 10" o "12 reps" si no hay peso. */
export function formatSet(set: Pick<WorkoutSet, "weight" | "reps">): string {
  const reps = set.reps ?? 0;
  if (!set.weight) return `${reps} reps`;
  return `${String(set.weight).replace(".", ",")} kg × ${reps}`;
}
