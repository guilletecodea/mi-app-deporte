import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/button";
import { Chip } from "@/components/chip";
import { TextField } from "@/components/fields";
import { Group, Row, Section, Separator } from "@/components/group";
import { Screen } from "@/components/screen";
import { formatTestValue } from "@/features/performance/format";
import { bestEntry, useAllTests, usePerformanceStore } from "@/features/performance/store";
import { TEST_UNIT_LABELS, type TestUnit } from "@/features/performance/types";
import { notify } from "@/lib/confirm";
import { fromDayKey } from "@/lib/dates";
import { formatDate } from "@/lib/format";
import { colors, spacing, type } from "@/theme";

const UNITS = Object.keys(TEST_UNIT_LABELS) as TestUnit[];

/** Marcas físicas: pruebas de rendimiento con su mejor marca y la última. */
export function PerformanceList() {
  const router = useRouter();
  const tests = useAllTests();
  const entries = usePerformanceStore((s) => s.entries);
  const addCustomTest = usePerformanceStore((s) => s.addCustomTest);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [unit, setUnit] = useState<TestUnit>("reps");
  const [better, setBetter] = useState<"higher" | "lower">("higher");

  const create = () => {
    if (!name.trim()) {
      notify("Falta el nombre", "Escribe el nombre de la prueba.");
      return;
    }
    const id = addCustomTest({ name: name.trim(), unit, better });
    setCreating(false);
    setName("");
    router.push({ pathname: "/performance/[id]", params: { id } });
  };

  return (
    <Screen>
      <Group>
        {tests.map((t, i) => {
          const own = entries.filter((e) => e.testId === t.id);
          const best = bestEntry(t, own);
          const last = own[own.length - 1];
          return (
            <View key={t.id}>
              {i > 0 ? <Separator /> : null}
              <Row
                label={t.name}
                detail={
                  last
                    ? `Última: ${formatTestValue(last.value, t.unit)} el ${formatDate(fromDayKey(last.day))}`
                    : "Sin registros"
                }
                value={best ? formatTestValue(best.value, t.unit) : undefined}
                onPress={() => router.push({ pathname: "/performance/[id]", params: { id: t.id } })}
              />
            </View>
          );
        })}
      </Group>
      <Text style={styles.hint}>A la derecha, tu mejor marca.</Text>

      {creating ? (
        <Section title="Nueva prueba">
          <Group style={styles.form}>
            <TextField label="Nombre" value={name} onChange={setName} placeholder="Ej. Remo 500 m" autoFocus />
            <Text style={styles.label}>Unidad</Text>
            <View style={styles.chips}>
              {UNITS.map((u) => (
                <Chip key={u} label={TEST_UNIT_LABELS[u]} selected={unit === u} onPress={() => setUnit(u)} />
              ))}
            </View>
            <Text style={styles.label}>Es mejor un valor…</Text>
            <View style={styles.chips}>
              <Chip label="Más alto" selected={better === "higher"} onPress={() => setBetter("higher")} />
              <Chip label="Más bajo" selected={better === "lower"} onPress={() => setBetter("lower")} />
            </View>
            <Button label="Crear prueba" onPress={create} />
          </Group>
        </Section>
      ) : (
        <Button label="Crear prueba propia" icon="plus" variant="secondary" onPress={() => setCreating(true)} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hint: {
    ...type.footnote,
    color: colors.textMuted,
    paddingHorizontal: spacing.xs,
    marginTop: -spacing.lg,
  },
  form: {
    padding: spacing.md,
    gap: spacing.md,
  },
  label: {
    ...type.footnote,
    color: colors.textMuted,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
});
