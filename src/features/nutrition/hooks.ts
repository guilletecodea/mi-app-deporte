import { useMemo } from "react";

import { useBodyStore } from "@/features/body/store";
import { addDays, toDayKey } from "@/lib/dates";

import { proteinTarget, sumEntries } from "./calc";
import { useNutritionStore } from "./store";
import type { FoodEntry, Macros } from "./types";

export type DaySummary = { day: string; totals: Macros; entries: FoodEntry[]; approximate: boolean };

/** Último peso registrado (para el objetivo de proteína por kg). */
export function useLatestWeightKg(): number | undefined {
  const weights = useBodyStore((s) => s.weights);
  return weights[weights.length - 1]?.kg;
}

/** Objetivo de proteína en gramos, o null si falta el peso. */
export function useProteinTarget(): number | null {
  const goals = useNutritionStore((s) => s.goals);
  const weight = useLatestWeightKg();
  return proteinTarget(goals, weight);
}

export function useDaySummary(day: string): DaySummary {
  const all = useNutritionStore((s) => s.entries);
  return useMemo(() => {
    const entries = all.filter((e) => e.day === day).sort((a, b) => a.createdAt - b.createdAt);
    return { day, totals: sumEntries(entries), entries, approximate: entries.some((e) => e.approximate) };
  }, [all, day]);
}

/** Resumen de los últimos `days` días hasta `endDay` incluido (de más antiguo a más reciente). */
export function useRangeSummary(endDay: Date | number, days: number): DaySummary[] {
  const all = useNutritionStore((s) => s.entries);
  const endKey = toDayKey(endDay);
  return useMemo(() => {
    const end = new Date(endKey + "T00:00:00");
    return Array.from({ length: days }, (_, i) => {
      const day = toDayKey(addDays(end, i - days + 1));
      const entries = all.filter((e) => e.day === day);
      return { day, totals: sumEntries(entries), entries, approximate: entries.some((e) => e.approximate) };
    });
  }, [all, endKey, days]);
}

/** Medias de los días con algún registro (no se cuentan los días sin apuntar). */
export function averageOfLogged(summaries: DaySummary[]): { avg: Macros; loggedDays: number } {
  const logged = summaries.filter((s) => s.entries.length > 0);
  const total = sumEntries(logged.map((s) => s.totals));
  const n = Math.max(1, logged.length);
  return {
    avg: { kcal: total.kcal / n, p: total.p / n, c: total.c / n, f: total.f / n },
    loggedDays: logged.length,
  };
}
