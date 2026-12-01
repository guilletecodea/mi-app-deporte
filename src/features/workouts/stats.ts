import type { Exercise, Muscle } from "@/features/exercises/types";

import type { PersonalRecord, Workout, WorkoutExercise, WorkoutSet } from "./types";

/** Series que cuentan para estadísticas: completadas y que no son de calentamiento. */
export function isWorkingSet(set: WorkoutSet): boolean {
  return set.done && set.type !== "calentamiento" && set.reps != null && set.reps > 0;
}

export function workingSets(exercise: WorkoutExercise): WorkoutSet[] {
  return exercise.sets.filter(isWorkingSet);
}

/**
 * 1RM estimado (fórmula de Epley). Es una estimación, no una medición.
 * Con más de 12 repeticiones la estimación pierde fiabilidad.
 */
export function estimate1RM(weight: number, reps: number): number {
  if (weight <= 0 || reps <= 0) return 0;
  if (reps === 1) return weight;
  return weight * (1 + reps / 30);
}

export function setVolume(set: WorkoutSet): number {
  return (set.weight ?? 0) * (set.reps ?? 0);
}

export function exerciseVolume(exercise: WorkoutExercise): number {
  return workingSets(exercise).reduce((sum, s) => sum + setVolume(s), 0);
}

export function workoutVolume(workout: Pick<Workout, "exercises">): number {
  return workout.exercises.reduce((sum, e) => sum + exerciseVolume(e), 0);
}

export function workoutSetCount(workout: Pick<Workout, "exercises">): number {
  return workout.exercises.reduce((sum, e) => sum + workingSets(e).length, 0);
}

export function workoutRepCount(workout: Pick<Workout, "exercises">): number {
  return workout.exercises.reduce(
    (sum, e) => sum + workingSets(e).reduce((r, s) => r + (s.reps ?? 0), 0),
    0,
  );
}

export type BestSet = { weight: number; reps: number; e1rm: number };

export type ExerciseBests = {
  maxWeight: number;
  bestE1RM: number;
  bestSetVolume: number;
  bestSet: BestSet | null;
};

export function bestsFromSets(sets: WorkoutSet[]): ExerciseBests {
  let maxWeight = 0;
  let bestE1RM = 0;
  let bestSetVolume = 0;
  let bestSet: BestSet | null = null;
  for (const s of sets) {
    if (!isWorkingSet(s)) continue;
    const weight = s.weight ?? 0;
    const reps = s.reps ?? 0;
    const e1rm = estimate1RM(weight, reps);
    maxWeight = Math.max(maxWeight, weight);
    bestSetVolume = Math.max(bestSetVolume, weight * reps);
    if (e1rm > bestE1RM) {
      bestE1RM = e1rm;
      bestSet = { weight, reps, e1rm };
    }
  }
  return { maxWeight, bestE1RM, bestSetVolume, bestSet };
}

export type ExerciseSession = {
  workoutId: string;
  date: number;
  sets: WorkoutSet[];
  bests: ExerciseBests;
  volume: number;
  target?: WorkoutExercise["target"];
  /** Sesión de una semana de descarga. */
  deload: boolean;
};

/** Sesiones de un ejercicio, de la más reciente a la más antigua. */
export function exerciseSessions(history: Workout[], exerciseId: string): ExerciseSession[] {
  const sessions: ExerciseSession[] = [];
  for (const w of history) {
    const entries = w.exercises.filter((e) => e.exerciseId === exerciseId);
    if (entries.length === 0) continue;
    const sets = entries.flatMap((e) => e.sets.filter((s) => s.done));
    if (sets.length === 0) continue;
    sessions.push({
      workoutId: w.id,
      date: w.startedAt,
      sets,
      bests: bestsFromSets(sets),
      volume: entries.reduce((sum, e) => sum + exerciseVolume(e), 0),
      target: entries[0].target,
      deload: w.program?.deload === true,
    });
  }
  return sessions.sort((a, b) => b.date - a.date);
}

export function allTimeBests(sessions: ExerciseSession[]): ExerciseBests {
  return bestsFromSets(sessions.flatMap((s) => s.sets));
}

/**
 * Récords conseguidos en `workout` comparando con el historial anterior.
 * La primera vez que se hace un ejercicio no cuenta como récord.
 */
export function detectRecords(workout: Pick<Workout, "exercises">, previous: Workout[]): PersonalRecord[] {
  const records: PersonalRecord[] = [];
  const ids = [...new Set(workout.exercises.map((e) => e.exerciseId))];

  for (const exerciseId of ids) {
    const before = exerciseSessions(previous, exerciseId);
    if (before.length === 0) continue;
    const old = allTimeBests(before);
    const now = bestsFromSets(
      workout.exercises.filter((e) => e.exerciseId === exerciseId).flatMap((e) => e.sets),
    );
    if (!now.bestSet) continue;

    const heaviest = workout.exercises
      .filter((e) => e.exerciseId === exerciseId)
      .flatMap(workingSets)
      .reduce<WorkoutSet | null>((best, s) => ((s.weight ?? 0) > (best?.weight ?? -1) ? s : best), null);

    if (now.maxWeight > old.maxWeight && old.maxWeight > 0 && heaviest) {
      records.push({
        exerciseId,
        kind: "peso",
        value: now.maxWeight,
        previous: old.maxWeight,
        weight: heaviest.weight ?? 0,
        reps: heaviest.reps ?? 0,
      });
    }
    if (now.bestE1RM > old.bestE1RM + 0.01 && old.bestE1RM > 0) {
      records.push({
        exerciseId,
        kind: "1rm",
        value: now.bestE1RM,
        previous: old.bestE1RM,
        weight: now.bestSet.weight,
        reps: now.bestSet.reps,
      });
    }
    if (now.bestSetVolume > old.bestSetVolume && old.bestSetVolume > 0 && now.bestE1RM <= old.bestE1RM + 0.01) {
      records.push({
        exerciseId,
        kind: "volumen-serie",
        value: now.bestSetVolume,
        previous: old.bestSetVolume,
        weight: now.bestSet.weight,
        reps: now.bestSet.reps,
      });
    }
  }
  return records;
}

/**
 * Series por músculo: 1 para el músculo principal y 0,5 para cada secundario
 * (criterio habitual para contar volumen indirecto).
 */
export function setsByMuscle(
  workouts: Pick<Workout, "exercises">[],
  lookup: (id: string) => Exercise,
): Partial<Record<Muscle, number>> {
  const result: Partial<Record<Muscle, number>> = {};
  for (const w of workouts) {
    for (const e of w.exercises) {
      const count = workingSets(e).length;
      if (count === 0) continue;
      const exercise = lookup(e.exerciseId);
      result[exercise.primary] = (result[exercise.primary] ?? 0) + count;
      for (const m of exercise.secondary) result[m] = (result[m] ?? 0) + count * 0.5;
    }
  }
  return result;
}

export function workoutsBetween(history: Workout[], from: number, to: number): Workout[] {
  return history.filter((w) => w.startedAt >= from && w.startedAt < to);
}
