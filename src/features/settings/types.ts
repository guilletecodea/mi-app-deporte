export type DayActivity = "gimnasio" | "futbol" | "partido" | "descanso" | "suave" | "cardio";

export const DAY_ACTIVITY_LABELS: Record<DayActivity, string> = {
  gimnasio: "Gimnasio",
  futbol: "Fútbol",
  partido: "Partido",
  descanso: "Descanso",
  suave: "Actividad suave",
  cardio: "Cardio",
};

export type ScheduleDay = {
  activity: DayActivity;
  /** Rutina asignada si es día de gimnasio. */
  routineId?: string;
  note?: string;
};

export type Profile = {
  age?: number;
  heightCm?: number;
  goalWeightKg?: number;
};

export type Preferences = {
  defaultRestSec: number;
  /** Incremento de carga para la progresión doble (kg). */
  weightIncrementKg: number;
  defaultRepMin: number;
  defaultRepMax: number;
};
