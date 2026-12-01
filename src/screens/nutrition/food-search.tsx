import { useMemo, useState } from "react";
import { Platform, StyleSheet, TextInput, View } from "react-native";

import { Group, Row, Separator } from "@/components/group";
import { Icon } from "@/components/icon";
import { formatMacros } from "@/features/nutrition/format";
import { useAllFoods, useNutritionStore } from "@/features/nutrition/store";
import type { Food } from "@/features/nutrition/types";
import { colors, radius, spacing, touchTarget, type } from "@/theme";

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

/** Buscador de alimentos: favoritos primero; muestra los nutrientes por 100 g. */
export function FoodSearch({ onSelect, limit = 30 }: { onSelect: (food: Food) => void; limit?: number }) {
  const foods = useAllFoods();
  const favorites = useNutritionStore((s) => s.favoriteFoods);
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = normalize(query.trim());
    return foods
      .filter((f) => !q || normalize(f.name).includes(q))
      .sort((a, b) => Number(favorites.includes(b.id)) - Number(favorites.includes(a.id)))
      .slice(0, limit);
  }, [foods, favorites, query, limit]);

  return (
    <View style={styles.wrap}>
      <View style={styles.search}>
        <Icon name="search" size={20} color={colors.textMuted} />
        <TextInput
          accessibilityLabel="Buscar alimento"
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar alimento"
          placeholderTextColor={colors.textFaint}
          autoCorrect={false}
          style={styles.input}
        />
      </View>
      <Group>
        {results.map((f, i) => (
          <View key={f.id}>
            {i > 0 ? <Separator /> : null}
            <Row
              label={f.name}
              detail={`Por 100 ${f.base}: ${formatMacros(f.per100)}`}
              onPress={() => onSelect(f)}
              right={favorites.includes(f.id) ? <Icon name="star" size={16} color={colors.live} filled /> : undefined}
              chevron
            />
          </View>
        ))}
      </Group>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: touchTarget,
  },
  input: {
    ...type.body,
    flex: 1,
    color: colors.text,
    minHeight: touchTarget,
    ...(Platform.OS === "web" ? { outlineStyle: "none" as never } : null),
  },
});
