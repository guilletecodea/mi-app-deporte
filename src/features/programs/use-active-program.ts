import { useRoutinesStore } from "@/features/routines/store";
import type { Routine } from "@/features/routines/types";
import type { StartOptions } from "@/features/workouts/store";
import { useWorkoutsStore } from "@/features/workouts/store";

import { doneRoutineIds } from "./progress";
import { isDeloadWeek, useProgramsStore } from "./store";
import type { Program } from "./types";

export type ActiveProgramInfo = {
  program: Program;
  week: number;
  deload: boolean;
  done: Set<string>;
  /** Siguiente rutina pendiente de esta semana (null si la semana está completa). */
  next: Routine | null;
  /** Opciones para empezar una rutina de este programa en la semana actual. */
  options: StartOptions;
  weekComplete: boolean;
};

/** Programa activo con su semana, si es de descarga y qué rutina toca. */
export function useActiveProgram(): ActiveProgramInfo | null {
  const active = useProgramsStore((s) => s.active);
  const programs = useProgramsStore((s) => s.programs);
  const routines = useRoutinesStore((s) => s.routines);
  const history = useWorkoutsStore((s) => s.history);

  const program = active ? programs.find((p) => p.id === active.programId) : undefined;
  if (!active || !program) return null;

  const deload = isDeloadWeek(program, active.week);
  const done = doneRoutineIds(history, program.id, active.week);
  const nextId = program.routineIds.find((id) => !done.has(id) && routines.some((r) => r.id === id));
  return {
    program,
    week: active.week,
    deload,
    done,
    next: nextId ? (routines.find((r) => r.id === nextId) ?? null) : null,
    options: {
      program: { id: program.id, week: active.week, deload },
      ...(deload ? { deload: program.deload } : {}),
    },
    weekComplete: program.routineIds.length > 0 && program.routineIds.every((id) => done.has(id)),
  };
}

/** Tras guardar un entrenamiento de programa: si la semana está completa, pasa a la siguiente. */
export function advanceProgramIfWeekComplete(): void {
  const { active, programs, setWeek } = useProgramsStore.getState();
  if (!active) return;
  const program = programs.find((p) => p.id === active.programId);
  if (!program || program.routineIds.length === 0) return;
  const done = doneRoutineIds(useWorkoutsStore.getState().history, program.id, active.week);
  if (program.routineIds.every((id) => done.has(id)) && active.week < program.weeks) setWeek(active.week + 1);
}
