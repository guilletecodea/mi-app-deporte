import { create } from "zustand";
import { persist } from "zustand/middleware";

import { createId } from "@/lib/id";
import { persistStorage } from "@/lib/persist";

import type { ActiveProgram, DeloadSettings, Program } from "./types";

export const DEFAULT_DELOAD: DeloadSettings = { setsFactor: 0.6, weightFactor: 0.9 };

type ProgramsState = {
  programs: Program[];
  active: ActiveProgram | null;
  createProgram: (name: string) => string;
  updateProgram: (id: string, patch: Partial<Omit<Program, "id" | "createdAt">>) => void;
  removeProgram: (id: string) => void;
  activate: (id: string) => void;
  deactivate: () => void;
  setWeek: (week: number) => void;
};

export const useProgramsStore = create<ProgramsState>()(
  persist(
    (set, get) => ({
      programs: [],
      active: null,
      createProgram: (name) => {
        const id = createId();
        set((s) => ({
          programs: [
            ...s.programs,
            { id, name, notes: "", routineIds: [], weeks: 4, deloadWeeks: [4], deload: DEFAULT_DELOAD, createdAt: Date.now() },
          ],
        }));
        return id;
      },
      updateProgram: (id, patch) =>
        set((s) => ({
          programs: s.programs.map((p) => {
            if (p.id !== id) return p;
            const next = { ...p, ...patch };
            next.weeks = Math.max(1, Math.min(52, Math.round(next.weeks)));
            next.deloadWeeks = next.deloadWeeks.filter((w) => w >= 1 && w <= next.weeks).sort((a, b) => a - b);
            return next;
          }),
          active:
            s.active?.programId === id && patch.weeks != null
              ? { ...s.active, week: Math.min(s.active.week, Math.max(1, patch.weeks)) }
              : s.active,
        })),
      removeProgram: (id) =>
        set((s) => ({
          programs: s.programs.filter((p) => p.id !== id),
          active: s.active?.programId === id ? null : s.active,
        })),
      activate: (id) => set({ active: { programId: id, week: 1, startedAt: Date.now() } }),
      deactivate: () => set({ active: null }),
      setWeek: (week) => {
        const { active, programs } = get();
        if (!active) return;
        const program = programs.find((p) => p.id === active.programId);
        if (!program) return;
        set({ active: { ...active, week: Math.max(1, Math.min(program.weeks, week)) } });
      },
    }),
    { name: "programs", version: 1, storage: persistStorage },
  ),
);

export function isDeloadWeek(program: Program, week: number): boolean {
  return program.deloadWeeks.includes(week);
}
