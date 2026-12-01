import { create } from "zustand";
import { persist } from "zustand/middleware";

import { createId } from "@/lib/id";
import { persistStorage } from "@/lib/persist";
import { useSettingsStore } from "@/features/settings/store";

import type { Routine, RoutineExercise } from "./types";

type RoutinesState = {
  routines: Routine[];
  createRoutine: (name: string) => string;
  updateRoutine: (id: string, patch: Partial<Pick<Routine, "name" | "notes">>) => void;
  removeRoutine: (id: string) => void;
  duplicateRoutine: (id: string) => string | null;
  addExercise: (routineId: string, exerciseId: string) => void;
  replaceExercise: (routineId: string, itemId: string, exerciseId: string) => void;
  updateExercise: (routineId: string, itemId: string, patch: Partial<RoutineExercise>) => void;
  removeExercise: (routineId: string, itemId: string) => void;
  moveExercise: (routineId: string, itemId: string, direction: -1 | 1) => void;
  /** Une el ejercicio con el siguiente en una superserie (o lo separa). */
  toggleSupersetWithNext: (routineId: string, itemId: string) => void;
};

function touch(routine: Routine, exercises: RoutineExercise[]): Routine {
  return { ...routine, exercises, updatedAt: Date.now() };
}

export const useRoutinesStore = create<RoutinesState>()(
  persist(
    (set, get) => {
      const mapRoutine = (routineId: string, fn: (r: Routine) => Routine) =>
        set((s) => ({ routines: s.routines.map((r) => (r.id === routineId ? fn(r) : r)) }));

      return {
        routines: [],
        createRoutine: (name) => {
          const id = createId();
          const now = Date.now();
          set((s) => ({
            routines: [...s.routines, { id, name, notes: "", exercises: [], createdAt: now, updatedAt: now }],
          }));
          return id;
        },
        updateRoutine: (id, patch) => mapRoutine(id, (r) => ({ ...r, ...patch, updatedAt: Date.now() })),
        removeRoutine: (id) => set((s) => ({ routines: s.routines.filter((r) => r.id !== id) })),
        duplicateRoutine: (id) => {
          const original = get().routines.find((r) => r.id === id);
          if (!original) return null;
          const copyId = createId();
          const now = Date.now();
          const supersetMap = new Map<string, string>();
          const copy: Routine = {
            ...original,
            id: copyId,
            name: `${original.name} (copia)`,
            createdAt: now,
            updatedAt: now,
            exercises: original.exercises.map((e) => {
              let supersetId = e.supersetId;
              if (supersetId) {
                if (!supersetMap.has(supersetId)) supersetMap.set(supersetId, createId());
                supersetId = supersetMap.get(supersetId);
              }
              return { ...e, id: createId(), supersetId };
            }),
          };
          set((s) => ({ routines: [...s.routines, copy] }));
          return copyId;
        },
        addExercise: (routineId, exerciseId) => {
          const { preferences } = useSettingsStore.getState();
          const item: RoutineExercise = {
            id: createId(),
            exerciseId,
            sets: 3,
            repMin: preferences.defaultRepMin,
            repMax: preferences.defaultRepMax,
            restSec: preferences.defaultRestSec,
            notes: "",
          };
          mapRoutine(routineId, (r) => touch(r, [...r.exercises, item]));
        },
        replaceExercise: (routineId, itemId, exerciseId) =>
          mapRoutine(routineId, (r) =>
            touch(r, r.exercises.map((e) => (e.id === itemId ? { ...e, exerciseId } : e))),
          ),
        updateExercise: (routineId, itemId, patch) =>
          mapRoutine(routineId, (r) =>
            touch(r, r.exercises.map((e) => (e.id === itemId ? { ...e, ...patch } : e))),
          ),
        removeExercise: (routineId, itemId) =>
          mapRoutine(routineId, (r) => touch(r, r.exercises.filter((e) => e.id !== itemId))),
        moveExercise: (routineId, itemId, direction) =>
          mapRoutine(routineId, (r) => {
            const list = [...r.exercises];
            const index = list.findIndex((e) => e.id === itemId);
            const target = index + direction;
            if (index < 0 || target < 0 || target >= list.length) return r;
            [list[index], list[target]] = [list[target], list[index]];
            return touch(r, list);
          }),
        toggleSupersetWithNext: (routineId, itemId) =>
          mapRoutine(routineId, (r) => touch(r, toggleSuperset(r.exercises, itemId))),
      };
    },
    { name: "routines", version: 1, storage: persistStorage },
  ),
);

/**
 * Si el ejercicio y el siguiente ya están en la misma superserie, los separa.
 * Si no, une el siguiente a la superserie del actual (o crea una nueva).
 * Sirve tanto para rutinas como para la sesión en directo.
 */
export function toggleSuperset<T extends { id: string; supersetId?: string }>(items: T[], itemId: string): T[] {
  const index = items.findIndex((e) => e.id === itemId);
  const current = items[index];
  const next = items[index + 1];
  if (!current || !next) return items;

  if (current.supersetId && current.supersetId === next.supersetId) {
    // Separar: el siguiente y los posteriores del grupo pasan a un grupo nuevo (o a ninguno).
    const oldId = current.supersetId;
    const tail = items.slice(index + 1).filter((e) => e.supersetId === oldId);
    const newId = tail.length > 1 ? createId() : undefined;
    const headCount = items.slice(0, index + 1).filter((e) => e.supersetId === oldId).length;
    return items.map((e, i) => {
      if (e.supersetId !== oldId) return e;
      if (i <= index) return headCount > 1 ? e : { ...e, supersetId: undefined };
      return { ...e, supersetId: newId };
    });
  }

  const groupId = current.supersetId ?? createId();
  return items.map((e, i) =>
    i === index || i === index + 1 ? { ...e, supersetId: groupId } : e,
  );
}
