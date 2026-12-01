import { useLocalSearchParams } from "expo-router";

import { ExerciseEdit } from "@/screens/exercise/edit";

export default function ExerciseEditRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <ExerciseEdit key={id ?? "new"} id={id} />;
}
