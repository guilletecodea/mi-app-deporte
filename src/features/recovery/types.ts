/** Escalas subjetivas de 1 a 5. En fatiga, agujetas y estrés, 5 es «mucho» (peor). */
export const CHECKIN_SCALES = ["sleepQuality", "recovery", "energy", "fatigue", "soreness", "stress"] as const;
export type CheckinScale = (typeof CHECKIN_SCALES)[number];

export const CHECKIN_LABELS: Record<CheckinScale, string> = {
  sleepQuality: "Calidad del sueño",
  recovery: "Sensación de recuperación",
  energy: "Energía",
  fatigue: "Fatiga",
  soreness: "Agujetas",
  stress: "Estrés",
};

/** Escalas donde un valor alto es negativo (se invierten para la valoración general). */
export const NEGATIVE_SCALES: CheckinScale[] = ["fatigue", "soreness", "stress"];

export const SCALE_HINTS: Record<CheckinScale, [string, string]> = {
  sleepQuality: ["Muy mala", "Muy buena"],
  recovery: ["Nada recuperado", "Totalmente recuperado"],
  energy: ["Sin energía", "Mucha energía"],
  fatigue: ["Nada", "Mucha"],
  soreness: ["Ninguna", "Muchas"],
  stress: ["Nada", "Mucho"],
};

export type DailyCheckin = {
  id: string;
  day: string;
  sleepHours?: number;
  note?: string;
} & Partial<Record<CheckinScale, number>>;

/** Métricas objetivas de un día (de Apple Salud o a mano). Cualquiera puede faltar. */
export type HealthDay = {
  day: string;
  restingHr?: number;
  avgHr?: number;
  hrv?: number;
  steps?: number;
  activeKcal?: number;
  sleepMin?: number;
  sleepStages?: { deep?: number; core?: number; rem?: number; awake?: number };
  source: "apple-salud" | "manual";
};

export const HEALTH_LABELS = {
  restingHr: "FC en reposo",
  avgHr: "FC media",
  hrv: "HRV",
  steps: "Pasos",
  activeKcal: "Energía activa",
  sleepMin: "Sueño",
} as const;
