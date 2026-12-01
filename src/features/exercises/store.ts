import { useMemo } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

import { createId } from "@/lib/id";
import { persistStorage } from "@/lib/persist";

import { CATALOG } from "./catalog";
import type { Exercise } from "./types";

type ExercisesState = {
  custom: Exercise[];
  favorites: string[];
  /** Vídeo propio para ejercicios de la biblioteca base. */
  videoUrls: Record<string, string>;
  saveCustom: (exercise: Omit<Exercise, "id" | "custom"> & { id?: string }) => string;
  removeCustom: (id: string) => void;
  toggleFavorite: (id: string) => void;
  setVideoUrl: (id: string, url: string) => void;
};

export const useExercisesStore = create<ExercisesState>()(
  persist(
    (set) => ({
      custom: [],
      favorites: [],
      videoUrls: {},
      saveCustom: (exercise) => {
        const id = exercise.id ?? `custom-${createId()}`;
        const saved: Exercise = { ...exercise, id, custom: true };
        set((s) => ({
          custom: s.custom.some((e) => e.id === id)
            ? s.custom.map((e) => (e.id === id ? saved : e))
            : [...s.custom, saved],
        }));
        return id;
      },
      removeCustom: (id) =>
        set((s) => ({
          custom: s.custom.filter((e) => e.id !== id),
          favorites: s.favorites.filter((f) => f !== id),
        })),
      toggleFavorite: (id) =>
        set((s) => ({
          favorites: s.favorites.includes(id)
            ? s.favorites.filter((f) => f !== id)
            : [...s.favorites, id],
        })),
      setVideoUrl: (id, url) =>
        set((s) => {
          const videoUrls = { ...s.videoUrls };
          if (url.trim()) videoUrls[id] = url.trim();
          else delete videoUrls[id];
          return { videoUrls };
        }),
    }),
    { name: "exercises", version: 1, storage: persistStorage },
  ),
);

const CATALOG_MAP = new Map(CATALOG.map((e) => [e.id, e]));

/** Ejercicio que ya no existe (p. ej. personalizado borrado) pero sigue en el historial. */
function missingExercise(id: string): Exercise {
  return {
    id,
    name: "Ejercicio eliminado",
    primary: "pecho",
    secondary: [],
    equipment: "peso-corporal",
    movement: "aislamiento",
    technique: "",
    steps: [],
    mistakes: [],
    alternatives: [],
    custom: true,
  };
}

function withVideo(exercise: Exercise, videoUrls: Record<string, string>): Exercise {
  const url = videoUrls[exercise.id];
  return url ? { ...exercise, videoUrl: url } : exercise;
}

/** Busca un ejercicio fuera de React (stores, cálculos). */
export function findExercise(id: string): Exercise {
  const { custom, videoUrls } = useExercisesStore.getState();
  const found = CATALOG_MAP.get(id) ?? custom.find((e) => e.id === id);
  return found ? withVideo(found, videoUrls) : missingExercise(id);
}

/** Todos los ejercicios (base + personalizados), ordenados por nombre. */
export function useAllExercises(): Exercise[] {
  const custom = useExercisesStore((s) => s.custom);
  const videoUrls = useExercisesStore((s) => s.videoUrls);
  return useMemo(
    () =>
      [...CATALOG, ...custom]
        .map((e) => withVideo(e, videoUrls))
        .sort((a, b) => a.name.localeCompare(b.name, "es")),
    [custom, videoUrls],
  );
}

export function useExercise(id: string): Exercise {
  const custom = useExercisesStore((s) => s.custom);
  const videoUrls = useExercisesStore((s) => s.videoUrls);
  return useMemo(() => {
    const found = CATALOG_MAP.get(id) ?? custom.find((e) => e.id === id);
    return found ? withVideo(found, videoUrls) : missingExercise(id);
  }, [id, custom, videoUrls]);
}

/** Función de búsqueda estable para usar dentro de componentes. */
export function useExerciseLookup(): (id: string) => Exercise {
  const custom = useExercisesStore((s) => s.custom);
  const videoUrls = useExercisesStore((s) => s.videoUrls);
  return useMemo(() => {
    const customMap = new Map(custom.map((e) => [e.id, e]));
    return (id: string) => {
      const found = CATALOG_MAP.get(id) ?? customMap.get(id);
      return found ? withVideo(found, videoUrls) : missingExercise(id);
    };
  }, [custom, videoUrls]);
}
