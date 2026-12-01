import type { DayActivity } from "@/features/settings/types";

/** Actividad hecha: duración y esfuerzo percibido (para calcular la carga). */
export type DoneInfo = { durationMin: number; rpe: number };

/** Elemento planificado de un día (gimnasio, fútbol, partido, cardio, descanso…). */
export type PlanItem = {
  id: string;
  kind: DayActivity;
  routineId?: string;
  note?: string;
  /** Marcado como hecho (para gimnasio también cuenta un entrenamiento registrado ese día). */
  done?: DoneInfo;
};
