import { create } from "zustand";
import { persist } from "zustand/middleware";

import { persistStorage } from "@/lib/persist";

import type { Preferences, Profile, ScheduleDay } from "./types";

/** Calendario habitual inicial (lunes → domingo). */
export const DEFAULT_SCHEDULE: ScheduleDay[] = [
  { activity: "gimnasio" },
  { activity: "futbol", note: "Por la noche" },
  { activity: "gimnasio" },
  { activity: "futbol", note: "Por la noche" },
  { activity: "futbol", note: "Por la noche" },
  { activity: "suave", note: "Descanso o actividad suave" },
  { activity: "partido" },
];

export const DEFAULT_PREFERENCES: Preferences = {
  defaultRestSec: 120,
  weightIncrementKg: 2.5,
  defaultRepMin: 8,
  defaultRepMax: 12,
};

type SettingsState = {
  profile: Profile;
  preferences: Preferences;
  schedule: ScheduleDay[];
  /** Fecha de la última copia de seguridad exportada. */
  lastBackupAt?: number;
  markBackup: () => void;
  updateProfile: (patch: Partial<Profile>) => void;
  updatePreferences: (patch: Partial<Preferences>) => void;
  updateScheduleDay: (weekday: number, patch: Partial<ScheduleDay>) => void;
  resetSchedule: () => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      profile: {},
      preferences: DEFAULT_PREFERENCES,
      schedule: DEFAULT_SCHEDULE,
      lastBackupAt: undefined,
      markBackup: () => set({ lastBackupAt: Date.now() }),
      updateProfile: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),
      updatePreferences: (patch) => set((s) => ({ preferences: { ...s.preferences, ...patch } })),
      updateScheduleDay: (weekday, patch) =>
        set((s) => ({
          schedule: s.schedule.map((d, i) => (i === weekday ? { ...d, ...patch } : d)),
        })),
      resetSchedule: () => set({ schedule: DEFAULT_SCHEDULE }),
    }),
    { name: "settings", version: 1, storage: persistStorage },
  ),
);
