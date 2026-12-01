import { useBodyStore } from "@/features/body/store";
import { MEASURES, MEASURE_LABELS } from "@/features/body/types";
import { findExercise, useExercisesStore } from "@/features/exercises/store";
import { MUSCLE_LABELS } from "@/features/exercises/types";
import { usePerformanceStore } from "@/features/performance/store";
import { useProgramsStore } from "@/features/programs/store";
import { useRoutinesStore } from "@/features/routines/store";
import { DEFAULT_PREFERENCES, DEFAULT_SCHEDULE, useSettingsStore } from "@/features/settings/store";
import { useWorkoutsStore } from "@/features/workouts/store";
import { SET_TYPE_LABELS } from "@/features/workouts/types";
import { toDayKey } from "@/lib/dates";
import { clearPhotos } from "@/lib/photo-store";

const APP_ID = "athletic-os";
const BACKUP_VERSION = 2;

export type Backup = {
  app: typeof APP_ID;
  version: number;
  exportedAt: string;
  data: {
    exercises: Pick<ReturnType<typeof useExercisesStore.getState>, "custom" | "favorites" | "videoUrls">;
    routines: ReturnType<typeof useRoutinesStore.getState>["routines"];
    workouts: ReturnType<typeof useWorkoutsStore.getState>["history"];
    weights: ReturnType<typeof useBodyStore.getState>["weights"];
    /** Desde la versión 2 de la copia. */
    measurements?: ReturnType<typeof useBodyStore.getState>["measurements"];
    /** Solo los datos de cada foto: las imágenes no van en la copia (ocuparían demasiado). */
    photos?: ReturnType<typeof useBodyStore.getState>["photos"];
    performance?: Pick<ReturnType<typeof usePerformanceStore.getState>, "customTests" | "entries">;
    programs?: Pick<ReturnType<typeof useProgramsStore.getState>, "programs" | "active">;
    settings: Pick<ReturnType<typeof useSettingsStore.getState>, "profile" | "preferences" | "schedule">;
  };
};

export function createBackup(): Backup {
  const ex = useExercisesStore.getState();
  const st = useSettingsStore.getState();
  const body = useBodyStore.getState();
  const perf = usePerformanceStore.getState();
  const prog = useProgramsStore.getState();
  return {
    app: APP_ID,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      exercises: { custom: ex.custom, favorites: ex.favorites, videoUrls: ex.videoUrls },
      routines: useRoutinesStore.getState().routines,
      workouts: useWorkoutsStore.getState().history,
      weights: body.weights,
      measurements: body.measurements,
      photos: body.photos,
      performance: { customTests: perf.customTests, entries: perf.entries },
      programs: { programs: prog.programs, active: prog.active },
      settings: { profile: st.profile, preferences: st.preferences, schedule: st.schedule },
    },
  };
}

export function backupFileName(ext: "json" | "csv", suffix = ""): string {
  return `athletic-os${suffix}-${toDayKey()}.${ext}`;
}

/** Valida y aplica una copia. Sustituye los datos actuales. Lanza un Error legible si no es válida. */
export function restoreBackup(text: string): { workouts: number; routines: number } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("El archivo no es un JSON válido.");
  }
  const backup = parsed as Partial<Backup>;
  if (backup?.app !== APP_ID || !backup.data) {
    throw new Error("El archivo no es una copia de seguridad de ATHLETIC OS.");
  }
  if ((backup.version ?? 0) > BACKUP_VERSION) {
    throw new Error("La copia es de una versión más nueva de la app.");
  }
  const d = backup.data;
  if (!Array.isArray(d.workouts) || !Array.isArray(d.routines)) {
    throw new Error("La copia está incompleta: faltan entrenamientos o rutinas.");
  }

  useExercisesStore.setState({
    custom: d.exercises?.custom ?? [],
    favorites: d.exercises?.favorites ?? [],
    videoUrls: d.exercises?.videoUrls ?? {},
  });
  useRoutinesStore.setState({ routines: d.routines });
  useWorkoutsStore.setState({ history: d.workouts });
  useBodyStore.setState({ weights: d.weights ?? [], measurements: d.measurements ?? [], photos: d.photos ?? [] });
  usePerformanceStore.setState({
    customTests: d.performance?.customTests ?? [],
    entries: d.performance?.entries ?? [],
  });
  useProgramsStore.setState({ programs: d.programs?.programs ?? [], active: d.programs?.active ?? null });
  useSettingsStore.setState({
    profile: d.settings?.profile ?? {},
    preferences: { ...DEFAULT_PREFERENCES, ...d.settings?.preferences },
    schedule: d.settings?.schedule ?? DEFAULT_SCHEDULE,
  });
  return { workouts: d.workouts.length, routines: d.routines.length };
}

/** Borra todos los datos personales del dispositivo. */
export function eraseAllData(): void {
  useExercisesStore.setState({ custom: [], favorites: [], videoUrls: {} });
  useRoutinesStore.setState({ routines: [] });
  useWorkoutsStore.setState({ history: [], active: null });
  useBodyStore.setState({ weights: [], measurements: [], photos: [] });
  usePerformanceStore.setState({ customTests: [], entries: [] });
  useProgramsStore.setState({ programs: [], active: null });
  void clearPhotos();
  useSettingsStore.setState({ profile: {}, preferences: DEFAULT_PREFERENCES, schedule: DEFAULT_SCHEDULE });
}

function csvCell(value: string | number | null | undefined): string {
  if (value == null) return "";
  const s = String(value);
  return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** CSV con punto y coma (abre bien en Excel en español). Una fila por serie. */
export function workoutsCsv(): string {
  const header = [
    "fecha",
    "entrenamiento",
    "ejercicio",
    "grupo_muscular",
    "serie",
    "tipo",
    "peso_kg",
    "repeticiones",
    "rir",
    "rpe",
    "lado",
    "notas",
  ];
  const rows = [header.join(";")];
  const history = [...useWorkoutsStore.getState().history].reverse();
  for (const w of history) {
    for (const e of w.exercises) {
      const exercise = findExercise(e.exerciseId);
      e.sets.forEach((s, i) => {
        rows.push(
          [
            toDayKey(w.startedAt),
            w.name,
            exercise.name,
            MUSCLE_LABELS[exercise.primary],
            i + 1,
            SET_TYPE_LABELS[s.type],
            s.weight != null ? String(s.weight).replace(".", ",") : "",
            s.reps,
            s.rir,
            s.rpe != null ? String(s.rpe).replace(".", ",") : "",
            s.side ?? "",
            s.notes ?? "",
          ]
            .map(csvCell)
            .join(";"),
        );
      });
    }
  }
  return "﻿" + rows.join("\n");
}

export function weightsCsv(): string {
  const rows = ["fecha;peso_kg"];
  for (const w of useBodyStore.getState().weights) rows.push(`${w.day};${String(w.kg).replace(".", ",")}`);
  return "﻿" + rows.join("\n");
}

export function measurementsCsv(): string {
  const rows = [["fecha", ...MEASURES.map((m) => `${MEASURE_LABELS[m].toLowerCase().replace(/ /g, "_")}_cm`)].join(";")];
  for (const m of useBodyStore.getState().measurements) {
    rows.push([m.day, ...MEASURES.map((k) => (m.values[k] != null ? String(m.values[k]).replace(".", ",") : ""))].join(";"));
  }
  return "\uFEFF" + rows.join("\n");
}
