import type { HealthDay } from "@/features/recovery/types";

/**
 * Lee el archivo export.xml de Apple Salud (Salud → tu perfil → Exportar todos los datos de salud)
 * sin cargarlo entero en memoria: puede ocupar cientos de MB. Agrupa por día:
 * FC en reposo, FC media y HRV (media), pasos y energía activa (suma), y sueño con fases.
 * Si varias fuentes registran lo mismo (iPhone y la banda vía Zepp), se usa la que más registra
 * ese día para no contar dos veces.
 */
const TYPES = {
  HKQuantityTypeIdentifierRestingHeartRate: "restingHr",
  HKQuantityTypeIdentifierHeartRate: "avgHr",
  HKQuantityTypeIdentifierHeartRateVariabilitySDNN: "hrv",
  HKQuantityTypeIdentifierStepCount: "steps",
  HKQuantityTypeIdentifierActiveEnergyBurned: "activeKcal",
  HKCategoryTypeIdentifierSleepAnalysis: "sleep",
} as const;

type Avg = { sum: number; n: number };
type Acc = {
  restingHr: Avg;
  avgHr: Avg;
  hrv: Avg;
  /** Por fuente: se queda la mayor. */
  steps: Map<string, number>;
  activeKcal: Map<string, number>;
  sleep: Map<string, { deep: number; core: number; rem: number; asleep: number; awake: number; inBed: number }>;
};

const ATTR = /(\w+)="([^"]*)"/g;

function attrs(line: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of line.matchAll(ATTR)) out[m[1]] = m[2];
  return out;
}

/** "2026-11-30 23:40:00 +0100" → ms (respeta la zona). Safari exige el formato ISO "+01:00". */
function toMs(s: string): number {
  const m = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}) ([+-]\d{2})(\d{2})$/.exec(s.trim());
  return m ? Date.parse(`${m[1]}T${m[2]}${m[3]}:${m[4]}`) : Date.parse(s);
}

export async function importHealthExport(
  file: File,
  sinceDay: string,
  onProgress: (fraction: number) => void,
): Promise<HealthDay[]> {
  const days = new Map<string, Acc>();
  const acc = (day: string): Acc => {
    let a = days.get(day);
    if (!a) {
      a = {
        restingHr: { sum: 0, n: 0 },
        avgHr: { sum: 0, n: 0 },
        hrv: { sum: 0, n: 0 },
        steps: new Map(),
        activeKcal: new Map(),
        sleep: new Map(),
      };
      days.set(day, a);
    }
    return a;
  };

  const handle = (line: string) => {
    if (!line.includes("<Record ")) return;
    const typeMatch = /type="([^"]+)"/.exec(line);
    const kind = typeMatch ? TYPES[typeMatch[1] as keyof typeof TYPES] : undefined;
    if (!kind) return;
    const a = attrs(line);
    const end = a.endDate ?? a.startDate;
    if (!end) return;
    const day = end.slice(0, 10);
    if (day < sinceDay) return;
    const source = a.sourceName ?? "?";
    const d = acc(day);
    if (kind === "sleep") {
      const minutes = (toMs(a.endDate) - toMs(a.startDate)) / 60000;
      if (!(minutes > 0)) return;
      const s = d.sleep.get(source) ?? { deep: 0, core: 0, rem: 0, asleep: 0, awake: 0, inBed: 0 };
      const v = a.value ?? "";
      if (v.endsWith("AsleepDeep")) s.deep += minutes;
      else if (v.endsWith("AsleepCore")) s.core += minutes;
      else if (v.endsWith("AsleepREM")) s.rem += minutes;
      else if (v.endsWith("Awake")) s.awake += minutes;
      else if (v.endsWith("InBed")) s.inBed += minutes;
      else if (v.includes("Asleep")) s.asleep += minutes;
      d.sleep.set(source, s);
      return;
    }
    let value = Number(a.value);
    if (!Number.isFinite(value)) return;
    if (kind === "activeKcal") {
      if (a.unit === "kJ") value /= 4.184;
      d.activeKcal.set(source, (d.activeKcal.get(source) ?? 0) + value);
    } else if (kind === "steps") {
      d.steps.set(source, (d.steps.get(source) ?? 0) + value);
    } else {
      d[kind].sum += value;
      d[kind].n += 1;
    }
  };

  const reader = file.stream().pipeThrough(new TextDecoderStream()).getReader();
  let rest = "";
  let read = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    read += value.length;
    const text = rest + value;
    const lines = text.split("\n");
    rest = lines.pop() ?? "";
    for (const line of lines) handle(line);
    onProgress(Math.min(0.99, read / Math.max(1, file.size)));
  }
  if (rest) handle(rest);
  onProgress(1);

  const maxOf = (m: Map<string, number>) => (m.size ? Math.max(...m.values()) : undefined);
  const avg = (x: Avg) => (x.n ? Math.round((x.sum / x.n) * 10) / 10 : undefined);

  const result: HealthDay[] = [];
  for (const [day, d] of days) {
    // Sueño: la fuente con más tiempo realmente dormido (con fases si las tiene).
    // Solo si ninguna fuente registra sueño se usa el «tiempo en cama».
    let sleepMin: number | undefined;
    let sleepStages: HealthDay["sleepStages"];
    let best = 0;
    for (const s of d.sleep.values()) {
      const asleep = s.deep + s.core + s.rem + s.asleep;
      if (asleep > best) {
        best = asleep;
        sleepMin = Math.round(asleep);
        sleepStages =
          s.deep + s.core + s.rem > 0
            ? { deep: Math.round(s.deep), core: Math.round(s.core), rem: Math.round(s.rem), awake: Math.round(s.awake) }
            : undefined;
      }
    }
    if (sleepMin == null) {
      const inBed = Math.max(0, ...[...d.sleep.values()].map((s) => s.inBed));
      if (inBed > 0) sleepMin = Math.round(inBed);
    }
    const steps = maxOf(d.steps);
    const kcal = maxOf(d.activeKcal);
    const entry: HealthDay = {
      day,
      source: "apple-salud",
      ...(avg(d.restingHr) != null ? { restingHr: avg(d.restingHr) } : {}),
      ...(avg(d.avgHr) != null ? { avgHr: Math.round(avg(d.avgHr) as number) } : {}),
      ...(avg(d.hrv) != null ? { hrv: avg(d.hrv) } : {}),
      ...(steps != null ? { steps: Math.round(steps) } : {}),
      ...(kcal != null ? { activeKcal: Math.round(kcal) } : {}),
      ...(sleepMin != null ? { sleepMin } : {}),
      ...(sleepStages ? { sleepStages } : {}),
    };
    if (Object.keys(entry).length > 2) result.push(entry);
  }
  return result.sort((a, b) => a.day.localeCompare(b.day));
}
