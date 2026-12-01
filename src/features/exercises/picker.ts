import { create } from "zustand";

type PickerState = {
  /** Acción a ejecutar con el ejercicio elegido. No se guarda en disco. */
  onPick: ((exerciseId: string) => void) | null;
  title: string;
  setPicker: (title: string, onPick: (exerciseId: string) => void) => void;
  clear: () => void;
};

/** Comunica la pantalla que abre el selector de ejercicios con el propio selector. */
export const usePickerStore = create<PickerState>()((set) => ({
  onPick: null,
  title: "Elegir ejercicio",
  setPicker: (title, onPick) => set({ title, onPick }),
  clear: () => set({ onPick: null }),
}));
