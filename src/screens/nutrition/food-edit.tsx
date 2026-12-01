import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/button";
import { Chip } from "@/components/chip";
import { LabeledNumber, TextField } from "@/components/fields";
import { Group } from "@/components/group";
import { Screen } from "@/components/screen";
import { useNutritionStore } from "@/features/nutrition/store";
import { confirmAction, notify } from "@/lib/confirm";
import { colors, spacing, type } from "@/theme";

/** Crear o editar un alimento propio con los valores de su etiqueta (por 100 g o 100 ml). */
export function FoodEdit({ id }: { id?: string }) {
  const router = useRouter();
  const existing = useNutritionStore((s) => s.customFoods.find((f) => f.id === id));
  const { saveFood, removeFood } = useNutritionStore.getState();
  const [name, setName] = useState(existing?.name ?? "");
  const [base, setBase] = useState<"g" | "ml">(existing?.base ?? "g");
  const [kcal, setKcal] = useState<number | null>(existing?.per100.kcal ?? null);
  const [p, setP] = useState<number | null>(existing?.per100.p ?? null);
  const [c, setC] = useState<number | null>(existing?.per100.c ?? null);
  const [f, setF] = useState<number | null>(existing?.per100.f ?? null);
  const [unitLabel, setUnitLabel] = useState(existing?.unit?.label ?? "");
  const [unitGrams, setUnitGrams] = useState<number | null>(existing?.unit?.grams ?? null);

  const save = () => {
    if (!name.trim() || kcal == null) {
      notify("Faltan datos", "Escribe el nombre y al menos las calorías por 100.");
      return;
    }
    saveFood({
      id: existing?.id,
      name: name.trim(),
      base,
      per100: { kcal, p: p ?? 0, c: c ?? 0, f: f ?? 0 },
      ...(unitLabel.trim() && unitGrams ? { unit: { label: unitLabel.trim(), grams: unitGrams } } : {}),
    });
    router.back();
  };

  return (
    <>
      <Stack.Screen options={{ title: existing ? "Editar alimento" : "Nuevo alimento" }} />
      <Screen>
        <TextField label="Nombre" value={name} onChange={setName} placeholder="Ej. Barrita de proteína marca X" autoFocus={!existing} />
        <View style={styles.chips}>
          <Chip label="Por 100 g" selected={base === "g"} onPress={() => setBase("g")} />
          <Chip label="Por 100 ml" selected={base === "ml"} onPress={() => setBase("ml")} />
        </View>
        <Group style={styles.form}>
          <Text style={styles.label}>Valores por 100 {base} (mira la etiqueta)</Text>
          <View style={styles.row}>
            <LabeledNumber label="kcal" decimal accessibilityLabel="Calorías por 100" value={kcal} onChange={setKcal} />
            <LabeledNumber label="Proteína" suffix="g" decimal accessibilityLabel="Proteína por 100" value={p} onChange={setP} />
          </View>
          <View style={styles.row}>
            <LabeledNumber label="Carbohidratos" suffix="g" decimal accessibilityLabel="Carbohidratos por 100" value={c} onChange={setC} />
            <LabeledNumber label="Grasa" suffix="g" decimal accessibilityLabel="Grasa por 100" value={f} onChange={setF} />
          </View>
        </Group>
        <Group style={styles.form}>
          <Text style={styles.label}>Unidad habitual (opcional)</Text>
          <View style={styles.row}>
            <View style={styles.flex}>
              <TextField value={unitLabel} onChange={setUnitLabel} placeholder="barrita, rebanada…" accessibilityLabel="Nombre de la unidad" />
            </View>
            <LabeledNumber label={`${base} por unidad`} decimal accessibilityLabel="Gramos por unidad" value={unitGrams} onChange={setUnitGrams} />
          </View>
        </Group>
        <Button label="Guardar alimento" size="lg" onPress={save} />
        {existing ? (
          <Button
            label="Eliminar alimento"
            variant="danger"
            icon="trash"
            onPress={async () => {
              const ok = await confirmAction("Eliminar alimento", "Lo ya registrado se conserva.", "Eliminar");
              if (ok) {
                removeFood(existing.id);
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
  chips: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  form: {
    padding: spacing.md,
    gap: spacing.md,
  },
  label: {
    ...type.subheadStrong,
    color: colors.text,
  },
  row: {
    flexDirection: "row",
    gap: spacing.sm,
    alignItems: "flex-end",
  },
  flex: {
    flex: 1,
  },
});
