import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { ActiveWorkoutBanner } from "@/components/active-workout-banner";
import { Button } from "@/components/button";
import { Group, Row, Section } from "@/components/group";
import { LaneMark } from "@/components/lane-mark";
import { LineChart } from "@/components/line-chart";
import { Screen } from "@/components/screen";
import { Stat } from "@/components/stat";
import { GoalBar } from "@/components/goal-bar";
import { useBodyStore } from "@/features/body/store";
import { useCalendarDays } from "@/features/calendar/hooks";
import { readiness, readinessLabel } from "@/features/recovery/readiness";
import { useRecoveryStore } from "@/features/recovery/store";
import { useDaySummary, useProteinTarget } from "@/features/nutrition/hooks";
import { useActiveProgram } from "@/features/programs/use-active-program";
import { useRoutinesStore } from "@/features/routines/store";
import { useSettingsStore } from "@/features/settings/store";
import { DAY_ACTIVITY_LABELS } from "@/features/settings/types";
import { workoutSetCount, workoutVolume, workoutsBetween } from "@/features/workouts/stats";
import { useWorkoutsStore } from "@/features/workouts/store";
import { useStartWorkout } from "@/features/workouts/use-start-workout";
import { useNow } from "@/lib/use-now";
import { DAY_MS, addDays, fromDayKey, sameDay, startOfWeek, toDayKey } from "@/lib/dates";
import {
  WEEKDAYS_SHORT,
  formatDate,
  formatDuration,
  formatLongDate,
  formatNumber,
  formatVolume,
  formatWeekday,
} from "@/lib/format";
import { colors, radius, spacing, type } from "@/theme";

const ACTIVITY_SHORT = {
  gimnasio: "Gym",
  futbol: "Fútbol",
  partido: "Partido",
  descanso: "Desc.",
  suave: "Suave",
  cardio: "Cardio",
} as const;

export function Dashboard() {
  const router = useRouter();
  const history = useWorkoutsStore((s) => s.history);
  const active = useWorkoutsStore((s) => s.active);
  const routines = useRoutinesStore((s) => s.routines);
  const goalWeight = useSettingsStore((s) => s.profile.goalWeightKg);
  const weights = useBodyStore((s) => s.weights);
  const start = useStartWorkout();

  const today = useNow(60_000);
  const weekStart = startOfWeek(today);
  const weekWorkouts = workoutsBetween(history, weekStart.getTime(), weekStart.getTime() + 7 * DAY_MS);
  const weekSeconds = weekWorkouts.reduce((s, w) => s + w.durationSec, 0);
  const weekSets = weekWorkouts.reduce((s, w) => s + workoutSetCount(w), 0);
  const weekVolume = weekWorkouts.reduce((s, w) => s + workoutVolume(w), 0);

  const program = useActiveProgram();
  const todayNutrition = useDaySummary(toDayKey(today));
  const proteinGoal = useProteinTarget();
  const getDay = useCalendarDays();
  const todayInfo = getDay(toDayKey(today));
  // Próximo día con gimnasio pendiente según el calendario real (con los cambios de cada día).
  let next: { date: Date; offset: number; routineId?: string } | null = null;
  for (let offset = 0; offset < 14 && !next; offset++) {
    const date = addDays(today, offset);
    const info = getDay(toDayKey(date));
    const gym = info.items.find((i) => i.kind === "gimnasio" && !i.done);
    if (gym && !(offset === 0 && info.workouts.length > 0)) next = { date, offset, routineId: gym.routineId };
  }
  const nextRoutine = next?.routineId ? routines.find((r) => r.id === next.routineId) : undefined;
  const todayMain = todayInfo.items.find((i) => i.kind !== "descanso") ?? todayInfo.items[0];
  const todayPlan = { activity: todayMain?.kind ?? "descanso", note: todayMain?.note };
  const todayCheckin = useRecoveryStore((s) => s.checkins.find((c) => c.day === toDayKey(today)));
  const todayReadiness = readiness(todayCheckin);
  const last = history[0];

  const currentWeight = weights[weights.length - 1];
  const monthAgo = [...weights].reverse().find((w) => fromDayKey(w.day).getTime() <= today - 30 * DAY_MS);
  const recentWeights = weights.filter((w) => fromDayKey(w.day).getTime() >= today - 90 * DAY_MS);

  return (
    <Screen title="Hoy" subtitle={formatLongDate(today)} headerRight={<LaneMark size={40} />}>
      {active ? (
        <ActiveWorkoutBanner />
      ) : program ? (
        <Group style={styles.nextCard}>
          <Text style={[styles.cardKicker, program.deload && styles.deload]}>
            {program.program.name}, semana {program.week} de {program.program.weeks}
            {program.deload ? ", descarga" : ""}
          </Text>
          <Text style={styles.cardTitle}>
            {program.next ? program.next.name : program.week >= program.program.weeks ? "Programa completado" : "Semana completada"}
          </Text>
          <Text style={styles.cardBody}>
            {program.done.size} de {program.program.routineIds.length} sesiones hechas esta semana
            {program.deload ? ". Semana de descarga: menos series y menos peso" : ""}. Hoy:{" "}
            {DAY_ACTIVITY_LABELS[todayPlan.activity].toLowerCase()}.
          </Text>
          <View style={styles.cardActions}>
            {program.next ? (
              <Button
                label={`Empezar ${program.next.name}`}
                icon="play"
                size="lg"
                onPress={() => program.next && start(program.next, program.options)}
              />
            ) : (
              <Button
                label="Ver programa"
                variant="secondary"
                onPress={() => router.push({ pathname: "/programs/[id]", params: { id: program.program.id } })}
              />
            )}
          </View>
        </Group>
      ) : (
        <Group style={styles.nextCard}>
          <Text style={styles.cardKicker}>
            {next?.offset === 0
              ? "Hoy toca gimnasio"
              : next
                ? `Próximo gimnasio: ${formatWeekday(next.date).toLowerCase()}`
                : `Hoy: ${DAY_ACTIVITY_LABELS[todayPlan.activity].toLowerCase()}`}
          </Text>
          <Text style={styles.cardTitle}>{nextRoutine?.name ?? "Sin rutina asignada"}</Text>
          {next && next.offset > 0 ? (
            <Text style={styles.cardBody}>
              Hoy: {DAY_ACTIVITY_LABELS[todayPlan.activity].toLowerCase()}
              {todayPlan.note ? ` (${todayPlan.note.toLowerCase()})` : ""}.
            </Text>
          ) : null}
          {!nextRoutine ? (
            <Text style={styles.cardBody}>Asigna una rutina a tus días de gimnasio en Ajustes, Calendario semanal.</Text>
          ) : null}
          <View style={styles.cardActions}>
            <Button
              label={nextRoutine ? `Empezar ${nextRoutine.name}` : "Empezar entrenamiento"}
              icon="play"
              size="lg"
              onPress={() => start(nextRoutine)}
            />
          </View>
        </Group>
      )}

      <Section
        title="Esta semana"
        action={<Button label="Calendario" variant="ghost" icon="calendar" onPress={() => router.push("/calendar")} />}
      >
        <Group style={styles.padded}>
          <View style={styles.week}>
            {Array.from({ length: 7 }, (_, i) => {
              const date = addDays(weekStart, i);
              const info = getDay(toDayKey(date));
              const main = info.items.find((x) => x.kind !== "descanso") ?? info.items[0];
              const day = { activity: main?.kind ?? "descanso" };
              const trained = info.active;
              const isToday = sameDay(date, today);
              return (
                <View key={i} style={[styles.day, isToday && styles.today]}>
                  <Text style={[styles.dayLetter, isToday && styles.todayText]}>{WEEKDAYS_SHORT[i]}</Text>
                  <View style={[styles.dot, trained && styles.dotDone]} />
                  <Text style={[styles.dayActivity, isToday && styles.todayText]} numberOfLines={1}>
                    {ACTIVITY_SHORT[day.activity]}
                  </Text>
                </View>
              );
            })}
          </View>
          <View style={styles.stats}>
            <Stat label="Entrenamientos" value={String(weekWorkouts.length)} />
            <Stat label="Tiempo" value={formatNumber(weekSeconds / 3600)} unit="h" />
            <Stat label="Series" value={String(weekSets)} />
          </View>
          <Text style={styles.footnote}>Volumen levantado: {formatVolume(weekVolume)}</Text>
        </Group>
      </Section>

      <Section
        title="Recuperación"
        action={<Button label={todayCheckin ? "Ver" : "Anotar"} variant="ghost" icon={todayCheckin ? undefined : "plus"} onPress={() => router.push("/recovery")} />}
      >
        <Group style={styles.padded}>
          <Text style={styles.footnote}>
            {todayReadiness != null
              ? `Sensación general de hoy: ${todayReadiness}/100 (${readinessLabel(todayReadiness).toLowerCase()}). Carga de hoy: ${formatNumber(todayInfo.load)}.`
              : "¿Cómo has dormido y cómo te sientes? Regístralo en 20 segundos para ver tu recuperación frente a la carga."}
          </Text>
        </Group>
      </Section>

      <Section
        title="Nutrición de hoy"
        action={<Button label="Añadir" variant="ghost" icon="plus" onPress={() => router.push("/nutrition/add")} />}
      >
        <Group style={styles.padded}>
          <GoalBar label="Proteína" value={todayNutrition.totals.p} goal={proteinGoal} unit="g" strong />
          <Text style={styles.footnote}>
            {todayNutrition.entries.length === 0
              ? "Nada apuntado hoy. Puedes usar platos aproximados o tus comidas guardadas."
              : `${todayNutrition.approximate ? "≈ " : ""}${formatNumber(Math.round(todayNutrition.totals.kcal))} kcal en ${todayNutrition.entries.length} ${todayNutrition.entries.length === 1 ? "registro" : "registros"}.`}
          </Text>
        </Group>
        <Group>
          <Row label="Ver el día" onPress={() => router.push("/nutrition")} />
        </Group>
      </Section>

      <Section
        title="Peso corporal"
        action={<Button label="Registrar" variant="ghost" icon="plus" onPress={() => router.push("/weight")} />}
      >
        <Group style={styles.padded}>
          {currentWeight ? (
            <>
              <View style={styles.stats}>
                <Stat label="Actual" value={formatNumber(currentWeight.kg)} unit="kg" />
                <Stat
                  label="Últimos 30 días"
                  value={
                    monthAgo
                      ? `${currentWeight.kg - monthAgo.kg > 0 ? "+" : ""}${formatNumber(currentWeight.kg - monthAgo.kg)}`
                      : "–"
                  }
                  unit={monthAgo ? "kg" : undefined}
                />
                <Stat label="Objetivo" value={goalWeight ? formatNumber(goalWeight) : "–"} unit={goalWeight ? "kg" : undefined} />
              </View>
              {recentWeights.length > 1 ? (
                <LineChart
                  height={110}
                  points={recentWeights.map((w) => ({ x: fromDayKey(w.day).getTime(), y: w.kg }))}
                  formatValue={(v) => `${formatNumber(v)} kg`}
                  reference={goalWeight ? { value: goalWeight, label: "Objetivo" } : undefined}
                />
              ) : null}
            </>
          ) : (
            <Text style={styles.cardBody}>
              Registra tu peso para ver tu evolución. Puedes fijar un peso objetivo en Ajustes.
            </Text>
          )}
        </Group>
      </Section>

      {last ? (
        <Section title="Último entrenamiento">
          <Group>
            <Row
              label={last.name}
              detail={`${formatDate(last.startedAt)}, ${formatDuration(last.durationSec)}, ${workoutSetCount(last)} series, ${formatVolume(workoutVolume(last))}${
                last.records.length ? `, ${last.records.length === 1 ? "1 récord" : `${last.records.length} récords`}` : ""
              }`}
              onPress={() => router.push({ pathname: "/history/[id]", params: { id: last.id } })}
            />
          </Group>
        </Section>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  nextCard: {
    padding: spacing.lg,
    gap: spacing.sm,
    borderRadius: radius.lg,
  },
  cardKicker: {
    ...type.subheadStrong,
    color: colors.accent,
  },
  deload: {
    color: colors.live,
  },
  cardTitle: {
    ...type.title,
    color: colors.text,
  },
  cardBody: {
    ...type.subhead,
    color: colors.textMuted,
  },
  cardActions: {
    marginTop: spacing.sm,
  },
  padded: {
    padding: spacing.md,
    gap: spacing.lg,
  },
  week: {
    flexDirection: "row",
    gap: spacing.xs,
  },
  day: {
    flex: 1,
    alignItems: "center",
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
  },
  today: {
    backgroundColor: colors.surfacePressed,
  },
  dayLetter: {
    ...type.metric,
    fontSize: 18,
    color: colors.textMuted,
  },
  todayText: {
    color: colors.text,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.separator,
  },
  dotDone: {
    backgroundColor: colors.accent,
  },
  dayActivity: {
    ...type.caption,
    fontSize: 10,
    color: colors.textMuted,
  },
  stats: {
    flexDirection: "row",
    gap: spacing.md,
  },
  footnote: {
    ...type.footnote,
    color: colors.textMuted,
  },
});
