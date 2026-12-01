import { create } from "zustand";
import { persist } from "zustand/middleware";

import { createId } from "@/lib/id";
import { persistStorage } from "@/lib/persist";

import type { MeasureKey, MeasurementEntry, PhotoEntry, WeightEntry } from "./types";

type BodyState = {
  /** Ordenado por fecha ascendente. Un registro por día. */
  weights: WeightEntry[];
  /** Ordenado por fecha ascendente. Un registro por día (se fusionan los valores). */
  measurements: MeasurementEntry[];
  /** Ordenado por fecha ascendente. */
  photos: PhotoEntry[];
  logWeight: (day: string, kg: number) => void;
  removeWeight: (id: string) => void;
  logMeasurements: (day: string, values: Partial<Record<MeasureKey, number>>) => void;
  removeMeasurement: (id: string) => void;
  addPhoto: (photo: PhotoEntry) => void;
  removePhoto: (id: string) => void;
};

const byDay = <T extends { day: string }>(list: T[]) => [...list].sort((a, b) => a.day.localeCompare(b.day));

export const useBodyStore = create<BodyState>()(
  persist(
    (set) => ({
      weights: [],
      measurements: [],
      photos: [],
      logWeight: (day, kg) =>
        set((s) => ({
          weights: byDay([...s.weights.filter((w) => w.day !== day), { id: createId(), day, kg }]),
        })),
      removeWeight: (id) => set((s) => ({ weights: s.weights.filter((w) => w.id !== id) })),
      logMeasurements: (day, values) =>
        set((s) => {
          const existing = s.measurements.find((m) => m.day === day);
          const clean = Object.fromEntries(
            Object.entries(values).filter(([, v]) => typeof v === "number" && v > 0),
          ) as Partial<Record<MeasureKey, number>>;
          const entry: MeasurementEntry = existing
            ? { ...existing, values: { ...existing.values, ...clean } }
            : { id: createId(), day, values: clean };
          return { measurements: byDay([...s.measurements.filter((m) => m.day !== day), entry]) };
        }),
      removeMeasurement: (id) => set((s) => ({ measurements: s.measurements.filter((m) => m.id !== id) })),
      addPhoto: (photo) => set((s) => ({ photos: byDay([...s.photos, photo]) })),
      removePhoto: (id) => set((s) => ({ photos: s.photos.filter((p) => p.id !== id) })),
    }),
    {
      name: "body",
      version: 2,
      storage: persistStorage,
      // v1 → v2: se añaden medidas y fotos. Los pesos se conservan.
      migrate: (persisted, version) => {
        const state = (persisted ?? {}) as Partial<BodyState>;
        if (version < 2) return { ...state, measurements: [], photos: [] } as BodyState;
        return state as BodyState;
      },
    },
  ),
);
