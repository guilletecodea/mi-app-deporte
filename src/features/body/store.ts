import { create } from "zustand";
import { persist } from "zustand/middleware";

import { createId } from "@/lib/id";
import { persistStorage } from "@/lib/persist";

import type { WeightEntry } from "./types";

type BodyState = {
  /** Ordenado por fecha ascendente. Un registro por día. */
  weights: WeightEntry[];
  logWeight: (day: string, kg: number) => void;
  removeWeight: (id: string) => void;
};

export const useBodyStore = create<BodyState>()(
  persist(
    (set) => ({
      weights: [],
      logWeight: (day, kg) =>
        set((s) => {
          const rest = s.weights.filter((w) => w.day !== day);
          return {
            weights: [...rest, { id: createId(), day, kg }].sort((a, b) => a.day.localeCompare(b.day)),
          };
        }),
      removeWeight: (id) => set((s) => ({ weights: s.weights.filter((w) => w.id !== id) })),
    }),
    { name: "body", version: 1, storage: persistStorage },
  ),
);
