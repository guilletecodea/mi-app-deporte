import { useLocalSearchParams } from "expo-router";

import { ProgramEditor } from "@/screens/programs/editor";

export default function ProgramRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ProgramEditor key={id} id={id} />;
}
