import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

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
import { DAY_MS, fromDayKey, startOfDay } from "@/lib/dates";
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

  if (history.length === 0 && weights.length === 0) {
    return (
      <Screen title="Progreso">
        <EmptyState
          title="Aquí verás tu evolución"
          body="Termina tu primer entrenamiento o registra tu peso y aparecerán tus estadísticas, récords y gráficas."
          action={<Button label="Registrar peso" icon="scale" onPress={() => router.push("/weight")} />}
        />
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

      <Section title="Series por músculo" footer="1 serie por músculo principal y 0,5 por secundario.">
        <Group style={styles.padded}>
          <MuscleBars data={setsByMuscle(current, lookup)} />
        </Group>
      </Section>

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
