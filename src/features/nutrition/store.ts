import { useMemo } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

import { createId } from "@/lib/id";
import { persistStorage } from "@/lib/persist";

import { FOOD_CATALOG } from "./foods";
import type { Food, FoodEntry, NutritionGoals, SavedMeal } from "./types";

export const DEFAULT_GOALS: NutritionGoals = { protein: { mode: "perKg", value: 1.8 } };

type NutritionState = {
  entries: FoodEntry[];
  customFoods: Food[];
  favoriteFoods: string[];
  savedMeals: SavedMeal[];
  goals: NutritionGoals;
  addEntry: (entry: Omit<FoodEntry, "id" | "createdAt">) => void;
  updateEntry: (id: string, patch: Partial<Omit<FoodEntry, "id">>) => void;
  removeEntry: (id: string) => void;
  saveFood: (food: Omit<Food, "id" | "custom"> & { id?: string }) => string;
  removeFood: (id: string) => void;
  toggleFavoriteFood: (id: string) => void;
  saveMeal: (meal: Omit<SavedMeal, "id"> & { id?: string }) => string;
  removeMeal: (id: string) => void;
  setGoals: (patch: Partial<NutritionGoals>) => void;
};

export const useNutritionStore = create<NutritionState>()(
  persist(
    (set) => ({
      entries: [],
      customFoods: [],
      favoriteFoods: [],
      savedMeals: [],
      goals: DEFAULT_GOALS,
      addEntry: (entry) =>
        set((s) => ({ entries: [...s.entries, { ...entry, id: createId(), createdAt: Date.now() }] })),
      updateEntry: (id, patch) =>
        set((s) => ({ entries: s.entries.map((e) => (e.id === id ? { ...e, ...patch } : e)) })),
      removeEntry: (id) => set((s) => ({ entries: s.entries.filter((e) => e.id !== id) })),
      saveFood: (food) => {
        const id = food.id ?? `custom-${createId()}`;
        const saved: Food = { ...food, id, custom: true };
        set((s) => ({
          customFoods: s.customFoods.some((x) => x.id === id)
            ? s.customFoods.map((x) => (x.id === id ? saved : x))
            : [...s.customFoods, saved],
        }));
        return id;
      },
      removeFood: (id) =>
        set((s) => ({
          customFoods: s.customFoods.filter((x) => x.id !== id),
          favoriteFoods: s.favoriteFoods.filter((x) => x !== id),
        })),
      toggleFavoriteFood: (id) =>
        set((s) => ({
          favoriteFoods: s.favoriteFoods.includes(id) ? s.favoriteFoods.filter((x) => x !== id) : [...s.favoriteFoods, id],
        })),
      saveMeal: (meal) => {
        const id = meal.id ?? createId();
        const saved: SavedMeal = { ...meal, id, servings: Math.max(1, meal.servings) };
        set((s) => ({
          savedMeals: s.savedMeals.some((m) => m.id === id)
            ? s.savedMeals.map((m) => (m.id === id ? saved : m))
            : [...s.savedMeals, saved],
        }));
        return id;
      },
      removeMeal: (id) => set((s) => ({ savedMeals: s.savedMeals.filter((m) => m.id !== id) })),
      setGoals: (patch) => set((s) => ({ goals: { ...s.goals, ...patch } })),
    }),
    { name: "nutrition", version: 1, storage: persistStorage },
  ),
);

const CATALOG_MAP = new Map(FOOD_CATALOG.map((f) => [f.id, f]));

/** Todos los alimentos (base + propios), ordenados por nombre. */
export function useAllFoods(): Food[] {
  const custom = useNutritionStore((s) => s.customFoods);
  return useMemo(() => [...FOOD_CATALOG, ...custom].sort((a, b) => a.name.localeCompare(b.name, "es")), [custom]);
}

export function useFoodLookup(): (id: string) => Food | undefined {
  const custom = useNutritionStore((s) => s.customFoods);
  return useMemo(() => {
    const customMap = new Map(custom.map((f) => [f.id, f]));
    return (id: string) => CATALOG_MAP.get(id) ?? customMap.get(id);
  }, [custom]);
}
