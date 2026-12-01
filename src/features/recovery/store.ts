import { create } from "zustand";
import { persist } from "zustand/middleware";

import { createId } from "@/lib/id";
import { persistStorage } from "@/lib/persist";

import type { DailyCheckin, HealthDay } from "./types";

type RecoveryState = {
  /** Uno por día, ordenados por fecha. */
  checkins: DailyCheckin[];
  /** Uno por día, ordenados por fecha. */
  health: HealthDay[];
  lastImportAt?: number;
  saveCheckin: (day: string, data: Omit<DailyCheckin, "id" | "day">) => void;
  removeCheckin: (day: string) => void;
  saveHealthDay: (entry: HealthDay) => void;
  /** Fusiona días importados: los valores importados sustituyen a los anteriores de ese día. */
  mergeImported: (days: HealthDay[]) => void;
  removeHealthDay: (day: string) => void;
};

const byDay = <T extends { day: string }>(list: T[]) => [...list].sort((a, b) => a.day.localeCompare(b.day));

export const useRecoveryStore = create<RecoveryState>()(
  persist(
    (set) => ({
      checkins: [],
      health: [],
      lastImportAt: undefined,
      saveCheckin: (day, data) =>
        set((s) => {
          const existing = s.checkins.find((c) => c.day === day);
          const entry: DailyCheckin = { ...existing, ...data, id: existing?.id ?? createId(), day };
          return { checkins: byDay([...s.checkins.filter((c) => c.day !== day), entry]) };
        }),
      removeCheckin: (day) => set((s) => ({ checkins: s.checkins.filter((c) => c.day !== day) })),
      saveHealthDay: (entry) =>
        set((s) => {
          const existing = s.health.find((h) => h.day === entry.day);
          return { health: byDay([...s.health.filter((h) => h.day !== entry.day), { ...existing, ...entry }]) };
        }),
      mergeImported: (days) =>
        set((s) => {
          const map = new Map(s.health.map((h) => [h.day, h]));
          for (const d of days) map.set(d.day, { ...map.get(d.day), ...d, source: "apple-salud" });
          return { health: byDay([...map.values()]), lastImportAt: Date.now() };
        }),
      removeHealthDay: (day) => set((s) => ({ health: s.health.filter((h) => h.day !== day) })),
    }),
    { name: "recovery", version: 1, storage: persistStorage },
  ),
);
