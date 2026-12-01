import { StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/button";
import { Chip } from "@/components/chip";
import { TextField } from "@/components/fields";
import { Screen } from "@/components/screen";
import { useRoutinesStore } from "@/features/routines/store";
import { useSettingsStore } from "@/features/settings/store";
import { DAY_ACTIVITY_LABELS, type DayActivity } from "@/features/settings/types";
import { WEEKDAYS } from "@/lib/format";
import { colors, radius, spacing, type } from "@/theme";

const ACTIVITIES = Object.keys(DAY_ACTIVITY_LABELS) as DayActivity[];

/** Calendario habitual de la semana: actividad de cada día y rutina asignada. */
export function ScheduleEditor() {
  const schedule = useSettingsStore((s) => s.schedule);
  const updateDay = useSettingsStore((s) => s.updateScheduleDay);
  const resetSchedule = useSettingsStore((s) => s.resetSchedule);
  const routines = useRoutinesStore((s) => s.routines);

  return (
    <Screen>
      <Text style={styles.intro}>
        Tu semana tipo. El inicio usa este calendario para proponerte el próximo entrenamiento.
      </Text>
      {schedule.map((day, i) => (
        <View key={WEEKDAYS[i]} style={styles.card}>
          <Text style={styles.day}>{WEEKDAYS[i]}</Text>
          <View style={styles.chips}>
            {ACTIVITIES.map((a) => (
              <Chip
                key={a}
                label={DAY_ACTIVITY_LABELS[a]}
                selected={day.activity === a}
                onPress={() => updateDay(i, { activity: a })}
              />
            ))}
          </View>
          {day.activity === "gimnasio" ? (
            routines.length > 0 ? (
              <View style={styles.sub}>
                <Text style={styles.label}>Rutina</Text>
                <View style={styles.chips}>
                  <Chip label="Ninguna" selected={!day.routineId} onPress={() => updateDay(i, { routineId: undefined })} />
                  {routines.map((r) => (
                    <Chip key={r.id} label={r.name} selected={day.routineId === r.id} onPress={() => updateDay(i, { routineId: r.id })} />
                  ))}
                </View>
              </View>
            ) : (
              <Text style={styles.label}>Crea una rutina en Entrenar para asignarla a este día.</Text>
            )
          ) : null}
          <TextField
            value={day.note ?? ""}
            onChange={(note) => updateDay(i, { note })}
            placeholder="Nota (p. ej. por la noche)"
            accessibilityLabel={`Nota del ${WEEKDAYS[i].toLowerCase()}`}
          />
        </View>
      ))}
      <Button label="Restablecer mi semana inicial" variant="ghost" onPress={resetSchedule} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    ...type.subhead,
    color: colors.textMuted,
    paddingHorizontal: spacing.xs,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.md,
  },
  day: {
    ...type.headline,
    color: colors.text,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  sub: {
    gap: spacing.sm,
  },
  label: {
    ...type.footnote,
    color: colors.textMuted,
  },
});
