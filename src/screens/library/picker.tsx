import { Stack, useRouter } from "expo-router";

import { usePickerStore } from "@/features/exercises/picker";
import { spacing } from "@/theme";

import { ExerciseBrowser } from "./exercise-browser";

/** Selector de ejercicios (para rutinas y entrenamiento en directo). */
export function ExercisePicker() {
  const router = useRouter();
  const title = usePickerStore((s) => s.title);
  const onPick = usePickerStore((s) => s.onPick);
  const clear = usePickerStore((s) => s.clear);

  return (
    <>
      <Stack.Screen options={{ title }} />
      <ExerciseBrowser
        topInset={spacing.md}
        onSelect={(exercise) => {
          onPick?.(exercise.id);
          clear();
          if (router.canGoBack()) router.back();
          else router.replace("/");
        }}
      />
    </>
  );
}
