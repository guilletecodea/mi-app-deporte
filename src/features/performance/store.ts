import { useMemo } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

import { createId } from "@/lib/id";
import { persistStorage } from "@/lib/persist";

import { TEST_CATALOG } from "./catalog";
import type { PerformanceTest, TestEntry } from "./types";

type PerformanceState = {
  customTests: PerformanceTest[];
  /** Ordenado por fecha ascendente. */
  entries: TestEntry[];
  addCustomTest: (test: Omit<PerformanceTest, "id" | "custom">) => string;
  removeCustomTest: (id: string) => void;
  logEntry: (entry: Omit<TestEntry, "id">) => void;
  removeEntry: (id: string) => void;
};

export const usePerformanceStore = create<PerformanceState>()(
  persist(
    (set) => ({
      customTests: [],
      entries: [],
      addCustomTest: (test) => {
        const id = `custom-${createId()}`;
        set((s) => ({ customTests: [...s.customTests, { ...test, id, custom: true }] }));
        return id;
      },
      removeCustomTest: (id) =>
        set((s) => ({
          customTests: s.customTests.filter((t) => t.id !== id),
          entries: s.entries.filter((e) => e.testId !== id),
        })),
      logEntry: (entry) =>
        set((s) => ({
          entries: [...s.entries, { ...entry, id: createId() }].sort((a, b) => a.day.localeCompare(b.day)),
        })),
      removeEntry: (id) => set((s) => ({ entries: s.entries.filter((e) => e.id !== id) })),
    }),
    { name: "performance", version: 1, storage: persistStorage },
  ),
);

export function useAllTests(): PerformanceTest[] {
  const custom = usePerformanceStore((s) => s.customTests);
  return useMemo(() => [...TEST_CATALOG, ...custom], [custom]);
}

export function isBetter(test: PerformanceTest, a: number, b: number): boolean {
  return test.better === "higher" ? a > b : a < b;
}

/** Mejor marca de una lista de registros. */
export function bestEntry(test: PerformanceTest, entries: TestEntry[]): TestEntry | null {
  return entries.reduce<TestEntry | null>((best, e) => (!best || isBetter(test, e.value, best.value) ? e : best), null);
}
