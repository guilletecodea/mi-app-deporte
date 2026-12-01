export const SET_TYPES = ["calentamiento", "efectiva", "fallo", "dropset", "adicional"] as const;
export type SetType = (typeof SET_TYPES)[number];

export const SET_TYPE_LABELS: Record<SetType, string> = {
  calentamiento: "Calentamiento",
  efectiva: "Efectiva",
  fallo: "Al fallo",
  dropset: "Drop set",
  adicional: "Adicional",
};

/** Letra corta que aparece en la columna de la serie. */
export const SET_TYPE_SHORT: Record<SetType, string> = {
  calentamiento: "C",
  efectiva: "",
  fallo: "F",
  dropset: "D",
  adicional: "A",
};

export type Side = "izq" | "der";

export type WorkoutSet = {
  id: string;
  type: SetType;
  weight: number | null;
  reps: number | null;
  rir: number | null;
  rpe: number | null;
  side?: Side;
  done: boolean;
  notes?: string;
};

/** Objetivo copiado de la rutina al empezar (para que el historial no cambie si se edita la rutina). */
export type ExerciseTarget = {
  sets: number;
  repMin: number;
  repMax: number;
  weight?: number;
  rir?: number;
  rpe?: number;
  restSec: number;
  notes: string;
  /** En semana de descarga: fracción del peso propuesto (p. ej. 0,9). */
  deloadWeightFactor?: number;
};

/** Entrenamiento hecho dentro de un programa. */
export type WorkoutProgramRef = {
  id: string;
  week: number;
  deload: boolean;
};

export type WorkoutExercise = {
  id: string;
  exerciseId: string;
  supersetId?: string;
  notes: string;
  target?: ExerciseTarget;
  sets: WorkoutSet[];
};

export type RecordKind = "peso" | "1rm" | "volumen-serie";

export type PersonalRecord = {
  exerciseId: string;
  kind: RecordKind;
  value: number;
  previous: number | null;
  weight: number;
  reps: number;
};

export type Workout = {
  id: string;
  routineId?: string;
  program?: WorkoutProgramRef;
  name: string;
  startedAt: number;
  endedAt: number;
  /** Segundos activos (sin pausas). */
  durationSec: number;
  exercises: WorkoutExercise[];
  /** Esfuerzo percibido de la sesión, 1–10. */
  effort?: number;
  notes: string;
  records: PersonalRecord[];
};

export type RestTimer = {
  /** Fin del descanso (ms). null si está en pausa o no hay descanso. */
  endsAt: number | null;
  /** Segundos restantes guardados al pausar. */
  pausedRemaining: number | null;
  totalSec: number;
};

export type ActiveWorkout = Omit<Workout, "endedAt" | "durationSec" | "records" | "effort"> & {
  pausedAt: number | null;
  pausedTotalMs: number;
  rest: RestTimer | null;
};
