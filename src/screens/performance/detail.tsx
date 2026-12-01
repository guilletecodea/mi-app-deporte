import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button, IconButton } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { NumberField, TextField } from "@/components/fields";
import { Group, Row, Section, Separator } from "@/components/group";
import { LineChart } from "@/components/line-chart";
import { Screen } from "@/components/screen";
import { Stat } from "@/components/stat";
import { formatTestValue, parseTime } from "@/features/performance/format";
import { bestEntry, useAllTests, usePerformanceStore } from "@/features/performance/store";
import { confirmAction, notify } from "@/lib/confirm";
import { fromDayKey, toDayKey } from "@/lib/dates";
import { formatLongDate } from "@/lib/format";
import { colors, spacing, type } from "@/theme";

export function PerformanceDetail({ id }: { id: string }) {
  const router = useRouter();
  const test = useAllTests().find((t) => t.id === id);
  const allEntries = usePerformanceStore((s) => s.entries);
  const { logEntry, removeEntry, removeCustomTest } = usePerformanceStore.getState();
  const [value, setValue] = useState<number | null>(null);
  const [time, setTime] = useState("");
  const [note, setNote] = useState("");

  if (!test) {
    return (
      <Screen>
        <EmptyState title="Prueba no encontrada" body="Puede que se haya eliminado." />
      </Screen>
    );
  }

  const entries = allEntries.filter((e) => e.testId === id);
  const best = bestEntry(test, entries);
  const first = entries[0];
  const last = entries[entries.length - 1];
  const isTime = test.unit === "tiempo";

  const save = () => {
    const v = isTime ? parseTime(time) : value;
    if (v == null || v <= 0) {
      notify("Resultado no válido", isTime ? "Escribe el tiempo como minutos:segundos, por ejemplo 4:35." : "Escribe un número mayor que 0.");
      return;
    }
    logEntry({ testId: id, day: toDayKey(), value: v, note: note.trim() || undefined });
    setValue(null);
    setTime("");
    setNote("");
  };

  return (
    <>
      <Stack.Screen options={{ title: test.name }} />
      <Screen>
        {test.hint ? <Text style={styles.hint}>{test.hint}</Text> : null}

        <Group style={styles.form}>
          <Text style={styles.label}>Resultado de hoy ({test.better === "higher" ? "más es mejor" : "menos es mejor"})</Text>
          {isTime ? (
            <TextField value={time} onChange={setTime} placeholder="min:seg, p. ej. 4:35" accessibilityLabel="Tiempo" />
          ) : (
            <NumberField decimal accessibilityLabel="Resultado" value={value} onChange={setValue} placeholder="0" />
          )}
          <TextField value={note} onChange={setNote} placeholder="Nota (condiciones, lastre…)" accessibilityLabel="Nota" />
          <Button label="Guardar resultado" size="lg" onPress={save} />
        </Group>

        {best && last ? (
          <Section title="Tu evolución">
            <Group style={styles.padded}>
              <View style={styles.stats}>
                <Stat label="Mejor marca" value={formatTestValue(best.value, test.unit)} tone="accent" />
                <Stat label="Última" value={formatTestValue(last.value, test.unit)} />
              </View>
              {first && first.id !== last.id ? (
                <Text style={styles.hint}>
                  Desde el {formatLongDate(fromDayKey(first.day)).toLowerCase()}: {formatTestValue(first.value, test.unit)} →{" "}
                  {formatTestValue(last.value, test.unit)}
                </Text>
              ) : null}
              {entries.length > 1 ? (
                <LineChart
                  points={entries.map((e) => ({ x: fromDayKey(e.day).getTime(), y: e.value }))}
                  formatValue={(v) => formatTestValue(v, test.unit)}
                />
              ) : null}
            </Group>
          </Section>
        ) : null}

        {entries.length > 0 ? (
          <Section title="Historial">
            <Group>
              {[...entries].reverse().map((e, i) => (
                <View key={e.id}>
                  {i > 0 ? <Separator /> : null}
                  <Row
                    label={formatLongDate(fromDayKey(e.day))}
                    detail={e.note}
                    value={formatTestValue(e.value, test.unit)}
                    right={<IconButton icon="trash" label="Borrar resultado" color={colors.textMuted} onPress={() => removeEntry(e.id)} />}
                  />
                </View>
              ))}
            </Group>
          </Section>
        ) : null}

        {test.custom ? (
          <Button
            label="Eliminar esta prueba"
            variant="danger"
            icon="trash"
            onPress={async () => {
              const ok = await confirmAction("Eliminar prueba", "Se borrarán también sus resultados.", "Eliminar");
              if (ok) {
                removeCustomTest(id);
                router.back();
              }
            }}
          />
        ) : null}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  hint: {
    ...type.subhead,
    color: colors.textMuted,
    paddingHorizontal: spacing.xs,
  },
  form: {
    padding: spacing.md,
    gap: spacing.md,
  },
  label: {
    ...type.subheadStrong,
    color: colors.text,
  },
  padded: {
    padding: spacing.md,
    gap: spacing.md,
  },
  stats: {
    flexDirection: "row",
    gap: spacing.md,
  },
});
