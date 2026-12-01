import { useLocalSearchParams } from "expo-router";

import { PerformanceDetail } from "@/screens/performance/detail";

export default function PerformanceDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PerformanceDetail key={id} id={id} />;
}
