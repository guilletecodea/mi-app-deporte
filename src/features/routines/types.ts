export type RoutineExercise = {
  id: string;
  exerciseId: string;
  sets: number;
  repMin: number;
  repMax: number;
  /** Peso objetivo en kg (opcional; si no, se usa la progresión). */
  targetWeight?: number;
  rir?: number;
  rpe?: number;
  restSec: number;
  notes: string;
  /** Ejercicios con el mismo id de superserie se hacen seguidos. */
  supersetId?: string;
};

export type Routine = {
  id: string;
  name: string;
  notes: string;
  exercises: RoutineExercise[];
  createdAt: number;
  updatedAt: number;
};
