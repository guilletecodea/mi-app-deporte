import { CHECKIN_SCALES, NEGATIVE_SCALES, type DailyCheckin } from "./types";

/**
 * Valoración general del día (0–100) a partir de TU registro subjetivo: media de las escalas
 * (fatiga, agujetas y estrés invertidas). Es tu sensación, no una medición ni un diagnóstico.
 */
export function readiness(c: DailyCheckin | undefined): number | null {
  if (!c) return null;
  const values = CHECKIN_SCALES.map((k) => {
    const v = c[k];
    if (v == null) return null;
    return NEGATIVE_SCALES.includes(k) ? 6 - v : v;
  }).filter((v): v is number => v != null);
  if (values.length === 0) return null;
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  return Math.round(((avg - 1) / 4) * 100);
}

export function readinessLabel(score: number): string {
  if (score >= 75) return "Buena";
  if (score >= 50) return "Normal";
  if (score >= 30) return "Baja";
  return "Muy baja";
}
