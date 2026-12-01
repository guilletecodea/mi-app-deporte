import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { BarChart } from "@/components/bar-chart";
import { Button, IconButton } from "@/components/button";
import { LabeledNumber, TextField } from "@/components/fields";
import { Group, Row, Section, Separator } from "@/components/group";
import { LineChart } from "@/components/line-chart";
import { ScalePicker } from "@/components/scale-picker";
import { Screen } from "@/components/screen";
import { Stat } from "@/components/stat";
import { useCalendarDays } from "@/features/calendar/hooks";
import { readiness, readinessLabel } from "@/features/recovery/readiness";
import { useRecoveryStore } from "@/features/recovery/store";
import { CHECKIN_LABELS, CHECKIN_SCALES, SCALE_HINTS, type CheckinScale, type HealthDay } from "@/features/recovery/types";
import { addDays, fromDayKey, startOfWeek, toDayKey } from "@/lib/dates";
import { WEEKDAYS_SHORT, formatDate, formatLongDate, formatNumber } from "@/lib/format";
import { notify } from "@/lib/confirm";
import { useNow } from "@/lib/use-now";
import { colors, spacing, type } from "@/theme";

type Draft = { sleepHours: number | null; note: string } & Partial<Record<CheckinScale, number>>;

const fmtSleep = (min: number) => `${Math.floor(min / 60)} h ${String(Math.round(min % 60)).padStart(2, "0")} min`;

/** Recuperación: registro diario subjetivo, métricas de salud y tendencias frente a la carga. */
export function Recovery() {
  const router = useRouter();
  const now = useNow(60_000);
  const todayKey = toDayKey(now);
  const [day, setDay] = useState(todayKey);
  const checkins = useRecoveryStore((s) => s.checkins);
  const health = useRecoveryStore((s) => s.health);
  const { saveCheckin, saveHealthDay } = useRecoveryStore.getState();
  const getDay = useCalendarDays();
  const existing = checkins.find((c) => c.day === day);
  const [draft, setDraft] = useState<Draft>(() => ({ sleepHours: existing?.sleepHours ?? null, note: existing?.note ?? "", ...pickScales(existing) }));
  const [editing, setEditing] = useState(!existing);
  const [manual, setManual] = useState(false);
  const metrics = health.find((h) => h.day === day);

  const changeDay = (delta: number) => {
    const next = toDayKey(addDays(fromDayKey(day), delta));
    const c = checkins.find((x) => x.day === next);
    setDay(next);
    setDraft({ sleepHours: c?.sleepHours ?? null, note: c?.note ?? "", ...pickScales(c) });
    setEditing(!c);
  };

  const save = () => {
    const scales = pickScales(draft);
    if (Object.keys(scales).length === 0 && draft.sleepHours == null) {
      notify("Registro vacío", "Valora al menos una escala o las horas dormidas.");
      return;
    }
    saveCheckin(day, { ...scales, sleepHours: draft.sleepHours ?? undefined, note: draft.note.trim() || undefined });
    setEditing(false);
  };

  // Últimos 14 días: sensación general y carga.
  const last14 = Array.from({ length: 14 }, (_, i) => toDayKey(addDays(fromDayKey(todayKey), i - 13)));
  const readinessPoints = last14
    .map((d) => ({ d, r: readiness(checkins.find((c) => c.day === d)) }))
    .filter((x) => x.r != null)
    .map((x) => ({ x: fromDayKey(x.d).getTime(), y: x.r as number }));
  const loadBars = last14.map((d) => ({ label: WEEKDAYS_SHORT[(fromDayKey(d).getDay() + 6) % 7], value: getDay(d).load }));

  // Semanas: carga total frente a sensación media (últimas 4).
  const thisWeek = startOfWeek(now);
  const weeks = Array.from({ length: 4 }, (_, i) => {
    const start = addDays(thisWeek, (i - 3) * 7);
    const keys = Array.from({ length: 7 }, (_, j) => toDayKey(addDays(start, j)));
    const load = keys.reduce((s, k) => s + getDay(k).load, 0);
    const rs = keys.map((k) => readiness(checkins.find((c) => c.day === k))).filter((r): r is number => r != null);
    return { start, load, readiness: rs.length ? Math.round(rs.reduce((a, b) => a + b, 0) / rs.length) : null };
  });

  const series = (key: "restingHr" | "hrv" | "sleepMin") =>
    health.filter((h) => h[key] != null && h.day >= last30(todayKey)).map((h) => ({ x: fromDayKey(h.day).getTime(), y: h[key] as number }));

  const score = readiness(existing);

  return (
    <Screen>
      <View style={styles.dayNav}>
        <IconButton icon="chevron-left" label="Día anterior" onPress={() => changeDay(-1)} />
        <Text style={styles.dayText}>{day === todayKey ? "Hoy" : formatLongDate(fromDayKey(day))}</Text>
        <IconButton icon="chevron-right" label="Día siguiente" disabled={day === todayKey} onPress={() => changeDay(1)} />
      </View>

      <Section title="Cómo estás" footer="Tu valoración personal. No es una medición ni un diagnóstico médico.">
        {editing ? (
          <Group style={styles.form}>
            <View style={styles.row}>
              <LabeledNumber
                label="Horas dormidas"
                suffix="h"
                decimal
                accessibilityLabel="Horas dormidas"
                value={draft.sleepHours}
                onChange={(v) => setDraft((d) => ({ ...d, sleepHours: v }))}
              />
              <View style={styles.flex} />
            </View>
            {CHECKIN_SCALES.map((k) => (
              <ScalePicker
                key={k}
                label={CHECKIN_LABELS[k]}
                hints={SCALE_HINTS[k]}
                value={draft[k]}
                onChange={(v) => setDraft((d) => ({ ...d, [k]: v }))}
              />
            ))}
            <TextField value={draft.note} onChange={(note) => setDraft((d) => ({ ...d, note }))} placeholder="Nota (molestias, viaje, partido…)" accessibilityLabel="Nota" />
            <Button label="Guardar" size="lg" onPress={save} />
          </Group>
        ) : existing ? (
          <Group style={styles.form}>
            <View style={styles.row}>
              <Stat label="Sensación general" value={score != null ? String(score) : "–"} unit={score != null ? `/100, ${readinessLabel(score).toLowerCase()}` : undefined} tone="accent" />
              {existing.sleepHours != null ? <Stat label="Horas dormidas" value={formatNumber(existing.sleepHours)} unit="h" /> : null}
            </View>
            <Text style={styles.hint}>
              {CHECKIN_SCALES.filter((k) => existing[k] != null)
                .map((k) => `${CHECKIN_LABELS[k]} ${existing[k]}/5`)
                .join(", ")}
              {existing.note ? `. ${existing.note}` : ""}
            </Text>
            <Button label="Editar" variant="secondary" onPress={() => setEditing(true)} />
          </Group>
        ) : null}
      </Section>

      <Section
        title="Métricas"
        footer="De Apple Salud (tu banda vía Zepp) o apuntadas a mano. Las fases de sueño y la HRV son estimaciones del dispositivo."
        action={<Button label="Importar" variant="ghost" icon="import" onPress={() => router.push("/recovery/import")} />}
      >
        {metrics ? <MetricsView m={metrics} /> : <Text style={styles.hint}>Sin métricas para este día.</Text>}
        {manual ? (
          <ManualMetrics
            day={day}
            initial={metrics}
            onSave={(entry) => {
              saveHealthDay(entry);
              setManual(false);
            }}
          />
        ) : (
          <Button label={metrics ? "Editar a mano" : "Apuntar a mano"} variant="ghost" icon="edit" onPress={() => setManual(true)} />
        )}
      </Section>

      <Section title="Recuperación frente a carga" footer="Carga = minutos × esfuerzo (1–10) de gimnasio y actividades hechas. Sirve para comparar, no es una medida fisiológica.">
        <Group style={styles.form}>
          <Text style={styles.chartTitle}>Carga diaria, últimos 14 días</Text>
          <BarChart bars={loadBars} />
          {readinessPoints.length > 1 ? (
            <>
              <Text style={styles.chartTitle}>Sensación general (0–100)</Text>
              <LineChart points={readinessPoints} formatValue={(v) => String(Math.round(v))} height={120} />
            </>
          ) : (
            <Text style={styles.hint}>Registra cómo estás varios días para ver la tendencia.</Text>
          )}
        </Group>
        <Group>
          {weeks.map((w, i) => (
            <View key={i}>
              {i > 0 ? <Separator /> : null}
              <Row
                label={`Semana del ${formatDate(w.start)}`}
                detail={w.readiness != null ? `Sensación media ${w.readiness}/100` : "Sin registros de sensación"}
                value={formatNumber(w.load)}
              />
            </View>
          ))}
        </Group>
      </Section>

      {series("restingHr").length > 1 || series("hrv").length > 1 || series("sleepMin").length > 1 ? (
        <Section title="Tendencias (30 días)">
          <Group style={styles.form}>
            {series("sleepMin").length > 1 ? (
              <>
                <Text style={styles.chartTitle}>Sueño</Text>
                <LineChart points={series("sleepMin")} formatValue={fmtSleep} height={110} />
              </>
            ) : null}
            {series("restingHr").length > 1 ? (
              <>
                <Text style={styles.chartTitle}>FC en reposo (ppm)</Text>
                <LineChart points={series("restingHr")} formatValue={(v) => `${Math.round(v)} ppm`} height={110} />
              </>
            ) : null}
            {series("hrv").length > 1 ? (
              <>
                <Text style={styles.chartTitle}>HRV (ms)</Text>
                <LineChart points={series("hrv")} formatValue={(v) => `${Math.round(v)} ms`} height={110} />
              </>
            ) : null}
          </Group>
        </Section>
      ) : null}
    </Screen>
  );
}

function MetricsView({ m }: { m: HealthDay }) {
  const stages = m.sleepStages;
  return (
    <Group style={styles.form}>
      <View style={styles.row}>
        {m.sleepMin != null ? <Stat label="Sueño" value={fmtSleep(m.sleepMin)} /> : null}
        {m.restingHr != null ? <Stat label="FC en reposo" value={formatNumber(m.restingHr, 0)} unit="ppm" /> : null}
      </View>
      <View style={styles.row}>
        {m.hrv != null ? <Stat label="HRV" value={formatNumber(m.hrv, 0)} unit="ms" /> : null}
        {m.steps != null ? <Stat label="Pasos" value={formatNumber(m.steps, 0)} /> : null}
        {m.activeKcal != null ? <Stat label="Energía activa" value={formatNumber(m.activeKcal, 0)} unit="kcal" /> : null}
      </View>
      {stages ? (
        <Text style={styles.hint}>
          Fases estimadas: profundo {stages.deep ?? 0} min, ligero {stages.core ?? 0} min, REM {stages.rem ?? 0} min
          {stages.awake ? `, despierto ${stages.awake} min` : ""}.
        </Text>
      ) : null}
      {m.avgHr != null ? <Text style={styles.hint}>FC media del día: {m.avgHr} ppm.</Text> : null}
      <Text style={styles.hint}>Origen: {m.source === "apple-salud" ? "Apple Salud" : "a mano"}.</Text>
    </Group>
  );
}

function ManualMetrics({ day, initial, onSave }: { day: string; initial?: HealthDay; onSave: (h: HealthDay) => void }) {
  const [sleepH, setSleepH] = useState<number | null>(initial?.sleepMin != null ? Math.round((initial.sleepMin / 60) * 10) / 10 : null);
  const [rhr, setRhr] = useState<number | null>(initial?.restingHr ?? null);
  const [hrv, setHrv] = useState<number | null>(initial?.hrv ?? null);
  const [steps, setSteps] = useState<number | null>(initial?.steps ?? null);
  const [kcal, setKcal] = useState<number | null>(initial?.activeKcal ?? null);
  return (
    <Group style={styles.form}>
      <View style={styles.row}>
        <LabeledNumber label="Sueño" suffix="h" decimal accessibilityLabel="Horas de sueño" value={sleepH} onChange={setSleepH} />
        <LabeledNumber label="FC reposo" suffix="ppm" accessibilityLabel="Frecuencia cardiaca en reposo" value={rhr} onChange={setRhr} />
      </View>
      <View style={styles.row}>
        <LabeledNumber label="HRV" suffix="ms" accessibilityLabel="HRV" value={hrv} onChange={setHrv} />
        <LabeledNumber label="Pasos" accessibilityLabel="Pasos" value={steps} onChange={setSteps} />
        <LabeledNumber label="Energía" suffix="kcal" accessibilityLabel="Energía activa" value={kcal} onChange={setKcal} />
      </View>
      <Button
        label="Guardar métricas"
        onPress={() =>
          onSave({
            day,
            source: initial?.source ?? "manual",
            ...(sleepH != null ? { sleepMin: Math.round(sleepH * 60) } : {}),
            ...(rhr != null ? { restingHr: rhr } : {}),
            ...(hrv != null ? { hrv } : {}),
            ...(steps != null ? { steps } : {}),
            ...(kcal != null ? { activeKcal: kcal } : {}),
          })
        }
      />
    </Group>
  );
}

function pickScales(c: Partial<Record<CheckinScale, number>> | undefined): Partial<Record<CheckinScale, number>> {
  const out: Partial<Record<CheckinScale, number>> = {};
  for (const k of CHECKIN_SCALES) if (c?.[k] != null) out[k] = c[k];
  return out;
}

function last30(today: string): string {
  return toDayKey(addDays(fromDayKey(today), -30));
}

const styles = StyleSheet.create({
  dayNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dayText: {
    ...type.title,
    color: colors.text,
    flex: 1,
    textAlign: "center",
  },
  form: {
    padding: spacing.md,
    gap: spacing.md,
  },
  row: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
  hint: {
    ...type.footnote,
    color: colors.textMuted,
  },
  chartTitle: {
    ...type.subheadStrong,
    color: colors.text,
  },
});
