import { addDays, weekdayIndex } from "@/lib/dates";

import type { ScheduleDay } from "./types";

/** Próximo día de gimnasio a partir de hoy (incluido). */
export function nextGymDay(schedule: ScheduleDay[], from = Date.now()): { date: Date; day: ScheduleDay; offset: number } | null {
  for (let offset = 0; offset < 7; offset++) {
    const date = addDays(from, offset);
    const day = schedule[weekdayIndex(date)];
    if (day?.activity === "gimnasio") return { date, day, offset };
  }
  return null;
}
