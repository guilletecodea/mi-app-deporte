import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/button";
import { Chip } from "@/components/chip";
import { LabeledNumber, NumberField, TextField } from "@/components/fields";
import { Group, Row, Section, Separator } from "@/components/group";
import { Screen } from "@/components/screen";
import { dishMacros, foodMacros, roundMacros, savedMealMacros, slotForTime } from "@/features/nutrition/calc";
import { DISH_CATALOG } from "@/features/nutrition/dishes";
import { formatMacros } from "@/features/nutrition/format";
import { useFoodLookup, useNutritionStore } from "@/features/nutrition/store";
import {
  MEAL_SLOTS,
  MEAL_SLOT_LABELS,
  PORTION_FACTORS,
  SAVED_KIND_LABELS,
  type Dish,
  type Food,
  type FoodEntry,
  type MealSlot,
  type PortionSize,
} from "@/features/nutrition/types";
import { notify } from "@/lib/confirm";
import { colors, spacing, type } from "@/theme";

import { FoodSearch } from "./food-search";

type Mode = "rapido" | "alimento" | "aproximado" | "manual";
const MODES: { id: Mode; label: string }[] = [
  { id: "rapido", label: "Rápido" },
  { id: "alimento", label: "Alimento" },
  { id: "aproximado", label: "Aproximado" },
  { id: "manual", label: "A mano" },
];
const PORTIONS = Object.keys(PORTION_FACTORS) as PortionSize[];

type NewEntry = Omit<FoodEntry, "id" | "createdAt" | "day" | "meal">;

/** Añadir comida: rápido (guardadas y recientes), alimento con cantidad, plato aproximado o a mano. */
export function NutritionAdd({ day, initialMeal }: { day: string; initialMeal?: MealSlot }) {
  const router = useRouter();
  const [meal, setMeal] = useState<MealSlot>(() => initialMeal ?? slotForTime());
  const [mode, setMode] = useState<Mode>("rapido");
  const [added, setAdded] = useState<string[]>([]);
  const addEntry = useNutritionStore((s) => s.addEntry);

  const add = (entry: NewEntry) => {
    addEntry({ ...entry, ...roundMacros(entry), day, meal });
    setAdded((list) => [...list, entry.name]);
  };

  return (
    <Screen>
      <View style={styles.chips}>
        {MEAL_SLOTS.map((m) => (
          <Chip key={m} label={MEAL_SLOT_LABELS[m]} selected={meal === m} onPress={() => setMeal(m)} />
        ))}
      </View>
      <View style={styles.modes}>
        {MODES.map((m) => (
          <Chip key={m.id} label={m.label} selected={mode === m.id} onPress={() => setMode(m.id)} />
        ))}
      </View>

      {added.length > 0 ? (
        <Group style={styles.added}>
          <Text style={styles.addedText}>
            Añadido a {MEAL_SLOT_LABELS[meal].toLowerCase()}: {added.join(", ")}.
          </Text>
          <Button label="Listo" onPress={() => router.back()} />
        </Group>
      ) : null}

      {mode === "rapido" ? <QuickMode onAdd={add} /> : null}
      {mode === "alimento" ? <FoodMode onAdd={add} /> : null}
      {mode === "aproximado" ? <DishMode onAdd={add} /> : null}
      {mode === "manual" ? <ManualMode onAdd={add} /> : null}
    </Screen>
  );
}

function QuickMode({ onAdd }: { onAdd: (e: NewEntry) => void }) {
  const router = useRouter();
  const savedMeals = useNutritionStore((s) => s.savedMeals);
  const entries = useNutritionStore((s) => s.entries);
  const lookup = useFoodLookup();

  // Últimas comidas distintas, para repetirlas con un toque.
  const recent = useMemo(() => {
    const seen = new Set<string>();
    const out: FoodEntry[] = [];
    for (const e of [...entries].sort((a, b) => b.createdAt - a.createdAt)) {
      const key = `${e.name}|${Math.round(e.kcal)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(e);
      if (out.length >= 12) break;
    }
    return out;
  }, [entries]);

  return (
    <>
      <Section title="Comidas guardadas" footer="Comidas habituales, recetas, batidos y tentempiés. Se crean en Mis alimentos y comidas.">
        {savedMeals.length > 0 ? (
          <Group>
            {savedMeals.map((m, i) => {
              const macros = savedMealMacros(m, lookup, 1);
              return (
                <View key={m.id}>
                  {i > 0 ? <Separator /> : null}
                  <Row
                    icon="plus"
                    iconColor={colors.accent}
                    label={m.name}
                    detail={`${SAVED_KIND_LABELS[m.kind]}${m.servings > 1 ? `, 1 de ${m.servings} raciones` : ""}: ${formatMacros(macros)}`}
                    onPress={() =>
                      onAdd({
                        ...macros,
                        name: m.servings > 1 ? `${m.name} (1 ración)` : m.name,
                        approximate: false,
                        source: { kind: "saved", savedId: m.id, servings: 1 },
                      })
                    }
                    chevron={false}
                  />
                </View>
              );
            })}
          </Group>
        ) : (
          <Button label="Crear una comida guardada" variant="secondary" icon="plus" onPress={() => router.push("/nutrition/meal")} />
        )}
      </Section>

      {recent.length > 0 ? (
        <Section title="Recientes">
          <Group>
            {recent.map((e, i) => (
              <View key={e.id}>
                {i > 0 ? <Separator /> : null}
                <Row
                  icon="plus"
                  iconColor={colors.accent}
                  label={`${e.approximate ? "≈ " : ""}${e.name}`}
                  detail={formatMacros(e)}
                  onPress={() =>
                    onAdd({ kcal: e.kcal, p: e.p, c: e.c, f: e.f, name: e.name, approximate: e.approximate, source: e.source })
                  }
                  chevron={false}
                />
              </View>
            ))}
          </Group>
        </Section>
      ) : null}
    </>
  );
}

function FoodMode({ onAdd }: { onAdd: (e: NewEntry) => void }) {
  const [food, setFood] = useState<Food | null>(null);
  const [amount, setAmount] = useState<number | null>(null);
  const [byUnit, setByUnit] = useState(false);
  const favorites = useNutritionStore((s) => s.favoriteFoods);
  const toggleFavorite = useNutritionStore((s) => s.toggleFavoriteFood);

  if (!food) {
    return (
      <FoodSearch
        onSelect={(f) => {
          setFood(f);
          setByUnit(!!f.unit);
          setAmount(f.unit ? 1 : 100);
        }}
      />
    );
  }

  const grams = (amount ?? 0) * (byUnit && food.unit ? food.unit.grams : 1);
  const macros = foodMacros(food, grams);
  const isFav = favorites.includes(food.id);

  return (
    <Group style={styles.form}>
      <Text style={styles.title}>{food.name}</Text>
      <Text style={styles.hint}>
        Por 100 {food.base}: {formatMacros(food.per100)}
      </Text>
      {food.unit ? (
        <View style={styles.chips}>
          <Chip label={`Por ${food.unit.label} (${food.unit.grams} ${food.base})`} selected={byUnit} onPress={() => { setByUnit(true); setAmount(1); }} />
          <Chip label={`En ${food.base}`} selected={!byUnit} onPress={() => { setByUnit(false); setAmount(100); }} />
        </View>
      ) : null}
      <View style={styles.amountRow}>
        <NumberField
          decimal
          accessibilityLabel="Cantidad"
          value={amount}
          onChange={setAmount}
          style={styles.amount}
        />
        <Text style={styles.unit}>{byUnit && food.unit ? food.unit.label : food.base}</Text>
      </View>
      <Text style={styles.preview}>{formatMacros(macros)}</Text>
      <Button
        label="Añadir"
        size="lg"
        disabled={grams <= 0}
        onPress={() => {
          onAdd({
            ...macros,
            name: food.name,
            approximate: false,
            source: { kind: "food", foodId: food.id, grams },
          });
          setFood(null);
        }}
      />
      <View style={styles.row}>
        <Button label="Otro alimento" variant="ghost" onPress={() => setFood(null)} />
        <Button label={isFav ? "Quitar de favoritos" : "Añadir a favoritos"} variant="ghost" icon="star" onPress={() => toggleFavorite(food.id)} />
      </View>
    </Group>
  );
}

function DishMode({ onAdd }: { onAdd: (e: NewEntry) => void }) {
  const [dish, setDish] = useState<Dish | null>(null);
  const [portion, setPortion] = useState<PortionSize>("mediana");

  if (!dish) {
    return (
      <Section title="Elige el plato" footer="Valores orientativos de platos típicos. Se apuntan como aproximados (≈).">
        <Group>
          {DISH_CATALOG.map((d, i) => (
            <View key={d.id}>
              {i > 0 ? <Separator /> : null}
              <Row label={d.name} detail={`Ración mediana: ${d.portion}, ≈ ${d.medium.kcal} kcal`} onPress={() => setDish(d)} />
            </View>
          ))}
        </Group>
      </Section>
    );
  }

  const macros = dishMacros(dish, portion);
  return (
    <Group style={styles.form}>
      <Text style={styles.title}>{dish.name}</Text>
      <Text style={styles.hint}>Ración mediana: {dish.portion}.</Text>
      <View style={styles.chips}>
        {PORTIONS.map((p) => (
          <Chip key={p} label={p.charAt(0).toUpperCase() + p.slice(1)} selected={portion === p} onPress={() => setPortion(p)} />
        ))}
      </View>
      <Text style={styles.preview}>≈ {formatMacros(macros)}</Text>
      <Button
        label="Añadir estimación"
        size="lg"
        onPress={() => {
          onAdd({
            ...macros,
            name: `${dish.name} (${portion})`,
            approximate: true,
            source: { kind: "dish", dishId: dish.id, portion },
          });
          setDish(null);
          setPortion("mediana");
        }}
      />
      <Button label="Otro plato" variant="ghost" onPress={() => setDish(null)} />
    </Group>
  );
}

function ManualMode({ onAdd }: { onAdd: (e: NewEntry) => void }) {
  const [name, setName] = useState("");
  const [kcal, setKcal] = useState<number | null>(null);
  const [p, setP] = useState<number | null>(null);
  const [c, setC] = useState<number | null>(null);
  const [f, setF] = useState<number | null>(null);
  const [approximate, setApproximate] = useState(true);

  const save = () => {
    if (!name.trim() || (kcal == null && p == null)) {
      notify("Faltan datos", "Escribe un nombre y al menos las calorías o la proteína.");
      return;
    }
    const pv = p ?? 0;
    const cv = c ?? 0;
    const fv = f ?? 0;
    onAdd({
      kcal: kcal ?? Math.round(pv * 4 + cv * 4 + fv * 9),
      p: pv,
      c: cv,
      f: fv,
      name: name.trim(),
      approximate,
      source: { kind: "manual" },
    });
    setName("");
    setKcal(null);
    setP(null);
    setC(null);
    setF(null);
  };

  return (
    <Group style={styles.form}>
      <TextField label="Qué has comido" value={name} onChange={setName} placeholder="Ej. Menú del restaurante" />
      <View style={styles.row}>
        <LabeledNumber label="kcal" accessibilityLabel="Calorías" value={kcal} onChange={setKcal} />
        <LabeledNumber label="Proteína" suffix="g" decimal accessibilityLabel="Proteína en gramos" value={p} onChange={setP} />
      </View>
      <View style={styles.row}>
        <LabeledNumber label="Carbohidratos" suffix="g" decimal accessibilityLabel="Carbohidratos en gramos" value={c} onChange={setC} />
        <LabeledNumber label="Grasa" suffix="g" decimal accessibilityLabel="Grasa en gramos" value={f} onChange={setF} />
      </View>
      <View style={styles.chips}>
        <Chip label="Es una estimación (≈)" selected={approximate} onPress={() => setApproximate(true)} />
        <Chip label="Datos exactos (etiqueta)" selected={!approximate} onPress={() => setApproximate(false)} />
      </View>
      <Text style={styles.hint}>Si no pones las calorías, se calculan con 4 kcal/g de proteína y carbohidratos y 9 kcal/g de grasa.</Text>
      <Button label="Añadir" size="lg" onPress={save} />
    </Group>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  modes: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: -spacing.md,
  },
  added: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  addedText: {
    ...type.subhead,
    color: colors.text,
  },
  form: {
    padding: spacing.md,
    gap: spacing.md,
  },
  title: {
    ...type.headline,
    color: colors.text,
  },
  hint: {
    ...type.footnote,
    color: colors.textMuted,
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  amount: {
    ...type.metricLarge,
    flex: 1,
    minHeight: 56,
  },
  unit: {
    ...type.headline,
    color: colors.textMuted,
  },
  preview: {
    ...type.subheadStrong,
    color: colors.text,
  },
  row: {
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "space-between",
  },
});
