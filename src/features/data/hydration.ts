import { useSyncExternalStore } from "react";

import { useBodyStore } from "@/features/body/store";
import { useCalendarStore } from "@/features/calendar/store";
import { useExercisesStore } from "@/features/exercises/store";
import { useNutritionStore } from "@/features/nutrition/store";
import { usePerformanceStore } from "@/features/performance/store";
import { useProgramsStore } from "@/features/programs/store";
import { useRecoveryStore } from "@/features/recovery/store";
import { useRoutinesStore } from "@/features/routines/store";
import { useSettingsStore } from "@/features/settings/store";
import { useWorkoutsStore } from "@/features/workouts/store";

/** Todos los stores guardados en el dispositivo. Añadir aquí cada store nuevo. */
export const PERSISTED_STORES = [
  useExercisesStore,
  useRoutinesStore,
  useWorkoutsStore,
  useBodyStore,
  useSettingsStore,
  usePerformanceStore,
  useProgramsStore,
  useNutritionStore,
  useCalendarStore,
  useRecoveryStore,
] as const;

function subscribe(onChange: () => void) {
  const unsubs = PERSISTED_STORES.map((store) => store.persist.onFinishHydration(onChange));
  return () => unsubs.forEach((u) => u());
}

const allHydrated = () => PERSISTED_STORES.every((store) => store.persist.hasHydrated());

/** true cuando todos los datos se han cargado desde el dispositivo. */
export function useDataHydrated(): boolean {
  return useSyncExternalStore(subscribe, allHydrated, () => false);
}
