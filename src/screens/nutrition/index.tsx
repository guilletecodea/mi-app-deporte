import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { BarChart } from "@/components/bar-chart";
import { Button, IconButton } from "@/components/button";
import { Chip } from "@/components/chip";
import { GoalBar } from "@/components/goal-bar";
import { Group, Row, Section, Separator } from "@/components/group";
import { Screen } from "@/components/screen";
import { Stat } from "@/components/stat";
import { savedMealMacros, slotForTime } from "@/features/nutrition/calc";
import { formatMacros } from "@/features/nutrition/format";
import { averageOfLogged, useDaySummary, useProteinTarget, useRangeSummary } from "@/features/nutrition/hooks";
import { useFoodLookup, useNutritionStore } from "@/features/nutrition/store";
import { MEAL_SLOTS, MEAL_SLOT_LABELS, type FoodEntry } from "@/features/nutrition/types";
import { addDays, fromDayKey, toDayKey } from "@/lib/dates";
import { formatLongDate, formatNumber, WEEKDAYS_SHORT } from "@/lib/format";
import { useNow } from "@/lib/use-now";
import { colors, spacing, type } from "@/theme";

/** Nutrición del día: totales, objetivo de proteína, comidas y registro rápido. */
export function NutritionDay() {
  const router = useRouter();
  const now = useNow(60_000);
  const todayKey = toDayKey(now);
  const [day, setDay] = useState(todayKey);
  const summary = useDaySummary(day);
  const proteinGoal = useProteinTarget();
  const goals = useNutritionStore((s) => s.goals);
  const savedMeals = useNutritionStore((s) => s.savedMeals);
  const { addEntry, removeEntry } = useNutritionStore.getState();
  const lookup = useFoodLookup();
  const week = useRangeSummary(fromDayKey(day), 7);
  const { avg, loggedDays } = averageOfLogged(week);
  const proteinDays = proteinGoal ? week.filter((d) => d.entries.length > 0 && d.totals.p >= proteinGoal).length : 0;
  const [lastAdded, setLastAdded] = useState<string | null>(null);

  const isToday = day === todayKey;
  const shift = (delta: number) => setDay(toDayKey(addDays(fromDayKey(day), delta)));

  const quickAdd = (mealId: string) => {
    const meal = savedMeals.find((m) => m.id === mealId);
    if (!meal) return;
    const macros = savedMealMacros(meal, lookup, 1);
    addEntry({
      ...macros,
      day,
      meal: isToday ? slotForTime() : "otro",
      name: meal.servings > 1 ? `${meal.name} (1 ración)` : meal.name,
      approximate: false,
      source: { kind: "saved", savedId: meal.id, servings: 1 },
    });
    setLastAdded(meal.name);
  };

  const openAdd = (meal?: string) =>
    router.push({ pathname: "/nutrition/add", params: { day, ...(meal ? { meal } : {}) } });

  return (
    <Screen>
      <View style={styles.dayNav}>
        <IconButton icon="chevron-left" label="Día anterior" onPress={() => shift(-1)} />
        <View style={styles.dayTitle}>
          <Text style={styles.dayText}>{isToday ? "Hoy" : formatLongDate(fromDayKey(day))}</Text>
          {isToday ? <Text style={styles.daySub}>{formatLongDate(now)}</Text> : null}
        </View>
        <IconButton icon="chevron-right" label="Día siguiente" disabled={isToday} onPress={() => shift(1)} />
      </View>

      <Group style={styles.padded}>
        <View style={styles.kcalRow}>
          <Stat
            label={summary.approximate ? "Calorías estimadas (incluye aproximadas)" : "Calorías estimadas"}
            value={`${summary.approximate ? "≈ " : ""}${formatNumber(Math.round(summary.totals.kcal))}`}
            unit={goals.kcal ? `/ ${formatNumber(goals.kcal)} kcal` : "kcal"}
          />
        </View>
        <GoalBar label="Proteína" value={summary.totals.p} goal={proteinGoal} unit="g" strong />
        <GoalBar label="Carbohidratos" value={summary.totals.c} goal={goals.carbs} unit="g" />
        <GoalBar label="Grasa" value={summary.totals.f} goal={goals.fat} unit="g" />
        {proteinGoal == null ? (
          <Text style={styles.hint}>
            Para calcular tu objetivo de proteína por kg, registra tu peso o fija los gramos en Objetivos.
          </Text>
        ) : null}
      </Group>

      <Button label="Añadir comida" icon="plus" size="lg" onPress={() => openAdd()} />

      {savedMeals.length > 0 ? (
        <Section title="Un toque" footer={lastAdded ? `Añadido: ${lastAdded}.` : "Tus comidas guardadas. Toca para apuntarla."}>
          <View style={styles.chips}>
            {savedMeals.map((m) => (
              <Chip key={m.id} label={`+ ${m.name}`} onPress={() => quickAdd(m.id)} />
            ))}
          </View>
        </Section>
      ) : null}

      {MEAL_SLOTS.map((slot) => {
        const entries = summary.entries.filter((e) => e.meal === slot);
        if (entries.length === 0) return null;
        const kcal = entries.reduce((s, e) => s + e.kcal, 0);
        return (
          <Section
            key={slot}
            title={MEAL_SLOT_LABELS[slot]}
            action={<Text style={styles.slotKcal}>{formatNumber(Math.round(kcal))} kcal</Text>}
          >
            <Group>
              {entries.map((e, i) => (
                <View key={e.id}>
                  {i > 0 ? <Separator /> : null}
                  <Row
                    label={`${e.approximate ? "≈ " : ""}${e.name}`}
                    detail={`${describeSource(e)}${formatMacros(e)}`}
                    right={<IconButton icon="trash" label={`Borrar ${e.name}`} color={colors.textMuted} onPress={() => removeEntry(e.id)} />}
                  />
                </View>
              ))}
            </Group>
          </Section>
        );
      })}

      {summary.entries.length === 0 ? (
        <Text style={styles.hint}>
          No hace falta apuntarlo todo ni pesar la comida: usa platos aproximados o tus comidas guardadas.
        </Text>
      ) : null}
      {summary.approximate ? <Text style={styles.hint}>≈ marca las comidas aproximadas (estimaciones).</Text> : null}

      <Section
        title="Últimos 7 días"
        footer={`Medias de los ${loggedDays} días con registros; los días sin apuntar no cuentan.${
          proteinGoal ? ` Objetivo de proteína cumplido ${proteinDays} de ${loggedDays} días.` : ""
        }`}
      >
        <Group style={styles.padded}>
          <View style={styles.stats}>
            <Stat label="kcal/día" value={formatNumber(Math.round(avg.kcal))} />
            <Stat label="Proteína/día" value={formatNumber(Math.round(avg.p))} unit="g" tone="accent" />
            <Stat label="Carb./día" value={formatNumber(Math.round(avg.c))} unit="g" />
          </View>
          <Text style={styles.chartTitle}>Proteína por día (g)</Text>
          <BarChart
            bars={week.map((d) => ({
              label: WEEKDAYS_SHORT[(fromDayKey(d.day).getDay() + 6) % 7],
              value: Math.round(d.totals.p),
            }))}
          />
        </Group>
      </Section>

      <Group>
        <Row icon="note" label="Mis alimentos y comidas" detail="Alimentos propios, comidas, recetas y batidos" onPress={() => router.push("/nutrition/library")} />
        <Separator />
        <Row icon="flag" label="Objetivos de nutrición" onPress={() => router.push("/nutrition/goals")} />
      </Group>
    </Screen>
  );
}

function describeSource(e: FoodEntry): string {
  switch (e.source.kind) {
    case "food":
      return `${formatNumber(e.source.grams)} g, `;
    default:
      return "";
  }
}

const styles = StyleSheet.create({
  dayNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dayTitle: {
    flex: 1,
    alignItems: "center",
  },
  dayText: {
    ...type.title,
    color: colors.text,
  },
  daySub: {
    ...type.footnote,
    color: colors.textMuted,
  },
  padded: {
    padding: spacing.md,
    gap: spacing.md,
  },
  kcalRow: {
    flexDirection: "row",
  },
  hint: {
    ...type.footnote,
    color: colors.textMuted,
    paddingHorizontal: spacing.xs,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  slotKcal: {
    ...type.metric,
    fontSize: 18,
    color: colors.textMuted,
  },
  stats: {
    flexDirection: "row",
    gap: spacing.md,
  },
  chartTitle: {
    ...type.subheadStrong,
    color: colors.text,
  },
});
