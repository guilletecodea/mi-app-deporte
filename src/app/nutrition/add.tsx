import { useLocalSearchParams } from "expo-router";

import { MEAL_SLOTS, type MealSlot } from "@/features/nutrition/types";
import { toDayKey } from "@/lib/dates";
import { NutritionAdd } from "@/screens/nutrition/add";

export default function NutritionAddRoute() {
  const { day, meal } = useLocalSearchParams<{ day?: string; meal?: string }>();
  const slot = MEAL_SLOTS.includes(meal as MealSlot) ? (meal as MealSlot) : undefined;
  return <NutritionAdd day={day ?? toDayKey()} initialMeal={slot} />;
}
