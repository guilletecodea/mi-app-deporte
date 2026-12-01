import { useLocalSearchParams } from "expo-router";

import { FoodEdit } from "@/screens/nutrition/food-edit";

export default function FoodEditRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <FoodEdit key={id ?? "new"} id={id} />;
}
