import type { Workout } from "@/features/workouts/types";

import type { PlanItem } from "./types";

/** Esfuerzo por defecto de una sesión de gimnasio sin valorar (escala 1–10). */
export const DEFAULT_GYM_RPE = 6;

/**
 * Carga de entrenamiento de un día (método sRPE de Foster): minutos × esfuerzo percibido (1–10).
 * Suma gimnasio (entrenamientos registrados) y actividades marcadas como hechas (fútbol, cardio…).
 * Es una estimación para comparar días y semanas, no una medida fisiológica.
 */
export function dayLoad(dayWorkouts: Workout[], items: PlanItem[]): number {
  const gym = dayWorkouts.reduce((s, w) => s + (w.durationSec / 60) * (w.effort ?? DEFAULT_GYM_RPE), 0);
  const other = items
    .filter((i) => i.done && i.kind !== "gimnasio")
    .reduce((s, i) => s + (i.done ? i.done.durationMin * i.done.rpe : 0), 0);
  // Un gimnasio marcado a mano sin entrenamiento registrado también suma.
  const manualGym =
    dayWorkouts.length === 0
      ? items.filter((i) => i.done && i.kind === "gimnasio").reduce((s, i) => s + (i.done ? i.done.durationMin * i.done.rpe : 0), 0)
      : 0;
  return Math.round(gym + other + manualGym);
}
