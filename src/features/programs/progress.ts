import type { Workout } from "@/features/workouts/types";

import type { ActiveProgram, Program } from "./types";

/** Rutinas del programa ya hechas en una semana concreta. */
export function doneRoutineIds(history: Workout[], programId: string, week: number): Set<string> {
  return new Set(
    history
      .filter((w) => w.program?.id === programId && w.program.week === week && w.routineId)
      .map((w) => w.routineId as string),
  );
}

/** Siguiente rutina pendiente en la semana actual del programa activo. */
export function nextProgramRoutineId(program: Program, active: ActiveProgram, history: Workout[]): string | null {
  const done = doneRoutineIds(history, program.id, active.week);
  return program.routineIds.find((id) => !done.has(id)) ?? null;
}
