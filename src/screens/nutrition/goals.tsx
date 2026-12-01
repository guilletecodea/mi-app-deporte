import { StyleSheet, Text, View } from "react-native";

import { Chip } from "@/components/chip";
import { LabeledNumber } from "@/components/fields";
import { Group, Section } from "@/components/group";
import { Screen } from "@/components/screen";
import { useLatestWeightKg, useProteinTarget } from "@/features/nutrition/hooks";
import { useNutritionStore } from "@/features/nutrition/store";
import { formatNumber } from "@/lib/format";
import { colors, spacing, type } from "@/theme";

/** Objetivos diarios. Solo la proteína tiene objetivo por defecto; el resto es opcional. */
export function NutritionGoals() {
  const goals = useNutritionStore((s) => s.goals);
  const setGoals = useNutritionStore((s) => s.setGoals);
  const weight = useLatestWeightKg();
  const protein = useProteinTarget();

  return (
    <Screen>
      <Section
        title="Proteína"
        footer={
          goals.protein.mode === "perKg"
            ? weight
              ? `Con tu último peso (${formatNumber(weight)} kg): ${protein} g al día.`
              : "Registra tu peso para calcular los gramos diarios."
            : undefined
        }
      >
        <View style={styles.chips}>
          <Chip
            label="Por kg de peso"
            selected={goals.protein.mode === "perKg"}
            onPress={() => setGoals({ protein: { mode: "perKg", value: 1.8 } })}
          />
          <Chip
            label="Gramos fijos"
            selected={goals.protein.mode === "grams"}
            onPress={() => setGoals({ protein: { mode: "grams", value: protein ?? 140 } })}
          />
        </View>
        <Group style={styles.form}>
          <View style={styles.row}>
            <LabeledNumber
              label={goals.protein.mode === "perKg" ? "Gramos por kg" : "Gramos al día"}
              suffix={goals.protein.mode === "perKg" ? "g/kg" : "g"}
              decimal
              accessibilityLabel="Objetivo de proteína"
              value={goals.protein.value}
              onChange={(v) => setGoals({ protein: { ...goals.protein, value: v ?? 0 } })}
            />
            <View style={styles.flex} />
          </View>
          {goals.protein.mode === "perKg" ? (
            <Text style={styles.hint}>Referencia habitual para quien entrena fuerza: entre 1,6 y 2,2 g por kg.</Text>
          ) : null}
        </Group>
      </Section>

      <Section title="Otros objetivos (opcionales)" footer="Déjalos vacíos si no quieres seguirlos. Solo son referencias, no una dieta.">
        <Group style={styles.form}>
          <View style={styles.row}>
            <LabeledNumber
              label="Calorías"
              suffix="kcal"
              accessibilityLabel="Objetivo de calorías"
              value={goals.kcal}
              onChange={(v) => setGoals({ kcal: v ?? undefined })}
            />
          </View>
          <View style={styles.row}>
            <LabeledNumber
              label="Carbohidratos"
              suffix="g"
              accessibilityLabel="Objetivo de carbohidratos"
              value={goals.carbs}
              onChange={(v) => setGoals({ carbs: v ?? undefined })}
            />
            <LabeledNumber
              label="Grasa"
              suffix="g"
              accessibilityLabel="Objetivo de grasa"
              value={goals.fat}
              onChange={(v) => setGoals({ fat: v ?? undefined })}
            />
          </View>
        </Group>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: "row",
    gap: spacing.sm,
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
});
