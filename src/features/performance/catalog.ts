import type { PerformanceTest } from "./types";

/** Pruebas de rendimiento base. Ids estables (el historial los referencia). */
export const TEST_CATALOG: PerformanceTest[] = [
  { id: "dominadas", name: "Dominadas máximas", unit: "reps", better: "higher", hint: "Agarre prono, sin balanceo, brazos estirados abajo." },
  { id: "flexiones", name: "Flexiones máximas", unit: "reps", better: "higher", hint: "Pecho casi al suelo, cuerpo recto." },
  { id: "fondos", name: "Fondos máximos", unit: "reps", better: "higher", hint: "En paralelas, hombros por debajo de los codos." },
  { id: "plancha", name: "Plancha", unit: "tiempo", better: "higher", hint: "Tiempo aguantando con el cuerpo recto." },
  { id: "salto-vertical", name: "Salto vertical", unit: "cm", better: "higher", hint: "Diferencia entre el alcance de pie y el del salto." },
  { id: "salto-horizontal", name: "Salto horizontal", unit: "cm", better: "higher", hint: "Desde parado, con los pies juntos." },
  { id: "sprint-30", name: "Sprint 30 m", unit: "segundos", better: "lower", hint: "Salida parada." },
  { id: "velocidad-max", name: "Velocidad máxima de carrera", unit: "kmh", better: "higher", hint: "La que marque tu reloj o la app de tu banda." },
  { id: "carrera-1k", name: "Carrera 1 km", unit: "tiempo", better: "lower" },
  { id: "carrera-5k", name: "Carrera 5 km", unit: "tiempo", better: "lower" },
  { id: "cooper", name: "Test de Cooper (12 min)", unit: "metros", better: "higher", hint: "Distancia recorrida en 12 minutos: resistencia cardiovascular." },
];
