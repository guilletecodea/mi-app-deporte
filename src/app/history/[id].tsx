import { useLocalSearchParams } from "expo-router";

import { WorkoutDetail } from "@/screens/history/detail";

export default function WorkoutDetailRoute() {
  const { id, fresh } = useLocalSearchParams<{ id: string; fresh?: string }>();
  return <WorkoutDetail id={id} fresh={fresh === "1"} />;
}
