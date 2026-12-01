import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button, IconButton } from "@/components/button";
import { Chip } from "@/components/chip";
import { LabeledNumber, NumberField, TextField } from "@/components/fields";
import { Group, Section } from "@/components/group";
import { Screen } from "@/components/screen";
import { savedMealMacros } from "@/features/nutrition/calc";
import { formatMacros } from "@/features/nutrition/format";
import { useFoodLookup, useNutritionStore } from "@/features/nutrition/store";
import { SAVED_KINDS, SAVED_KIND_LABELS, type MealItem, type SavedKind } from "@/features/nutrition/types";
import { confirmAction, notify } from "@/lib/confirm";
import { colors, spacing, type } from "@/theme";

import { FoodSearch } from "./food-search";

/** Crear o editar una comida guardada, receta, batido o tentempié a partir de alimentos. */
export function MealEdit({ id, kind: initialKind }: { id?: string; kind?: SavedKind }) {
  const router = useRouter();
  const existing = useNutritionStore((s) => s.savedMeals.find((m) => m.id === id));
  const { saveMeal, removeMeal } = useNutritionStore.getState();
  const lookup = useFoodLookup();
  const [name, setName] = useState(existing?.name ?? "");
  const [kind, setKind] = useState<SavedKind>(existing?.kind ?? initialKind ?? "comida");
  const [servings, setServings] = useState<number>(existing?.servings ?? 1);
  const [items, setItems] = useState<MealItem[]>(existing?.items ?? []);
  const [adding, setAdding] = useState(false);

  const preview = savedMealMacros({ id: "", name, kind, items, servings }, lookup, 1);

  const save = () => {
    if (!name.trim() || items.length === 0) {
      notify("Faltan datos", "Pon un nombre y al menos un ingrediente.");
      return;
    }
    saveMeal({ id: existing?.id, name: name.trim(), kind, items, servings });
    router.back();
  };

  return (
    <>
      <Stack.Screen options={{ title: existing ? "Editar" : `Nueva: ${SAVED_KIND_LABELS[kind].toLowerCase()}` }} />
      <Screen>
        <TextField label="Nombre" value={name} onChange={setName} placeholder="Ej. Batido post-entreno" autoFocus={!existing} />
        <View style={styles.chips}>
          {SAVED_KINDS.map((k) => (
            <Chip key={k} label={SAVED_KIND_LABELS[k]} selected={kind === k} onPress={() => setKind(k)} />
          ))}
        </View>
        {kind === "receta" ? (
          <View style={styles.row}>
            <LabeledNumber
              label="Raciones que salen"
              accessibilityLabel="Raciones"
              value={servings}
              onChange={(v) => setServings(Math.max(1, Math.round(v ?? 1)))}
            />
            <View style={styles.flex} />
          </View>
        ) : null}

        <Section title="Ingredientes" footer="Cantidad total de cada ingrediente, en gramos o ml.">
          {items.length > 0 ? (
            <Group style={styles.items}>
              {items.map((item, i) => {
                const food = lookup(item.foodId);
                return (
                  <View key={`${item.foodId}-${i}`} style={styles.item}>
                    <Text style={styles.itemName} numberOfLines={2}>
                      {food?.name ?? "Alimento eliminado"}
                    </Text>
                    <NumberField
                      decimal
                      accessibilityLabel={`Gramos de ${food?.name ?? "alimento"}`}
                      value={item.grams}
                      onChange={(v) => setItems((list) => list.map((x, j) => (j === i ? { ...x, grams: v ?? 0 } : x)))}
                      style={styles.grams}
                    />
                    <Text style={styles.unit}>{food?.base ?? "g"}</Text>
                    <IconButton
                      icon="close"
                      label="Quitar ingrediente"
                      color={colors.textMuted}
                      onPress={() => setItems((list) => list.filter((_, j) => j !== i))}
                    />
                  </View>
                );
              })}
            </Group>
          ) : null}
          {adding ? (
            <FoodSearch
              limit={15}
              onSelect={(food) => {
                setItems((list) => [...list, { foodId: food.id, grams: food.unit?.grams ?? 100 }]);
                setAdding(false);
              }}
            />
          ) : (
            <Button label="Añadir ingrediente" icon="plus" variant="secondary" onPress={() => setAdding(true)} />
          )}
        </Section>

        <Group style={styles.preview}>
          <Text style={styles.previewLabel}>{servings > 1 ? "Por ración" : "Total"}</Text>
          <Text style={styles.previewValue}>{formatMacros(preview)}</Text>
        </Group>

        <Button label="Guardar" size="lg" onPress={save} />
        {existing ? (
          <Button
            label="Eliminar"
            variant="danger"
            icon="trash"
            onPress={async () => {
              const ok = await confirmAction("Eliminar", `Se eliminará «${existing.name}». Lo ya registrado se conserva.`, "Eliminar");
              if (ok) {
                removeMeal(existing.id);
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
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  row: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
  items: {
    paddingVertical: spacing.xs,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
  },
  itemName: {
    ...type.subhead,
    color: colors.text,
    flex: 1,
  },
  grams: {
    width: 72,
  },
  unit: {
    ...type.footnote,
    color: colors.textMuted,
    width: 20,
  },
  preview: {
    padding: spacing.md,
    gap: spacing.xs,
  },
  previewLabel: {
    ...type.footnote,
    color: colors.textMuted,
  },
  previewValue: {
    ...type.subheadStrong,
    color: colors.text,
  },
});
