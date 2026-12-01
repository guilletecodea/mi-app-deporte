import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button, IconButton } from "@/components/button";
import { ChipRow } from "@/components/chip";
import { LabeledNumber } from "@/components/fields";
import { Group, Row, Section, Separator } from "@/components/group";
import { LineChart } from "@/components/line-chart";
import { Screen } from "@/components/screen";
import { useBodyStore } from "@/features/body/store";
import { MEASURES, MEASURE_LABELS, type MeasureKey } from "@/features/body/types";
import { useSettingsStore } from "@/features/settings/store";
import { fromDayKey, toDayKey } from "@/lib/dates";
import { notify } from "@/lib/confirm";
import { formatDate, formatLongDate, formatNumber } from "@/lib/format";
import { colors, spacing, type } from "@/theme";

type Draft = Partial<Record<MeasureKey, number | null>>;

/** Medidas corporales: registro del día, evolución por medida y comparación entre fechas. */
export function Measurements() {
  const measurements = useBodyStore((s) => s.measurements);
  const logMeasurements = useBodyStore((s) => s.logMeasurements);
  const removeMeasurement = useBodyStore((s) => s.removeMeasurement);
  const heightCm = useSettingsStore((s) => s.profile.heightCm);
  const [draft, setDraft] = useState<Draft>({});
  const [selected, setSelected] = useState<MeasureKey>("cintura");
  const [fromId, setFromId] = useState<string | null>(null);

  // Último valor conocido de cada medida (sirve de referencia al escribir).
  const latest: Partial<Record<MeasureKey, number>> = {};
  for (const m of measurements) Object.assign(latest, m.values);

  const save = () => {
    const values = Object.fromEntries(Object.entries(draft).filter(([, v]) => v != null && v > 0)) as Partial<
      Record<MeasureKey, number>
    >;
    if (Object.keys(values).length === 0) {
      notify("Sin medidas", "Escribe al menos una medida en centímetros.");
      return;
    }
    logMeasurements(toDayKey(), values);
    setDraft({});
  };

  const series = measurements
    .filter((m) => m.values[selected] != null)
    .map((m) => ({ x: fromDayKey(m.day).getTime(), y: m.values[selected] as number }));

  const withData = [...measurements].reverse();
  const last = withData[0];
  const from = withData.find((m) => m.id === fromId) ?? withData[withData.length - 1];

  return (
    <Screen>
      <Section title="Medidas de hoy" footer="En centímetros. Rellena solo las que quieras; el número gris es tu última medida.">
        <Group style={styles.form}>
          {chunk(MEASURES, 2).map((pair) => (
            <View key={pair.join()} style={styles.fieldRow}>
              {pair.map((key) => (
                <LabeledNumber
                  key={key}
                  label={MEASURE_LABELS[key]}
                  suffix="cm"
                  decimal
                  accessibilityLabel={`${MEASURE_LABELS[key]} en centímetros`}
                  value={draft[key] ?? null}
                  placeholder={latest[key] != null ? formatNumber(latest[key] as number) : "–"}
                  onChange={(v) => setDraft((d) => ({ ...d, [key]: v }))}
                />
              ))}
            </View>
          ))}
          <Button label="Guardar medidas" size="lg" onPress={save} />
          {heightCm ? <Text style={styles.hint}>Altura en tu perfil: {heightCm} cm (se cambia en Ajustes).</Text> : null}
        </Group>
      </Section>

      {measurements.length > 0 ? (
        <Section title="Evolución">
          <ChipRow bleed options={MEASURES} value={selected} onChange={(m) => m && setSelected(m)} labels={MEASURE_LABELS} />
          <Group style={styles.padded}>
            {series.length > 1 ? (
              <LineChart points={series} formatValue={(v) => `${formatNumber(v)} cm`} />
            ) : (
              <Text style={styles.hint}>
                Registra {MEASURE_LABELS[selected].toLowerCase()} en al menos dos fechas para ver su evolución.
              </Text>
            )}
          </Group>
        </Section>
      ) : null}

      {withData.length > 1 && last && from && from.id !== last.id ? (
        <Section title="Comparar fechas" footer="Toca una fecha del historial para usarla como punto de partida.">
          <Group>
            <Row label="Desde" value={formatDate(fromDayKey(from.day))} />
            <Separator />
            <Row label="Hasta" value={formatDate(fromDayKey(last.day))} />
            {MEASURES.filter((k) => from.values[k] != null && last.values[k] != null).map((k) => {
              const diff = (last.values[k] as number) - (from.values[k] as number);
              return (
                <View key={k}>
                  <Separator />
                  <Row
                    label={MEASURE_LABELS[k]}
                    detail={`${formatNumber(from.values[k] as number)} → ${formatNumber(last.values[k] as number)} cm`}
                    value={`${diff > 0 ? "+" : diff < 0 ? "−" : ""}${formatNumber(Math.abs(diff))}`}
                  />
                </View>
              );
            })}
          </Group>
        </Section>
      ) : null}

      {withData.length > 0 ? (
        <Section title="Historial">
          <Group>
            {withData.map((m, i) => (
              <View key={m.id}>
                {i > 0 ? <Separator /> : null}
                <Row
                  label={formatLongDate(fromDayKey(m.day))}
                  detail={MEASURES.filter((k) => m.values[k] != null)
                    .map((k) => `${MEASURE_LABELS[k]} ${formatNumber(m.values[k] as number)}`)
                    .join(", ")}
                  onPress={() => setFromId(m.id)}
                  right={
                    <IconButton icon="trash" label="Borrar registro" color={colors.textMuted} onPress={() => removeMeasurement(m.id)} />
                  }
                />
              </View>
            ))}
          </Group>
        </Section>
      ) : null}
    </Screen>
  );
}

function chunk<T>(list: readonly T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

const styles = StyleSheet.create({
  form: {
    padding: spacing.md,
    gap: spacing.md,
  },
  fieldRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  padded: {
    padding: spacing.md,
  },
  hint: {
    ...type.footnote,
    color: colors.textMuted,
  },
});
