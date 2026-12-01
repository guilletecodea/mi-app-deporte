import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button, IconButton } from "@/components/button";
import { NumberField } from "@/components/fields";
import { Group, Row, Section, Separator } from "@/components/group";
import { LineChart } from "@/components/line-chart";
import { Screen } from "@/components/screen";
import { useBodyStore } from "@/features/body/store";
import { useSettingsStore } from "@/features/settings/store";
import { fromDayKey, toDayKey } from "@/lib/dates";
import { notify } from "@/lib/confirm";
import { formatLongDate, formatNumber } from "@/lib/format";
import { colors, spacing, type } from "@/theme";

export function WeightLog() {
  const weights = useBodyStore((s) => s.weights);
  const logWeight = useBodyStore((s) => s.logWeight);
  const removeWeight = useBodyStore((s) => s.removeWeight);
  const goal = useSettingsStore((s) => s.profile.goalWeightKg);
  const last = weights[weights.length - 1];
  const [value, setValue] = useState<number | null>(last?.kg ?? null);

  const save = () => {
    if (value == null || value < 20 || value > 300) {
      notify("Peso no válido", "Escribe tu peso en kilos, por ejemplo 78,5.");
      return;
    }
    logWeight(toDayKey(), value);
  };

  return (
    <Screen>
      <Group style={styles.form}>
        <Text style={styles.label}>Peso de hoy</Text>
        <View style={styles.inputRow}>
          <NumberField
            decimal
            accessibilityLabel="Peso de hoy en kilos"
            value={value}
            onChange={setValue}
            placeholder="78,5"
            style={styles.input}
          />
          <Text style={styles.unit}>kg</Text>
        </View>
        <Button label="Guardar peso" size="lg" onPress={save} />
        <Text style={styles.hint}>Si registras el peso dos veces el mismo día, se guarda el último.</Text>
      </Group>

      {weights.length > 1 ? (
        <Section title="Evolución">
          <Group style={styles.padded}>
            <LineChart
              points={weights.map((w) => ({ x: fromDayKey(w.day).getTime(), y: w.kg }))}
              formatValue={(v) => `${formatNumber(v)} kg`}
              reference={goal ? { value: goal, label: "Objetivo" } : undefined}
            />
          </Group>
        </Section>
      ) : null}

      {weights.length > 0 ? (
        <Section title="Registros">
          <Group>
            {[...weights].reverse().map((w, i) => (
              <View key={w.id}>
                {i > 0 ? <Separator /> : null}
                <Row
                  label={formatLongDate(fromDayKey(w.day))}
                  value={`${formatNumber(w.kg)} kg`}
                  right={
                    <IconButton icon="trash" label="Borrar registro" color={colors.textMuted} onPress={() => removeWeight(w.id)} />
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

const styles = StyleSheet.create({
  form: {
    padding: spacing.md,
    gap: spacing.md,
  },
  label: {
    ...type.subheadStrong,
    color: colors.text,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  input: {
    ...type.metricLarge,
    flex: 1,
    minHeight: 64,
  },
  unit: {
    ...type.headline,
    color: colors.textMuted,
  },
  hint: {
    ...type.footnote,
    color: colors.textMuted,
  },
  padded: {
    padding: spacing.md,
  },
});
