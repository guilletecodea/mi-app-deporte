import { create } from "zustand";
import { persist } from "zustand/middleware";

import { toggleSuperset } from "@/features/routines/store";
import type { Routine } from "@/features/routines/types";
import { useSettingsStore } from "@/features/settings/store";
import { createId } from "@/lib/id";
import { persistStorage } from "@/lib/persist";

import { detectRecords } from "./stats";
import type { ActiveWorkout, SetType, Workout, WorkoutExercise, WorkoutProgramRef, WorkoutSet } from "./types";

type SetPatch = Partial<Omit<WorkoutSet, "id">>;

export type StartOptions = {
  program?: WorkoutProgramRef;
  /** En descarga: fracciones de series y peso. */
  deload?: { setsFactor: number; weightFactor: number };
};

type WorkoutsState = {
  /** Historial, del más reciente al más antiguo. */
  history: Workout[];
  /** Sesión en curso. Se guarda en cada cambio: sobrevive a cierres de la app. */
  active: ActiveWorkout | null;

  startWorkout: (routine?: Routine, options?: StartOptions) => void;
  discardWorkout: () => void;
  /** Guarda la sesión en el historial y devuelve su id. */
  finishWorkout: () => string | null;
  renameWorkout: (name: string) => void;
  setWorkoutNotes: (notes: string) => void;
  pauseWorkout: () => void;
  resumeWorkout: () => void;

  addExercise: (exerciseId: string) => void;
  replaceExercise: (itemId: string, exerciseId: string) => void;
  removeExercise: (itemId: string) => void;
  moveExercise: (itemId: string, direction: -1 | 1) => void;
  toggleSupersetWithNext: (itemId: string) => void;
  setExerciseNotes: (itemId: string, notes: string) => void;

  addSet: (itemId: string, type?: SetType) => void;
  removeSet: (itemId: string, setId: string) => void;
  updateSet: (itemId: string, setId: string, patch: SetPatch) => void;
  /** Marca/desmarca la serie. Al marcar, rellena los huecos con `fill` y arranca el descanso. */
  toggleSetDone: (itemId: string, setId: string, fill?: { weight: number | null; reps: number | null }) => void;

  startRest: (seconds: number) => void;
  pauseRest: () => void;
  resumeRest: () => void;
  adjustRest: (deltaSec: number) => void;
  skipRest: () => void;

  updateWorkout: (id: string, patch: Partial<Pick<Workout, "effort" | "notes" | "name">>) => void;
  deleteWorkout: (id: string) => void;
  importHistory: (workouts: Workout[]) => void;
};

function newSet(type: SetType = "efectiva", from?: WorkoutSet): WorkoutSet {
  return {
    id: createId(),
    type,
    weight: null,
    reps: null,
    rir: null,
    rpe: null,
    done: false,
    ...(from?.side ? { side: from.side } : {}),
  };
}

function exerciseFromRoutine(
  item: Routine["exercises"][number],
  deload?: StartOptions["deload"],
): WorkoutExercise {
  const sets = deload ? Math.max(1, Math.round(item.sets * deload.setsFactor)) : item.sets;
  return {
    id: createId(),
    exerciseId: item.exerciseId,
    supersetId: item.supersetId,
    notes: "",
    target: {
      sets,
      repMin: item.repMin,
      repMax: item.repMax,
      weight: item.targetWeight,
      rir: item.rir,
      rpe: item.rpe,
      restSec: item.restSec,
      notes: item.notes,
      ...(deload ? { deloadWeightFactor: deload.weightFactor } : {}),
    },
    sets: Array.from({ length: Math.max(1, sets) }, () => newSet()),
  };
}

/** Segundos activos de la sesión (sin pausas). */
export function activeElapsedSec(active: ActiveWorkout, now: number): number {
  const pausedNow = active.pausedAt ? now - active.pausedAt : 0;
  return Math.max(0, (now - active.startedAt - active.pausedTotalMs - pausedNow) / 1000);
}

/** Segundos de descanso que quedan (negativo si ya terminó). */
export function restRemainingSec(active: ActiveWorkout, now: number): number | null {
  const rest = active.rest;
  if (!rest) return null;
  if (rest.pausedRemaining != null) return rest.pausedRemaining;
  if (rest.endsAt == null) return null;
  return (rest.endsAt - now) / 1000;
}

export const useWorkoutsStore = create<WorkoutsState>()(
  persist(
    (set, get) => {
      const mutateActive = (fn: (a: ActiveWorkout) => ActiveWorkout) =>
        set((s) => (s.active ? { active: fn(s.active) } : s));

      const mutateExercises = (fn: (list: WorkoutExercise[]) => WorkoutExercise[]) =>
        mutateActive((a) => ({ ...a, exercises: fn(a.exercises) }));

      const mutateExercise = (itemId: string, fn: (e: WorkoutExercise) => WorkoutExercise) =>
        mutateExercises((list) => list.map((e) => (e.id === itemId ? fn(e) : e)));

      return {
        history: [],
        active: null,

        startWorkout: (routine, options) => {
          if (get().active) return;
          const baseName = routine?.name ?? "Entrenamiento libre";
          set({
            active: {
              id: createId(),
              routineId: routine?.id,
              ...(options?.program ? { program: options.program } : {}),
              name: options?.program?.deload ? `${baseName} (descarga)` : baseName,
              startedAt: Date.now(),
              notes: "",
              exercises: routine ? routine.exercises.map((e) => exerciseFromRoutine(e, options?.deload)) : [],
              pausedAt: null,
              pausedTotalMs: 0,
              rest: null,
            },
          });
        },

        discardWorkout: () => set({ active: null }),

        finishWorkout: () => {
          const { active, history } = get();
          if (!active) return null;
          const now = Date.now();
          const exercises = active.exercises
            .map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) }))
            .filter((e) => e.sets.length > 0);
          const durationSec = Math.round(activeElapsedSec(active, now));
          const workout: Workout = {
            id: active.id,
            routineId: active.routineId,
            ...(active.program ? { program: active.program } : {}),
            name: active.name,
            startedAt: active.startedAt,
            endedAt: now,
            durationSec,
            exercises,
            notes: active.notes,
            records: detectRecords({ exercises }, history),
          };
          set({ history: [workout, ...history], active: null });
          return workout.id;
        },

        renameWorkout: (name) => mutateActive((a) => ({ ...a, name })),
        setWorkoutNotes: (notes) => mutateActive((a) => ({ ...a, notes })),

        pauseWorkout: () =>
          mutateActive((a) => {
            if (a.pausedAt) return a;
            const now = Date.now();
            const rest =
              a.rest && a.rest.endsAt != null
                ? { ...a.rest, endsAt: null, pausedRemaining: Math.max(0, (a.rest.endsAt - now) / 1000) }
                : a.rest;
            return { ...a, pausedAt: now, rest };
          }),
        resumeWorkout: () =>
          mutateActive((a) => {
            if (!a.pausedAt) return a;
            const now = Date.now();
            const rest =
              a.rest && a.rest.pausedRemaining != null
                ? { ...a.rest, endsAt: now + a.rest.pausedRemaining * 1000, pausedRemaining: null }
                : a.rest;
            return { ...a, pausedAt: null, pausedTotalMs: a.pausedTotalMs + (now - a.pausedAt), rest };
          }),

        addExercise: (exerciseId) => {
          const { preferences } = useSettingsStore.getState();
          mutateExercises((list) => [
            ...list,
            {
              id: createId(),
              exerciseId,
              notes: "",
              target: {
                sets: 3,
                repMin: preferences.defaultRepMin,
                repMax: preferences.defaultRepMax,
                restSec: preferences.defaultRestSec,
                notes: "",
              },
              sets: [newSet(), newSet(), newSet()],
            },
          ]);
        },
        replaceExercise: (itemId, exerciseId) =>
          mutateExercise(itemId, (e) => ({
            ...e,
            exerciseId,
            sets: e.sets.map((s) => (s.done ? s : { ...s, weight: null, reps: null })),
          })),
        removeExercise: (itemId) => mutateExercises((list) => list.filter((e) => e.id !== itemId)),
        moveExercise: (itemId, direction) =>
          mutateExercises((list) => {
            const next = [...list];
            const index = next.findIndex((e) => e.id === itemId);
            const target = index + direction;
            if (index < 0 || target < 0 || target >= next.length) return list;
            [next[index], next[target]] = [next[target], next[index]];
            return next;
          }),
        toggleSupersetWithNext: (itemId) => mutateExercises((list) => toggleSuperset(list, itemId)),
        setExerciseNotes: (itemId, notes) => mutateExercise(itemId, (e) => ({ ...e, notes })),

        addSet: (itemId, type) =>
          mutateExercise(itemId, (e) => ({
            ...e,
            sets: [...e.sets, newSet(type ?? "efectiva", e.sets[e.sets.length - 1])],
          })),
        removeSet: (itemId, setId) =>
          mutateExercise(itemId, (e) => ({ ...e, sets: e.sets.filter((s) => s.id !== setId) })),
        updateSet: (itemId, setId, patch) =>
          mutateExercise(itemId, (e) => ({
            ...e,
            sets: e.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)),
          })),
        toggleSetDone: (itemId, setId, fill) => {
          const active = get().active;
          if (!active) return;
          const exercise = active.exercises.find((e) => e.id === itemId);
          const current = exercise?.sets.find((s) => s.id === setId);
          if (!exercise || !current) return;

          const done = !current.done;
          get().updateSet(itemId, setId, {
            done,
            ...(done && fill
              ? { weight: current.weight ?? fill.weight, reps: current.reps ?? fill.reps }
              : {}),
          });

          if (!done) return;
          // En una superserie, el descanso empieza tras el último ejercicio del grupo.
          const group = exercise.supersetId
            ? active.exercises.filter((e) => e.supersetId === exercise.supersetId)
            : [exercise];
          const isLastOfGroup = group[group.length - 1].id === exercise.id;
          if (!isLastOfGroup) return;
          const restSec =
            exercise.target?.restSec ?? useSettingsStore.getState().preferences.defaultRestSec;
          if (restSec > 0) get().startRest(restSec);
        },

        startRest: (seconds) =>
          mutateActive((a) => ({
            ...a,
            rest: { endsAt: Date.now() + seconds * 1000, pausedRemaining: null, totalSec: seconds },
          })),
        pauseRest: () =>
          mutateActive((a) => {
            if (!a.rest || a.rest.endsAt == null) return a;
            return {
              ...a,
              rest: { ...a.rest, endsAt: null, pausedRemaining: Math.max(0, (a.rest.endsAt - Date.now()) / 1000) },
            };
          }),
        resumeRest: () =>
          mutateActive((a) => {
            if (!a.rest || a.rest.pausedRemaining == null) return a;
            return {
              ...a,
              rest: { ...a.rest, endsAt: Date.now() + a.rest.pausedRemaining * 1000, pausedRemaining: null },
            };
          }),
        adjustRest: (delta) =>
          mutateActive((a) => {
            if (!a.rest) return a;
            const totalSec = Math.max(0, a.rest.totalSec + delta);
            if (a.rest.pausedRemaining != null) {
              return { ...a, rest: { ...a.rest, totalSec, pausedRemaining: Math.max(0, a.rest.pausedRemaining + delta) } };
            }
            if (a.rest.endsAt == null) return a;
            return { ...a, rest: { ...a.rest, totalSec, endsAt: Math.max(Date.now(), a.rest.endsAt + delta * 1000) } };
          }),
        skipRest: () => mutateActive((a) => ({ ...a, rest: null })),

        updateWorkout: (id, patch) =>
          set((s) => ({ history: s.history.map((w) => (w.id === id ? { ...w, ...patch } : w)) })),
        deleteWorkout: (id) => set((s) => ({ history: s.history.filter((w) => w.id !== id) })),
        importHistory: (workouts) =>
          set((s) => {
            const known = new Set(s.history.map((w) => w.id));
            const merged = [...s.history, ...workouts.filter((w) => !known.has(w.id))];
            return { history: merged.sort((a, b) => b.startedAt - a.startedAt) };
          }),
      };
    },
    { name: "workouts", version: 1, storage: persistStorage },
  ),
);
