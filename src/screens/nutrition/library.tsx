import { useRouter } from "expo-router";
import { View } from "react-native";

import { Button } from "@/components/button";
import { Group, Row, Section, Separator } from "@/components/group";
import { Screen } from "@/components/screen";
import { savedMealMacros } from "@/features/nutrition/calc";
import { formatMacros } from "@/features/nutrition/format";
import { useAllFoods, useFoodLookup, useNutritionStore } from "@/features/nutrition/store";
import { SAVED_KINDS, SAVED_KIND_LABELS } from "@/features/nutrition/types";

const PLURALS = {
  comida: "Comidas habituales",
  receta: "Recetas",
  batido: "Batidos",
  tentempie: "Tentempiés",
} as const;

/** Alimentos propios, favoritos y comidas guardadas (habituales, recetas, batidos, tentempiés). */
export function NutritionLibrary() {
  const router = useRouter();
  const savedMeals = useNutritionStore((s) => s.savedMeals);
  const customFoods = useNutritionStore((s) => s.customFoods);
  const favorites = useNutritionStore((s) => s.favoriteFoods);
  const foods = useAllFoods();
  const lookup = useFoodLookup();
  const favoriteFoods = foods.filter((f) => favorites.includes(f.id));

  return (
    <Screen>
      {SAVED_KINDS.map((kind) => {
        const list = savedMeals.filter((m) => m.kind === kind);
        return (
          <Section key={kind} title={PLURALS[kind]}>
            {list.length > 0 ? (
              <Group>
                {list.map((m, i) => (
                  <View key={m.id}>
                    {i > 0 ? <Separator /> : null}
                    <Row
                      label={m.name}
                      detail={`${m.items.length} ingredientes${m.servings > 1 ? `, ${m.servings} raciones` : ""}. Ración: ${formatMacros(savedMealMacros(m, lookup, 1))}`}
                      onPress={() => router.push({ pathname: "/nutrition/meal", params: { id: m.id } })}
                    />
                  </View>
                ))}
              </Group>
            ) : null}
            <Button
              label={`Nueva: ${SAVED_KIND_LABELS[kind].toLowerCase()}`}
              icon="plus"
              variant="secondary"
              onPress={() => router.push({ pathname: "/nutrition/meal", params: { kind } })}
            />
          </Section>
        );
      })}

      <Section title="Mis alimentos" footer="Alimentos que no están en la lista, con sus valores por 100 g o 100 ml (los de la etiqueta).">
        {customFoods.length > 0 ? (
          <Group>
            {customFoods.map((f, i) => (
              <View key={f.id}>
                {i > 0 ? <Separator /> : null}
                <Row
                  label={f.name}
                  detail={`Por 100 ${f.base}: ${formatMacros(f.per100)}`}
                  onPress={() => router.push({ pathname: "/nutrition/food", params: { id: f.id } })}
                />
              </View>
            ))}
          </Group>
        ) : null}
        <Button label="Nuevo alimento" icon="plus" variant="secondary" onPress={() => router.push("/nutrition/food")} />
      </Section>

      {favoriteFoods.length > 0 ? (
        <Section title="Alimentos favoritos" footer="Aparecen los primeros al buscar.">
          <Group>
            {favoriteFoods.map((f, i) => (
              <View key={f.id}>
                {i > 0 ? <Separator /> : null}
                <Row label={f.name} detail={`Por 100 ${f.base}: ${formatMacros(f.per100)}`} />
              </View>
            ))}
          </Group>
        </Section>
      ) : null}
    </Screen>
  );
}
