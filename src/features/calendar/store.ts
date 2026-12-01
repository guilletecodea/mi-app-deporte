import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { ScheduleDay } from "@/features/settings/types";
import { fromDayKey, weekdayIndex } from "@/lib/dates";
import { createId } from "@/lib/id";
import { persistStorage } from "@/lib/persist";

import type { DoneInfo, PlanItem } from "./types";

/**
 * Calendario: cada día usa la semana habitual (Ajustes) salvo que tenga cambios propios.
 * `days[día]` existe solo para los días cambiados y sustituye por completo a la plantilla.
 */
type CalendarState = {
  days: Record<string, PlanItem[]>;
  setDayItems: (day: string, items: PlanItem[]) => void;
  resetDay: (day: string) => void;
};

export const useCalendarStore = create<CalendarState>()(
  persist(
    (set) => ({
      days: {},
      setDayItems: (day, items) => set((s) => ({ days: { ...s.days, [day]: items } })),
      resetDay: (day) =>
        set((s) => {
          const days = { ...s.days };
          delete days[day];
          return { days };
        }),
    }),
    { name: "calendar", version: 1, storage: persistStorage },
  ),
);

/** Elementos de la plantilla semanal para un día. */
export function templateItems(schedule: ScheduleDay[], day: string): PlanItem[] {
  const t = schedule[weekdayIndex(fromDayKey(day))];
  if (!t) return [];
  return [{ id: `tpl-${day}`, kind: t.activity, routineId: t.routineId, note: t.note }];
}

/** Plan efectivo de un día: cambios propios o, si no hay, la semana habitual. */
export function dayPlan(days: Record<string, PlanItem[]>, schedule: ScheduleDay[], day: string): { items: PlanItem[]; custom: boolean } {
  const own = days[day];
  return own ? { items: own, custom: true } : { items: templateItems(schedule, day), custom: false };
}

/** Acciones que materializan el día (copian la plantilla) antes de cambiarlo. */
export function calendarActions(schedule: ScheduleDay[]) {
  const current = (day: string) => dayPlan(useCalendarStore.getState().days, schedule, day).items;
  const write = (day: string, items: PlanItem[]) => useCalendarStore.getState().setDayItems(day, items);
  return {
    add: (day: string, item: Omit<PlanItem, "id">) => {
      // Añadir algo a un día de descanso sustituye al descanso.
      const items = current(day).filter((i) => !(i.kind === "descanso" && item.kind !== "descanso"));
      write(day, [...items, { ...item, id: createId() }]);
    },
    update: (day: string, id: string, patch: Partial<PlanItem>) =>
      write(day, current(day).map((i) => (i.id === id ? { ...i, ...patch, id: i.id.startsWith("tpl-") ? createId() : i.id } : i))),
    remove: (day: string, id: string) => {
      const rest = current(day).filter((i) => i.id !== id);
      write(day, rest.length ? rest : [{ id: createId(), kind: "descanso" }]);
    },
    move: (fromDay: string, id: string, toDay: string) => {
      const item = current(fromDay).find((i) => i.id === id);
      if (!item || fromDay === toDay) return;
      const rest = current(fromDay).filter((i) => i.id !== id);
      write(fromDay, rest.length ? rest : [{ id: createId(), kind: "descanso", note: "Sesión movida" }]);
      const target = current(toDay).filter((i) => i.kind !== "descanso");
      write(toDay, [...target, { ...item, id: createId(), done: undefined }]);
    },
    markDone: (day: string, id: string, done: DoneInfo | undefined) =>
      write(day, current(day).map((i) => (i.id === id ? { ...i, id: i.id.startsWith("tpl-") ? createId() : i.id, done } : i))),
  };
}
