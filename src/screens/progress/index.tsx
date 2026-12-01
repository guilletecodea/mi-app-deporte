import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { BarChart } from "@/components/bar-chart";
import { BodyMap } from "@/components/body-map";
import { Button } from "@/components/button";
import { ChipRow } from "@/components/chip";
import { EmptyState } from "@/components/empty-state";
import { Group, Row, Section, Separator } from "@/components/group";
import { LineChart } from "@/components/line-chart";
import { MuscleBars } from "@/components/muscle-bars";
import { Screen } from "@/components/screen";
import { Stat } from "@/components/stat";
import { useBodyStore } from "@/features/body/store";
import { useExerciseLookup } from "@/features/exercises/store";
import { MUSCLES, MUSCLE_LABELS, type Muscle } from "@/features/exercises/types";
import { useSettingsStore } from "@/features/settings/store";
import {
  allTimeBests,
  exerciseSessions,
  setsByMuscle,
  workoutSetCount,
  workoutVolume,
  workoutsBetween,
} from "@/features/workouts/stats";
import { useWorkoutsStore } from "@/features/workouts/store";
import { DAY_MS, fromDayKey, startOfDay, startOfWeek } from "@/lib/dates";
import { useNow } from "@/lib/use-now";
import { formatKg, formatNumber, formatVolume } from "@/lib/format";
import { colors, spacing, type } from "@/theme";

type Period = "semana" | "mes" | "3meses" | "6meses" | "año";
const PERIODS: readonly Period[] = ["semana", "mes", "3meses", "6meses", "año"];
const PERIOD_LABELS: Record<Period, string> = {
  semana: "7 días",
  mes: "30 días",
  "3meses": "3 meses",
  "6meses": "6 meses",
  año: "1 año",
};
const PERIOD_DAYS: Record<Period, number> = { semana: 7, mes: 30, "3meses": 91, "6meses": 182, año: 365 };

export function Progress() {
  const router = useRouter();
  const history = useWorkoutsStore((s) => s.history);
  const weights = useBodyStore((s) => s.weights);
  const goalWeight = useSettingsStore((s) => s.profile.goalWeightKg);
  const lookup = useExerciseLookup();
  const [period, setPeriod] = useState<Period>("mes");
  const [muscle, setMuscle] = useState<Muscle | null>(null);

  const now = useNow(60_000);
  const today = startOfDay(now).getTime() + DAY_MS;
  const days = PERIOD_DAYS[period];
  const from = today - days * DAY_MS;
  const current = workoutsBetween(history, from, today);
  const previous = workoutsBetween(history, from - days * DAY_MS, from);

  const totals = (list: typeof history) => ({
    count: list.length,
    sets: list.reduce((s, w) => s + workoutSetCount(w), 0),
    volume: list.reduce((s, w) => s + workoutVolume(w), 0),
    hours: list.reduce((s, w) => s + w.durationSec, 0) / 3600,
  });
  const cur = totals(current);
  const before = totals(previous);
  const perWeek = cur.count / (days / 7);

  const exercises = useMemo(() => {
    const ids = [...new Set(history.flatMap((w) => w.exercises.map((e) => e.exerciseId)))];
    return ids
      .map((id) => {
        const sessions = exerciseSessions(history, id);
        return { id, sessions: sessions.length, bests: allTimeBests(sessions), last: sessions[0]?.date ?? 0 };
      })
      .filter((e) => e.sessions > 0)
      .sort((a, b) => b.last - a.last);
  }, [history]);

  const periodWeights = weights.filter((w) => fromDayKey(w.day).getTime() >= from);
  const muscleSets = setsByMuscle(current, lookup);

  // Evolución semanal (8 semanas) de las series del músculo elegido (o del más trabajado).
  const thisWeek = startOfWeek(now).getTime();
  const weekly = Array.from({ length: 8 }, (_, i) => {
    const start = thisWeek - (7 - i) * 7 * DAY_MS;
    return { start, sets: setsByMuscle(workoutsBetween(history, start, start + 7 * DAY_MS), lookup) };
  });
  const eightWeeks = setsByMuscle(workoutsBetween(history, weekly[0].start, today), lookup);
  const topMuscle =
    (Object.entries(eightWeeks) as [Muscle, number][]).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "pecho";
  const shownMuscle = muscle ?? topMuscle;

  const bodyLinks = (
    <Section title="Cuerpo y rendimiento">
      <Group>
        <Row icon="scale" label="Peso corporal" onPress={() => router.push("/weight")} />
        <Separator />
        <Row icon="edit" label="Medidas corporales" detail="Pecho, cintura, brazos, muslo…" onPress={() => router.push("/measurements")} />
        <Separator />
        <Row icon="video" label="Fotos de progreso" detail="Frontal, lateral y espalda" onPress={() => router.push("/photos")} />
        <Separator />
        <Row icon="flag" label="Marcas físicas" detail="Dominadas, saltos, carrera…" onPress={() => router.push("/performance")} />
        <Separator />
        <Row icon="trophy" label="Récords personales" onPress={() => router.push("/records")} />
        <Separator />
        <Row icon="note" label="Nutrición" detail="Calorías, proteína y medias semanales" onPress={() => router.push("/nutrition")} />
        <Separator />
        <Row icon="history" label="Recuperación" detail="Sueño, sensaciones, FC, HRV y carga" onPress={() => router.push("/recovery")} />
        <Separator />
        <Row icon="calendar" label="Calendario" detail="Mes y semana, actividades hechas" onPress={() => router.push("/calendar")} />
      </Group>
    </Section>
  );

  if (history.length === 0 && weights.length === 0) {
    return (
      <Screen title="Progreso">
        <EmptyState
          title="Aquí verás tu evolución"
          body="Termina tu primer entrenamiento o registra tu peso y aparecerán tus estadísticas, récords y gráficas."
        />
        {bodyLinks}
      </Screen>
    );
  }

  return (
    <Screen title="Progreso">
      <ChipRow bleed options={PERIODS} value={period} onChange={(p) => p && setPeriod(p)} labels={PERIOD_LABELS} />

      <Section title="Entrenamiento" footer={`Comparado con los ${PERIOD_LABELS[period]} anteriores: ${compare(cur.count, before.count, "entrenamientos")}, ${compare(Math.round(cur.volume), Math.round(before.volume), "kg de volumen")}.`}>
        <Group style={styles.padded}>
          <View style={styles.stats}>
            <Stat label="Entrenamientos" value={String(cur.count)} />
            <Stat label="Por semana" value={formatNumber(perWeek)} />
            <Stat label="Horas" value={formatNumber(cur.hours)} />
          </View>
          <View style={styles.stats}>
            <Stat label="Series efectivas" value={String(cur.sets)} />
            <Stat label="Volumen" value={formatVolume(cur.volume)} tone="accent" />
          </View>
        </Group>
      </Section>

      <Section title="Mapa muscular" footer="Series efectivas del periodo: 1 por músculo principal y 0,5 por secundario.">
        <Group style={styles.padded}>
          <BodyMap data={muscleSets} />
          <MuscleBars data={muscleSets} />
        </Group>
      </Section>

      {history.length > 0 ? (
        <Section title="Series por semana" footer="Últimas 8 semanas. La barra de color es la semana actual.">
          <ChipRow bleed options={MUSCLES} value={shownMuscle} onChange={(m) => setMuscle(m)} labels={MUSCLE_LABELS} />
          <Group style={styles.padded}>
            <BarChart
              bars={weekly.map((w, i) => ({
                label: i === weekly.length - 1 ? "Esta" : `${new Date(w.start).getDate()}/${new Date(w.start).getMonth() + 1}`,
                value: Math.round((w.sets[shownMuscle] ?? 0) * 10) / 10,
              }))}
            />
          </Group>
        </Section>
      ) : null}

      {bodyLinks}

      <Section
        title="Peso corporal"
        action={<Button label="Registrar" variant="ghost" icon="plus" onPress={() => router.push("/weight")} />}
      >
        <Group style={styles.padded}>
          {periodWeights.length > 1 ? (
            <LineChart
              points={periodWeights.map((w) => ({ x: fromDayKey(w.day).getTime(), y: w.kg }))}
              formatValue={(v) => `${formatNumber(v)} kg`}
              reference={goalWeight ? { value: goalWeight, label: "Objetivo" } : undefined}
            />
          ) : (
            <Text style={styles.muted}>
              {weights.length === 0
                ? "Todavía no has registrado tu peso."
                : "Registra el peso al menos dos días en este periodo para ver la gráfica."}
            </Text>
          )}
        </Group>
      </Section>

      {exercises.length > 0 ? (
        <Section title="Tus ejercicios" footer="1RM estimado con la fórmula de Epley: es una estimación, no una medición.">
          <Group>
            {exercises.map((e, i) => (
              <View key={e.id}>
                {i > 0 ? <Separator /> : null}
                <Row
                  label={lookup(e.id).name}
                  detail={`${e.sessions} ${e.sessions === 1 ? "sesión" : "sesiones"}, máx. ${formatKg(e.bests.maxWeight)}`}
                  value={e.bests.bestE1RM > 0 ? formatNumber(Math.round(e.bests.bestE1RM)) : undefined}
                  onPress={() => router.push({ pathname: "/exercises/[id]", params: { id: e.id } })}
                />
              </View>
            ))}
          </Group>
        </Section>
      ) : null}

      {history.length > 0 ? (
        <Button label="Ver historial completo" variant="secondary" icon="history" onPress={() => router.push("/history")} />
      ) : null}
    </Screen>
  );
}

function compare(now: number, before: number, unit: string): string {
  const diff = now - before;
  if (diff === 0) return `mismos ${unit}`;
  return `${diff > 0 ? "+" : "−"}${formatNumber(Math.abs(diff), 0)} ${unit}`;
}

const styles = StyleSheet.create({
  padded: {
    padding: spacing.md,
    gap: spacing.lg,
  },
  stats: {
    flexDirection: "row",
    gap: spacing.md,
  },
  muted: {
    ...type.subhead,
    color: colors.textMuted,
  },
});
