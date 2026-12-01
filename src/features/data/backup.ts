import { useBodyStore } from "@/features/body/store";
import { MEASURES, MEASURE_LABELS } from "@/features/body/types";
import { useCalendarStore } from "@/features/calendar/store";
import { findExercise, useExercisesStore } from "@/features/exercises/store";
import { MUSCLE_LABELS } from "@/features/exercises/types";
import { DEFAULT_GOALS, useNutritionStore } from "@/features/nutrition/store";
import { MEAL_SLOT_LABELS } from "@/features/nutrition/types";
import { usePerformanceStore } from "@/features/performance/store";
import { useProgramsStore } from "@/features/programs/store";
import { useRecoveryStore } from "@/features/recovery/store";
import { useRoutinesStore } from "@/features/routines/store";
import { DEFAULT_PREFERENCES, DEFAULT_SCHEDULE, useSettingsStore } from "@/features/settings/store";
import { useWorkoutsStore } from "@/features/workouts/store";
import { SET_TYPE_LABELS } from "@/features/workouts/types";
import { toDayKey } from "@/lib/dates";
import { clearPhotos } from "@/lib/photo-store";

const APP_ID = "athletic-os";
const BACKUP_VERSION = 4;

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
    /** Desde la versión 3 de la copia. */
    nutrition?: Pick<
      ReturnType<typeof useNutritionStore.getState>,
      "entries" | "customFoods" | "favoriteFoods" | "savedMeals" | "goals"
    >;
    /** Desde la versión 4 de la copia. */
    calendar?: Pick<ReturnType<typeof useCalendarStore.getState>, "days">;
    recovery?: Pick<ReturnType<typeof useRecoveryStore.getState>, "checkins" | "health">;
    settings: Pick<ReturnType<typeof useSettingsStore.getState>, "profile" | "preferences" | "schedule">;
  };
};

export function createBackup(): Backup {
  const ex = useExercisesStore.getState();
  const st = useSettingsStore.getState();
  const body = useBodyStore.getState();
  const perf = usePerformanceStore.getState();
  const prog = useProgramsStore.getState();
  const nut = useNutritionStore.getState();
  const rec = useRecoveryStore.getState();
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
      nutrition: {
        entries: nut.entries,
        customFoods: nut.customFoods,
        favoriteFoods: nut.favoriteFoods,
        savedMeals: nut.savedMeals,
        goals: nut.goals,
      },
      calendar: { days: useCalendarStore.getState().days },
      recovery: { checkins: rec.checkins, health: rec.health },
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
  useNutritionStore.setState({
    entries: d.nutrition?.entries ?? [],
    customFoods: d.nutrition?.customFoods ?? [],
    favoriteFoods: d.nutrition?.favoriteFoods ?? [],
    savedMeals: d.nutrition?.savedMeals ?? [],
    goals: d.nutrition?.goals ?? DEFAULT_GOALS,
  });
  useCalendarStore.setState({ days: d.calendar?.days ?? {} });
  useRecoveryStore.setState({ checkins: d.recovery?.checkins ?? [], health: d.recovery?.health ?? [] });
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
  useNutritionStore.setState({ entries: [], customFoods: [], favoriteFoods: [], savedMeals: [], goals: DEFAULT_GOALS });
  useCalendarStore.setState({ days: {} });
  useRecoveryStore.setState({ checkins: [], health: [], lastImportAt: undefined });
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

/** Registro de comidas: una fila por alimento o plato. Las estimaciones van marcadas. */
export function nutritionCsv(): string {
  const rows = ["fecha;comida;alimento;kcal;proteina_g;carbohidratos_g;grasa_g;aproximado"];
  const entries = [...useNutritionStore.getState().entries].sort((a, b) => a.day.localeCompare(b.day) || a.createdAt - b.createdAt);
  const num = (v: number) => String(Math.round(v * 10) / 10).replace(".", ",");
  for (const e of entries) {
    rows.push(
      [e.day, MEAL_SLOT_LABELS[e.meal], csvCell(e.name), Math.round(e.kcal), num(e.p), num(e.c), num(e.f), e.approximate ? "sí" : "no"].join(";"),
    );
  }
  return "\uFEFF" + rows.join("\n");
}

/** Recuperación: registro subjetivo y métricas de salud por día. */
export function recoveryCsv(): string {
  const { checkins, health } = useRecoveryStore.getState();
  const days = [...new Set([...checkins.map((c) => c.day), ...health.map((h) => h.day)])].sort();
  const rows = [
    "fecha;horas_dormidas;calidad_sueno;recuperacion;energia;fatiga;agujetas;estres;fc_reposo;hrv_ms;suenio_min;pasos;energia_activa_kcal;nota",
  ];
  for (const day of days) {
    const c = checkins.find((x) => x.day === day);
    const h = health.find((x) => x.day === day);
    rows.push(
      [
        day,
        c?.sleepHours,
        c?.sleepQuality,
        c?.recovery,
        c?.energy,
        c?.fatigue,
        c?.soreness,
        c?.stress,
        h?.restingHr,
        h?.hrv,
        h?.sleepMin,
        h?.steps,
        h?.activeKcal,
        c?.note,
      ]
        .map((v) => (typeof v === "number" ? String(v).replace(".", ",") : csvCell(v)))
        .join(";"),
    );
  }
  return "\uFEFF" + rows.join("\n");
}
