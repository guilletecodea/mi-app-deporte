/** Nutrientes: kcal y gramos de proteína, carbohidratos y grasa. */
export type Macros = { kcal: number; p: number; c: number; f: number };

export const ZERO_MACROS: Macros = { kcal: 0, p: 0, c: 0, f: 0 };

/** Alimento con valores por 100 g (o 100 ml). Puede tener una unidad habitual (huevo, cacito…). */
export type Food = {
  id: string;
  name: string;
  per100: Macros;
  /** "g" para sólidos, "ml" para líquidos. */
  base: "g" | "ml";
  /** Unidad habitual, p. ej. { label: "huevo", grams: 60 }. */
  unit?: { label: string; grams: number };
  custom?: boolean;
};

export type PortionSize = "pequeña" | "mediana" | "grande";

export const PORTION_FACTORS: Record<PortionSize, number> = {
  pequeña: 0.7,
  mediana: 1,
  grande: 1.4,
};

/** Plato típico para el registro aproximado. Valores de una ración mediana. */
export type Dish = {
  id: string;
  name: string;
  /** Descripción de la ración mediana, para orientar la estimación. */
  portion: string;
  medium: Macros;
};

export const MEAL_SLOTS = ["desayuno", "comida", "merienda", "cena", "otro"] as const;
export type MealSlot = (typeof MEAL_SLOTS)[number];

export const MEAL_SLOT_LABELS: Record<MealSlot, string> = {
  desayuno: "Desayuno",
  comida: "Comida",
  merienda: "Merienda",
  cena: "Cena",
  otro: "Otros",
};

export const SAVED_KINDS = ["comida", "receta", "batido", "tentempie"] as const;
export type SavedKind = (typeof SAVED_KINDS)[number];

export const SAVED_KIND_LABELS: Record<SavedKind, string> = {
  comida: "Comida habitual",
  receta: "Receta",
  batido: "Batido",
  tentempie: "Tentempié",
};

export type MealItem = { foodId: string; grams: number };

/**
 * Comida guardada (habitual, receta, batido o tentempié) hecha de alimentos.
 * Una receta puede dar varias raciones: al registrar 1 ración se divide entre `servings`.
 */
export type SavedMeal = {
  id: string;
  name: string;
  kind: SavedKind;
  items: MealItem[];
  servings: number;
};

export type EntrySource =
  | { kind: "food"; foodId: string; grams: number }
  | { kind: "dish"; dishId: string; portion: PortionSize }
  | { kind: "saved"; savedId: string; servings: number }
  | { kind: "manual" };

/** Registro de comida. Guarda una copia de los nutrientes: no cambia si luego se edita el alimento. */
export type FoodEntry = Macros & {
  id: string;
  day: string;
  meal: MealSlot;
  name: string;
  /** Estimación (plato aproximado o marcado como estimado): se muestra con «≈». */
  approximate: boolean;
  source: EntrySource;
  createdAt: number;
};

export type ProteinGoal = { mode: "perKg"; value: number } | { mode: "grams"; value: number };

export type NutritionGoals = {
  kcal?: number;
  protein: ProteinGoal;
  carbs?: number;
  fat?: number;
};
