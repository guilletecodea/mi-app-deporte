import { useMemo, useState } from "react";
import { FlatList, Platform, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ChipRow } from "@/components/chip";
import { Row, Separator } from "@/components/group";
import { Icon } from "@/components/icon";
import { useAllExercises, useExercisesStore } from "@/features/exercises/store";
import {
  EQUIPMENT,
  EQUIPMENT_LABELS,
  MUSCLES,
  MUSCLE_LABELS,
  type Equipment,
  type Exercise,
  type Muscle,
} from "@/features/exercises/types";
import { colors, radius, spacing, touchTarget, type } from "@/theme";

type Filter = "favoritos" | "personalizados";
const FILTERS: readonly Filter[] = ["favoritos", "personalizados"];
const FILTER_LABELS: Record<Filter, string> = { favoritos: "Favoritos", personalizados: "Mis ejercicios" };

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

type ExerciseBrowserProps = {
  onSelect: (exercise: Exercise) => void;
  header?: React.ReactElement;
  topInset?: number;
};

/** Lista de ejercicios con buscador y filtros. Se usa en la biblioteca y en el selector. */
export function ExerciseBrowser({ onSelect, header, topInset = 0 }: ExerciseBrowserProps) {
  const insets = useSafeAreaInsets();
  const all = useAllExercises();
  const favorites = useExercisesStore((s) => s.favorites);
  const [query, setQuery] = useState("");
  const [muscle, setMuscle] = useState<Muscle | null>(null);
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [filter, setFilter] = useState<Filter | null>(null);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    return all.filter(
      (e) =>
        (!q || normalize(e.name).includes(q)) &&
        (!muscle || e.primary === muscle) &&
        (!equipment || e.equipment === equipment) &&
        (filter !== "favoritos" || favorites.includes(e.id)) &&
        (filter !== "personalizados" || e.custom),
    );
  }, [all, query, muscle, equipment, filter, favorites]);

  return (
    <FlatList
      style={styles.list}
      data={results}
      keyExtractor={(e) => e.id}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={{ paddingTop: topInset, paddingBottom: insets.bottom + spacing.xxl }}
      ListHeaderComponent={
        <View style={styles.header}>
          {header}
          <View style={styles.search}>
            <Icon name="search" size={20} color={colors.textMuted} />
            <TextInput
              accessibilityLabel="Buscar ejercicio"
              value={query}
              onChangeText={setQuery}
              placeholder="Buscar ejercicio"
              placeholderTextColor={colors.textFaint}
              autoCorrect={false}
              style={styles.searchInput}
              clearButtonMode="while-editing"
            />
          </View>
          <View style={styles.filters}>
            <ChipRow options={MUSCLES} value={muscle} onChange={setMuscle} labels={MUSCLE_LABELS} allLabel="Todos los músculos" />
            <ChipRow
              options={EQUIPMENT}
              value={equipment}
              onChange={setEquipment}
              labels={EQUIPMENT_LABELS}
              allLabel="Todo el material"
            />
            <ChipRow options={FILTERS} value={filter} onChange={setFilter} labels={FILTER_LABELS} allLabel="Toda la biblioteca" />
          </View>
          <Text style={styles.count}>
            {results.length === 1 ? "1 ejercicio" : `${results.length} ejercicios`}
          </Text>
        </View>
      }
      ListEmptyComponent={
        <Text style={styles.empty}>
          No hay ejercicios con estos filtros. Quita algún filtro o crea un ejercicio propio.
        </Text>
      }
      renderItem={({ item, index }) => (
        <View
          style={[
            styles.item,
            index === 0 && styles.first,
            index === results.length - 1 && styles.last,
          ]}
        >
          {index > 0 ? <Separator /> : null}
          <Row
            label={item.name}
            detail={`${MUSCLE_LABELS[item.primary]}, ${EQUIPMENT_LABELS[item.equipment].toLowerCase()}`}
            onPress={() => onSelect(item)}
            right={
              favorites.includes(item.id) ? (
                <Icon name="star" size={18} color={colors.live} filled />
              ) : undefined
            }
            chevron
          />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  search: {
    marginHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: touchTarget,
  },
  searchInput: {
    ...type.body,
    flex: 1,
    color: colors.text,
    minHeight: touchTarget,
    ...(Platform.OS === "web" ? { outlineStyle: "none" as never } : null),
  },
  filters: {
    gap: spacing.sm,
  },
  count: {
    ...type.footnote,
    color: colors.textMuted,
    paddingHorizontal: spacing.lg,
  },
  empty: {
    ...type.subhead,
    color: colors.textMuted,
    paddingHorizontal: spacing.lg,
  },
  item: {
    marginHorizontal: spacing.md,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  first: {
    borderTopLeftRadius: radius.md,
    borderTopRightRadius: radius.md,
  },
  last: {
    borderBottomLeftRadius: radius.md,
    borderBottomRightRadius: radius.md,
  },
});
