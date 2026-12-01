import { useRouter } from "expo-router";
import { useCallback } from "react";

import { usePickerStore } from "./picker";

/** Abre el selector de ejercicios y ejecuta `onPick` con el elegido. */
export function useOpenPicker() {
  const router = useRouter();
  const setPicker = usePickerStore((s) => s.setPicker);
  return useCallback(
    (title: string, onPick: (exerciseId: string) => void) => {
      setPicker(title, onPick);
      router.push("/exercise-picker");
    },
    [router, setPicker],
  );
}
