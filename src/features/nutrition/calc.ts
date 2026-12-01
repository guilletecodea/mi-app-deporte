import type { Dish, Food, FoodEntry, Macros, NutritionGoals, PortionSize, SavedMeal } from "./types";
import { PORTION_FACTORS, ZERO_MACROS } from "./types";

export function addMacros(a: Macros, b: Macros): Macros {
  return { kcal: a.kcal + b.kcal, p: a.p + b.p, c: a.c + b.c, f: a.f + b.f };
}

export function scaleMacros(m: Macros, factor: number): Macros {
  return { kcal: m.kcal * factor, p: m.p * factor, c: m.c * factor, f: m.f * factor };
}

export function roundMacros(m: Macros): Macros {
  return { kcal: Math.round(m.kcal), p: Math.round(m.p * 10) / 10, c: Math.round(m.c * 10) / 10, f: Math.round(m.f * 10) / 10 };
}

export function foodMacros(food: Food, grams: number): Macros {
  return scaleMacros(food.per100, grams / 100);
}

export function dishMacros(dish: Dish, portion: PortionSize): Macros {
  return scaleMacros(dish.medium, PORTION_FACTORS[portion]);
}

/** Nutrientes de `servings` raciones de una comida guardada. */
export function savedMealMacros(meal: SavedMeal, lookup: (id: string) => Food | undefined, servings = 1): Macros {
  const total = meal.items.reduce((sum, item) => {
    const food = lookup(item.foodId);
    return food ? addMacros(sum, foodMacros(food, item.grams)) : sum;
  }, ZERO_MACROS);
  return scaleMacros(total, servings / Math.max(1, meal.servings));
}

export function sumEntries(entries: Pick<FoodEntry, keyof Macros>[]): Macros {
  return entries.reduce<Macros>((sum, e) => addMacros(sum, e), ZERO_MACROS);
}

/** Objetivo de proteína en gramos (si es por kg necesita el peso). */
export function proteinTarget(goals: NutritionGoals, weightKg: number | undefined): number | null {
  if (goals.protein.mode === "grams") return goals.protein.value || null;
  return weightKg ? Math.round(goals.protein.value * weightKg) : null;
}

/** Comida del día según la hora (para proponer dónde apuntar). */
export function slotForTime(date = new Date()) {
  const h = date.getHours();
  if (h < 11) return "desayuno" as const;
  if (h < 16) return "comida" as const;
  if (h < 20) return "merienda" as const;
  return "cena" as const;
}
