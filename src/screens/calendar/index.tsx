import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Button, IconButton } from "@/components/button";
import { Chip } from "@/components/chip";
import { NumberField, TextField } from "@/components/fields";
import { Group, Row, Section, Separator } from "@/components/group";
import { Screen } from "@/components/screen";
import { useCalendarDays, type CalendarDay } from "@/features/calendar/hooks";
import { calendarActions, useCalendarStore } from "@/features/calendar/store";
import type { PlanItem } from "@/features/calendar/types";
import { readiness } from "@/features/recovery/readiness";
import { useRecoveryStore } from "@/features/recovery/store";
import { useRoutinesStore } from "@/features/routines/store";
import { useSettingsStore } from "@/features/settings/store";
import { DAY_ACTIVITY_LABELS, type DayActivity } from "@/features/settings/types";
import { workoutSetCount } from "@/features/workouts/stats";
import { useStartWorkout } from "@/features/workouts/use-start-workout";
import { addDays, fromDayKey, startOfWeek, toDayKey } from "@/lib/dates";
import { WEEKDAYS_SHORT, formatDate, formatDuration, formatLongDate, formatNumber } from "@/lib/format";
import { useNow } from "@/lib/use-now";
import { colors, radius, spacing, type } from "@/theme";

const KINDS = Object.keys(DAY_ACTIVITY_LABELS) as DayActivity[];
const SHORT: Record<DayActivity, string> = {
  gimnasio: "Gym",
  futbol: "Fútbol",
  partido: "Partido",
  descanso: "Desc.",
  suave: "Suave",
  cardio: "Cardio",
};
const monthFmt = new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric" });

/** Calendario semanal y mensual: plan de cada día, cambios, actividades hechas y carga. */
export function CalendarScreen() {
  const now = useNow(60_000);
  const todayKey = toDayKey(now);
  const [view, setView] = useState<"mes" | "semana">("mes");
  const [anchor, setAnchor] = useState(() => toDayKey(now));
  const [selected, setSelected] = useState(todayKey);
  const getDay = useCalendarDays();

  const anchorDate = fromDayKey(anchor);
  const shift = (dir: -1 | 1) => {
    const d = new Date(anchorDate);
    if (view === "mes") d.setMonth(d.getMonth() + dir, 1);
    else d.setDate(d.getDate() + 7 * dir);
    setAnchor(toDayKey(d));
  };

  // Rejilla del mes: semanas completas de lunes a domingo.
  const monthStart = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), 1);
  const gridStart = startOfWeek(view === "mes" ? monthStart : anchorDate);
  const weeks = view === "mes" ? 6 : 1;
  const cells = Array.from({ length: weeks * 7 }, (_, i) => toDayKey(addDays(gridStart, i)));
  const title =
    view === "mes"
      ? capitalize(monthFmt.format(anchorDate))
      : `Semana del ${formatDate(gridStart)} al ${formatDate(addDays(gridStart, 6))}`;

  return (
    <Screen>
      <View style={styles.toolbar}>
        <View style={styles.chips}>
          <Chip label="Mes" selected={view === "mes"} onPress={() => setView("mes")} />
          <Chip label="Semana" selected={view === "semana"} onPress={() => setView("semana")} />
        </View>
        <Button
          label="Hoy"
          variant="ghost"
          onPress={() => {
            setAnchor(todayKey);
            setSelected(todayKey);
          }}
        />
      </View>

      <View style={styles.monthNav}>
        <IconButton icon="chevron-left" label="Anterior" onPress={() => shift(-1)} />
        <Text style={styles.monthTitle}>{title}</Text>
        <IconButton icon="chevron-right" label="Siguiente" onPress={() => shift(1)} />
      </View>

      <View>
        <View style={styles.weekHeader}>
          {WEEKDAYS_SHORT.map((d) => (
            <Text key={d} style={styles.weekHeaderText}>
              {d}
            </Text>
          ))}
        </View>
        <View style={styles.grid}>
          {cells.map((key) => {
            const info = getDay(key);
            const date = fromDayKey(key);
            const outside = view === "mes" && date.getMonth() !== anchorDate.getMonth();
            const main = info.items.find((i) => i.kind !== "descanso") ?? info.items[0];
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={`${formatLongDate(date)}: ${info.items.map((i) => DAY_ACTIVITY_LABELS[i.kind]).join(", ")}`}
                onPress={() => setSelected(key)}
                style={[
                  styles.cell,
                  view === "semana" && styles.cellWeek,
                  key === selected && styles.cellSelected,
                  outside && styles.cellOutside,
                ]}
              >
                <Text style={[styles.cellNumber, key === todayKey && styles.today]}>{date.getDate()}</Text>
                <View style={[styles.dot, info.active && styles.dotDone]} />
                {main ? (
                  <Text style={[styles.cellKind, main.kind === "descanso" && styles.cellRest]} numberOfLines={1}>
                    {SHORT[main.kind]}
                    {info.items.length > 1 ? "+" : ""}
                  </Text>
                ) : null}
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.legend}>Punto de color: día con actividad hecha. «+»: más de una actividad.</Text>
      </View>

      <DayPanel key={selected} info={getDay(selected)} isToday={selected === todayKey} />
    </Screen>
  );
}

function DayPanel({ info, isToday }: { info: CalendarDay; isToday: boolean }) {
  const router = useRouter();
  const schedule = useSettingsStore((s) => s.schedule);
  const routines = useRoutinesStore((s) => s.routines);
  const resetDay = useCalendarStore((s) => s.resetDay);
  const checkin = useRecoveryStore((s) => s.checkins.find((c) => c.day === info.day));
  const start = useStartWorkout();
  const actions = calendarActions(schedule);
  const [adding, setAdding] = useState(false);
  const [newKind, setNewKind] = useState<DayActivity>("futbol");
  const [newRoutine, setNewRoutine] = useState<string | undefined>(undefined);
  const [newNote, setNewNote] = useState("");
  const date = fromDayKey(info.day);
  const score = readiness(checkin);

  return (
    <Section title={isToday ? "Hoy" : formatLongDate(date)}>
      <Group>
        {info.items.map((item, i) => (
          <View key={item.id}>
            {i > 0 ? <Separator /> : null}
            <PlanRow
              item={item}
              day={info.day}
              gymDone={item.kind === "gimnasio" && info.workouts.length > 0}
              routineName={routines.find((r) => r.id === item.routineId)?.name}
              onStart={
                isToday && item.kind === "gimnasio"
                  ? () => start(routines.find((r) => r.id === item.routineId))
                  : undefined
              }
            />
          </View>
        ))}
      </Group>

      {info.workouts.length > 0 ? (
        <Group>
          {info.workouts.map((w, i) => (
            <View key={w.id}>
              {i > 0 ? <Separator /> : null}
              <Row
                icon="check"
                iconColor={colors.accent}
                label={w.name}
                detail={`Entrenamiento hecho: ${formatDuration(w.durationSec)}, ${workoutSetCount(w)} series${w.effort ? `, esfuerzo ${w.effort}/10` : ""}`}
                onPress={() => router.push({ pathname: "/history/[id]", params: { id: w.id } })}
              />
            </View>
          ))}
        </Group>
      ) : null}

      <Text style={styles.summary}>
        Carga estimada: {formatNumber(info.load)} (minutos × esfuerzo)
        {score != null ? `. Sensación general: ${score}/100` : ""}
        {info.custom ? ". Día cambiado respecto a tu semana habitual." : ""}
      </Text>

      {adding ? (
        <Group style={styles.form}>
          <View style={styles.chips}>
            {KINDS.map((k) => (
              <Chip key={k} label={DAY_ACTIVITY_LABELS[k]} selected={newKind === k} onPress={() => setNewKind(k)} />
            ))}
          </View>
          {newKind === "gimnasio" && routines.length > 0 ? (
            <View style={styles.chips}>
              {routines.map((r) => (
                <Chip key={r.id} label={r.name} selected={newRoutine === r.id} onPress={() => setNewRoutine(newRoutine === r.id ? undefined : r.id)} />
              ))}
            </View>
          ) : null}
          <TextField value={newNote} onChange={setNewNote} placeholder="Nota (rival, hora, ritmo…)" accessibilityLabel="Nota" />
          <View style={styles.row}>
            <Button label="Cancelar" variant="ghost" onPress={() => setAdding(false)} />
            <Button
              label="Añadir"
              onPress={() => {
                actions.add(info.day, {
                  kind: newKind,
                  ...(newKind === "gimnasio" && newRoutine ? { routineId: newRoutine } : {}),
                  ...(newNote.trim() ? { note: newNote.trim() } : {}),
                });
                setAdding(false);
                setNewNote("");
              }}
            />
          </View>
        </Group>
      ) : (
        <View style={styles.row}>
          <Button label="Añadir al día" icon="plus" variant="secondary" style={styles.flex} onPress={() => setAdding(true)} />
          {info.custom ? (
            <Button label="Volver a lo habitual" variant="ghost" onPress={() => resetDay(info.day)} />
          ) : null}
        </View>
      )}

      {isToday && !checkin ? (
        <Button label="Registrar cómo estás hoy" variant="ghost" icon="note" onPress={() => router.push("/recovery")} />
      ) : null}
    </Section>
  );
}

function PlanRow({
  item,
  day,
  gymDone,
  routineName,
  onStart,
}: {
  item: PlanItem;
  day: string;
  gymDone: boolean;
  routineName?: string;
  onStart?: () => void;
}) {
  const schedule = useSettingsStore((s) => s.schedule);
  const actions = calendarActions(schedule);
  const [mode, setMode] = useState<"none" | "done" | "move">("none");
  const [minutes, setMinutes] = useState<number | null>(item.done?.durationMin ?? (item.kind === "partido" ? 90 : 60));
  const [rpe, setRpe] = useState<number>(item.done?.rpe ?? 6);
  const done = !!item.done || gymDone;
  const label = `${DAY_ACTIVITY_LABELS[item.kind]}${routineName ? `: ${routineName}` : ""}`;
  const detail = [
    item.note,
    item.done ? `Hecho: ${item.done.durationMin} min, esfuerzo ${item.done.rpe}/10` : gymDone ? "Hecho (entrenamiento registrado)" : null,
  ]
    .filter(Boolean)
    .join(". ");

  if (item.kind === "descanso") {
    return <Row icon="calendar" iconColor={colors.textFaint} label="Descanso" detail={item.note} />;
  }

  return (
    <View>
      <Row
        icon={done ? "check" : "calendar"}
        iconColor={done ? colors.accent : colors.textMuted}
        label={label}
        detail={detail || undefined}
        right={
          <View style={styles.rowActions}>
            {onStart && !gymDone ? <IconButton icon="play" label="Empezar" color={colors.accent} onPress={onStart} /> : null}
            <IconButton icon="more" label="Opciones" onPress={() => setMode(mode === "none" ? "done" : "none")} />
          </View>
        }
      />
      {mode !== "none" ? (
        <View style={styles.inline}>
          <View style={styles.chips}>
            <Chip label={item.done ? "Editar hecho" : "Marcar hecho"} selected={mode === "done"} onPress={() => setMode("done")} />
            <Chip label="Mover a otro día" selected={mode === "move"} onPress={() => setMode("move")} />
            <Chip label="Quitar" onPress={() => actions.remove(day, item.id)} />
            {item.done ? <Chip label="Desmarcar" onPress={() => actions.markDone(day, item.id, undefined)} /> : null}
          </View>
          {mode === "done" ? (
            <>
              <View style={styles.minutesRow}>
                <Text style={styles.inlineLabel}>Minutos</Text>
                <NumberField accessibilityLabel="Minutos" value={minutes} onChange={setMinutes} style={styles.minutes} />
              </View>
              <Text style={styles.inlineLabel}>Esfuerzo percibido (1 muy suave, 10 máximo)</Text>
              <View style={styles.chips}>
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <Chip key={n} label={String(n)} selected={rpe === n} onPress={() => setRpe(n)} />
                ))}
              </View>
              <Button
                label="Guardar como hecho"
                onPress={() => {
                  actions.markDone(day, item.id, { durationMin: Math.max(1, minutes ?? 60), rpe });
                  setMode("none");
                }}
              />
            </>
          ) : null}
          {mode === "move" ? (
            <View style={styles.chips}>
              {Array.from({ length: 10 }, (_, i) => i - 3)
                .filter((d) => d !== 0)
                .map((d) => {
                  const target = toDayKey(addDays(fromDayKey(day), d));
                  return (
                    <Chip
                      key={target}
                      label={formatDate(fromDayKey(target))}
                      onPress={() => actions.move(day, item.id, target)}
                    />
                  );
                })}
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const styles = StyleSheet.create({
  toolbar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  monthNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: -spacing.md,
  },
  monthTitle: {
    ...type.headline,
    color: colors.text,
    flex: 1,
    textAlign: "center",
  },
  weekHeader: {
    flexDirection: "row",
    marginBottom: spacing.xs,
  },
  weekHeaderText: {
    ...type.caption,
    color: colors.textMuted,
    width: `${100 / 7}%`,
    textAlign: "center",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  cell: {
    width: `${100 / 7}%`,
    alignItems: "center",
    paddingVertical: spacing.xs,
    gap: spacing.xxs,
    borderRadius: radius.sm,
    minHeight: 58,
  },
  cellWeek: {
    minHeight: 72,
  },
  cellSelected: {
    backgroundColor: colors.surfacePressed,
  },
  cellOutside: {
    opacity: 0.35,
  },
  cellNumber: {
    ...type.metric,
    fontSize: 17,
    lineHeight: 20,
    color: colors.text,
  },
  today: {
    color: colors.accent,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "transparent",
  },
  dotDone: {
    backgroundColor: colors.accent,
  },
  cellKind: {
    ...type.caption,
    fontSize: 10,
    lineHeight: 12,
    color: colors.textMuted,
  },
  cellRest: {
    color: colors.textFaint,
  },
  legend: {
    ...type.caption,
    color: colors.textFaint,
    marginTop: spacing.xs,
  },
  summary: {
    ...type.footnote,
    color: colors.textMuted,
    paddingHorizontal: spacing.xs,
  },
  form: {
    padding: spacing.md,
    gap: spacing.md,
  },
  row: {
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "space-between",
  },
  flex: {
    flex: 1,
  },
  rowActions: {
    flexDirection: "row",
    marginRight: -spacing.sm,
  },
  inline: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  inlineLabel: {
    ...type.footnote,
    color: colors.textMuted,
  },
  minutesRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  minutes: {
    width: 90,
  },
});
