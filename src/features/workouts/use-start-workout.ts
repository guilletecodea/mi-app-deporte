import { useRouter } from "expo-router";
import { useCallback } from "react";

import type { Routine } from "@/features/routines/types";
import { confirmAction } from "@/lib/confirm";

import { useWorkoutsStore } from "./store";

/** Empieza una sesión (de rutina o libre). Si ya hay una en curso, ofrece continuarla. */
export function useStartWorkout() {
  const router = useRouter();
  return useCallback(
    async (routine?: Routine) => {
      const { active, startWorkout } = useWorkoutsStore.getState();
      if (active) {
        const go = await confirmAction(
          "Ya hay un entrenamiento en curso",
          `«${active.name}» sigue abierto. Termínalo o descártalo antes de empezar otro.`,
          "Ir al entrenamiento",
        );
        if (go) router.push("/workout");
        return;
      }
      startWorkout(routine);
      router.push("/workout");
    },
    [router],
  );
}
