import { useLocalSearchParams } from "expo-router";

import { SAVED_KINDS, type SavedKind } from "@/features/nutrition/types";
import { MealEdit } from "@/screens/nutrition/meal-edit";

export default function MealEditRoute() {
  const { id, kind } = useLocalSearchParams<{ id?: string; kind?: string }>();
  const k = SAVED_KINDS.includes(kind as SavedKind) ? (kind as SavedKind) : undefined;
  return <MealEdit key={id ?? kind ?? "new"} id={id} kind={k} />;
}
