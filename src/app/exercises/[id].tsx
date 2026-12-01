import { useLocalSearchParams } from "expo-router";

import { ExerciseDetail } from "@/screens/exercise";

export default function ExerciseRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ExerciseDetail key={id} id={id} />;
}
