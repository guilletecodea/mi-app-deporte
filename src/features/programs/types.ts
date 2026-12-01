export type DeloadSettings = {
  /** Fracción de series que se mantienen en descarga (0,6 = 60 %). */
  setsFactor: number;
  /** Fracción del peso propuesto en descarga (0,9 = 90 %). */
  weightFactor: number;
};

/**
 * Programa: las mismas rutinas cada semana durante `weeks` semanas.
 * Las semanas de `deloadWeeks` (empezando en 1) son de descarga.
 */
export type Program = {
  id: string;
  name: string;
  notes: string;
  routineIds: string[];
  weeks: number;
  deloadWeeks: number[];
  deload: DeloadSettings;
  createdAt: number;
};

export type ActiveProgram = {
  programId: string;
  /** Semana actual (empieza en 1). */
  week: number;
  startedAt: number;
};
