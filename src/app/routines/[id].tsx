import { useLocalSearchParams } from "expo-router";

import { RoutineEditor } from "@/screens/routine";

export default function RoutineRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <RoutineEditor key={id} id={id} />;
}
