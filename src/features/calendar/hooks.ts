import { useMemo } from "react";

import { useSettingsStore } from "@/features/settings/store";
import { useWorkoutsStore } from "@/features/workouts/store";
import type { Workout } from "@/features/workouts/types";
import { toDayKey } from "@/lib/dates";

import { dayLoad } from "./load";
import { dayPlan, useCalendarStore } from "./store";
import type { PlanItem } from "./types";

export type CalendarDay = {
  day: string;
  items: PlanItem[];
  custom: boolean;
  workouts: Workout[];
  load: number;
  /** Algo hecho ese día (entrenamiento registrado o actividad marcada). */
  active: boolean;
};

/** Función que devuelve el día de calendario completo (plan + entrenamientos + carga). */
export function useCalendarDays(): (day: string) => CalendarDay {
  const days = useCalendarStore((s) => s.days);
  const schedule = useSettingsStore((s) => s.schedule);
  const history = useWorkoutsStore((s) => s.history);
  return useMemo(() => {
    const byDay = new Map<string, Workout[]>();
    for (const w of history) {
      const key = toDayKey(w.startedAt);
      byDay.set(key, [...(byDay.get(key) ?? []), w]);
    }
    return (day: string) => {
      const { items, custom } = dayPlan(days, schedule, day);
      const workouts = byDay.get(day) ?? [];
      return {
        day,
        items,
        custom,
        workouts,
        load: dayLoad(workouts, items),
        active: workouts.length > 0 || items.some((i) => i.done),
      };
    };
  }, [days, schedule, history]);
}
