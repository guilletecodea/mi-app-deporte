import type { ExerciseSession } from "@/features/workouts/stats";

export type ProgressionInput = {
  repMin: number;
  repMax: number;
  /** Peso fijado en la rutina (tiene prioridad si no hay historial). */
  targetWeight?: number;
  incrementKg: number;
  /** Sesiones previas del ejercicio, la más reciente primero. */
  sessions: ExerciseSession[];
};

export type ProgressionAdvice = {
  kind: "primera-vez" | "subir-peso" | "subir-reps" | "mantener" | "estancado";
  weight: number | null;
  reps: number;
  /** Explicación de la regla aplicada, en lenguaje claro. */
  reason: string;
};

/** Cuántas sesiones sin mejorar el 1RM estimado se consideran estancamiento. */
export const STALL_SESSIONS = 3;

const round = (kg: number) => Math.round(kg * 4) / 4;

/**
 * Progresión doble con reglas fijas y transparentes (sin IA):
 * 1. Mientras no completes el máximo del rango en todas las series efectivas, mantén el peso y suma repeticiones.
 * 2. Cuando todas las series efectivas lleguen al máximo del rango, sube el peso y vuelve al mínimo.
 * 3. Si alguna serie queda por debajo del mínimo, mantén el peso.
 * 4. Si el 1RM estimado no mejora en 3 sesiones seguidas, se marca como estancado.
 */
export function adviseProgression(input: ProgressionInput): ProgressionAdvice {
  const { repMin, repMax, targetWeight, incrementKg, sessions } = input;
  const last = sessions[0];
  const lastWorking = last?.sets.filter((s) => s.type !== "calentamiento" && (s.reps ?? 0) > 0) ?? [];

  if (!last || lastWorking.length === 0) {
    return {
      kind: "primera-vez",
      weight: targetWeight ?? null,
      reps: repMin,
      reason: targetWeight
        ? `Primera sesión: empieza con ${targetWeight} kg y busca ${repMin}–${repMax} repeticiones.`
        : `Primera sesión: elige un peso con el que hagas ${repMin}–${repMax} repeticiones con buena técnica.`,
    };
  }

  const topWeight = Math.max(...lastWorking.map((s) => s.weight ?? 0));
  const topSets = lastWorking.filter((s) => (s.weight ?? 0) === topWeight);
  const minReps = Math.min(...topSets.map((s) => s.reps ?? 0));

  if (isStalled(sessions)) {
    return {
      kind: "estancado",
      weight: topWeight || null,
      reps: Math.min(repMax, minReps + 1),
      reason: `Estancado: ${STALL_SESSIONS} sesiones sin mejorar tu 1RM estimado. Prueba a bajar un 10 % y volver a subir, o cambia a una variante.`,
    };
  }

  if (minReps >= repMax) {
    const next = topWeight > 0 ? round(topWeight + incrementKg) : null;
    return {
      kind: "subir-peso",
      weight: next,
      reps: repMin,
      reason: `Completaste el rango (${repMax} reps en todas las series): sube a ${next ?? "más"} kg y vuelve a ${repMin} reps.`,
    };
  }

  if (minReps >= repMin) {
    const reps = Math.min(repMax, minReps + 1);
    return {
      kind: "subir-reps",
      weight: topWeight || null,
      reps,
      reason: `Dentro del rango: mantén ${topWeight} kg e intenta llegar a ${reps} reps en cada serie.`,
    };
  }

  return {
    kind: "mantener",
    weight: topWeight || null,
    reps: repMin,
    reason: `No llegaste a ${repMin} reps en alguna serie: mantén ${topWeight} kg hasta conseguirlo.`,
  };
}

function isStalled(sessions: ExerciseSession[]): boolean {
  if (sessions.length < STALL_SESSIONS + 1) return false;
  const recent = sessions.slice(0, STALL_SESSIONS).map((s) => s.bests.bestE1RM);
  const reference = sessions[STALL_SESSIONS].bests.bestE1RM;
  return reference > 0 && recent.every((v) => v <= reference + 0.01);
}
