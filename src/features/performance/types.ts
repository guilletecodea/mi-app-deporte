/** Cómo se introduce y muestra el resultado de una prueba. */
export type TestUnit = "reps" | "tiempo" | "segundos" | "cm" | "metros" | "kmh" | "kg";

export const TEST_UNIT_LABELS: Record<TestUnit, string> = {
  reps: "Repeticiones",
  tiempo: "Tiempo (min:seg)",
  segundos: "Segundos (con decimales)",
  cm: "Centímetros",
  metros: "Metros",
  kmh: "km/h",
  kg: "Kilos",
};

export type PerformanceTest = {
  id: string;
  name: string;
  unit: TestUnit;
  /** Si es mejor un valor más alto (reps, salto) o más bajo (tiempo de carrera). */
  better: "higher" | "lower";
  hint?: string;
  custom?: boolean;
};

export type TestEntry = {
  id: string;
  testId: string;
  day: string;
  /** Valor en la unidad base: reps, segundos, cm, metros, km/h o kg. */
  value: number;
  note?: string;
};
