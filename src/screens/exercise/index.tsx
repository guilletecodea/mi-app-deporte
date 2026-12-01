import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Linking, StyleSheet, Text, View } from "react-native";

import { Button, IconButton } from "@/components/button";
import { TextField } from "@/components/fields";
import { Group, Row, Section, Separator } from "@/components/group";
import { LineChart } from "@/components/line-chart";
import { Screen } from "@/components/screen";
import { Stat } from "@/components/stat";
import { useExercise, useExerciseLookup, useExercisesStore } from "@/features/exercises/store";
import { EQUIPMENT_LABELS, MOVEMENT_LABELS, MUSCLE_LABELS } from "@/features/exercises/types";
import { formatSet, useExerciseBests, useExerciseSessions } from "@/features/workouts/hooks";
import { workingSets } from "@/features/workouts/stats";
import { confirmAction } from "@/lib/confirm";
import { formatDate, formatKg, formatNumber } from "@/lib/format";
import { colors, radius, spacing, type } from "@/theme";

export function ExerciseDetail({ id }: { id: string }) {
  const router = useRouter();
  const exercise = useExercise(id);
  const lookup = useExerciseLookup();
  const favorites = useExercisesStore((s) => s.favorites);
  const toggleFavorite = useExercisesStore((s) => s.toggleFavorite);
  const setVideoUrl = useExercisesStore((s) => s.setVideoUrl);
  const removeCustom = useExercisesStore((s) => s.removeCustom);
  const sessions = useExerciseSessions(id);
  const bests = useExerciseBests(id);
  const [editingVideo, setEditingVideo] = useState(false);
  const [videoDraft, setVideoDraft] = useState(exercise.videoUrl ?? "");
  const isFavorite = favorites.includes(id);

  const chartPoints = sessions
    .filter((s) => s.bests.bestE1RM > 0)
    .map((s) => ({ x: s.date, y: s.bests.bestE1RM }));

  const openVideo = () => {
    const url =
      exercise.videoUrl ??
      `https://www.youtube.com/results?search_query=${encodeURIComponent(`${exercise.name} técnica`)}`;
    Linking.openURL(url);
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: "",
          headerRight: () => (
            <IconButton
              icon="star"
              label={isFavorite ? "Quitar de favoritos" : "Añadir a favoritos"}
              color={isFavorite ? colors.live : colors.text}
              filled={isFavorite}
              onPress={() => toggleFavorite(id)}
            />
          ),
        }}
      />
      <Screen>
        <View style={styles.hero}>
          <Text style={styles.name} accessibilityRole="header">
            {exercise.name}
          </Text>
          <Text style={styles.meta}>
            {MUSCLE_LABELS[exercise.primary]}, {EQUIPMENT_LABELS[exercise.equipment].toLowerCase()},{" "}
            {MOVEMENT_LABELS[exercise.movement].toLowerCase()}
            {exercise.unilateral ? ", unilateral" : ""}
          </Text>
        </View>

        {sessions.length > 0 ? (
          <Section title="Tu evolución">
            <Group style={styles.padded}>
              <View style={styles.stats}>
                <Stat label="Peso máximo" value={formatNumber(bests.maxWeight)} unit="kg" />
                <Stat label="1RM estimado" value={formatNumber(bests.bestE1RM)} unit="kg" tone="accent" />
                <Stat label="Sesiones" value={String(sessions.length)} />
              </View>
              {bests.bestSet ? (
                <Text style={styles.footnote}>Mejor serie: {formatSet(bests.bestSet)}</Text>
              ) : null}
              {chartPoints.length > 1 ? (
                <View style={styles.chart}>
                  <Text style={styles.chartTitle}>1RM estimado por sesión</Text>
                  <LineChart points={chartPoints} formatValue={(v) => formatKg(Math.round(v))} />
                </View>
              ) : null}
            </Group>
          </Section>
        ) : null}

        {sessions.length > 0 ? (
          <Section title="Historial">
            <Group>
              {sessions.slice(0, 15).map((s, i) => (
                <View key={s.workoutId}>
                  {i > 0 ? <Separator /> : null}
                  <Row
                    label={formatDate(s.date)}
                    detail={workingSets({ id: "", exerciseId: id, notes: "", sets: s.sets })
                      .map(formatSet)
                      .join(", ") || "Solo calentamiento"}
                    onPress={() => router.push({ pathname: "/history/[id]", params: { id: s.workoutId } })}
                  />
                </View>
              ))}
            </Group>
          </Section>
        ) : null}

        <Section title="Demostración">
          <Group>
            <Row
              icon="video"
              label={exercise.videoUrl ? "Ver mi vídeo" : "Buscar vídeo de técnica"}
              detail={exercise.videoUrl ? undefined : "Abre YouTube con la búsqueda del ejercicio"}
              onPress={openVideo}
            />
            <Separator />
            <Row
              icon="link"
              label={exercise.videoUrl ? "Cambiar enlace del vídeo" : "Guardar un vídeo propio"}
              onPress={() => setEditingVideo((v) => !v)}
            />
          </Group>
          {editingVideo ? (
            <View style={styles.videoForm}>
              <TextField
                value={videoDraft}
                onChange={setVideoDraft}
                placeholder="https://…"
                accessibilityLabel="Enlace del vídeo"
              />
              <Button
                label="Guardar enlace"
                onPress={() => {
                  setVideoUrl(id, videoDraft);
                  setEditingVideo(false);
                }}
              />
            </View>
          ) : null}
        </Section>

        {exercise.technique ? (
          <Section title="Técnica">
            <Text style={styles.body}>{exercise.technique}</Text>
          </Section>
        ) : null}

        {exercise.steps.length > 0 ? (
          <Section title="Ejecución">
            <View style={styles.list}>
              {exercise.steps.map((step, i) => (
                <View key={i} style={styles.step}>
                  <Text style={styles.stepNumber}>{i + 1}</Text>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
            </View>
          </Section>
        ) : null}

        {exercise.mistakes.length > 0 ? (
          <Section title="Errores habituales">
            <View style={styles.list}>
              {exercise.mistakes.map((m, i) => (
                <Text key={i} style={styles.body}>
                  {m}
                </Text>
              ))}
            </View>
          </Section>
        ) : null}

        {exercise.secondary.length > 0 ? (
          <Section title="Músculos secundarios">
            <Text style={styles.body}>{exercise.secondary.map((m) => MUSCLE_LABELS[m]).join(", ")}</Text>
          </Section>
        ) : null}

        {exercise.alternatives.length > 0 ? (
          <Section title="Alternativas">
            <Group>
              {exercise.alternatives.map((altId, i) => {
                const alt = lookup(altId);
                return (
                  <View key={altId}>
                    {i > 0 ? <Separator /> : null}
                    <Row
                      label={alt.name}
                      detail={EQUIPMENT_LABELS[alt.equipment]}
                      onPress={() => router.push({ pathname: "/exercises/[id]", params: { id: altId } })}
                    />
                  </View>
                );
              })}
            </Group>
          </Section>
        ) : null}

        {exercise.custom && exercise.name !== "Ejercicio eliminado" ? (
          <View style={styles.actions}>
            <Button
              label="Editar ejercicio"
              variant="secondary"
              icon="edit"
              onPress={() => router.push({ pathname: "/exercises/edit", params: { id } })}
            />
            <Button
              label="Eliminar ejercicio"
              variant="danger"
              icon="trash"
              onPress={async () => {
                const ok = await confirmAction(
                  "Eliminar ejercicio",
                  "Se quitará de la biblioteca. Tu historial con este ejercicio se conserva.",
                  "Eliminar",
                );
                if (ok) {
                  removeCustom(id);
                  router.back();
                }
              }}
            />
          </View>
        ) : null}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  name: {
    ...type.largeTitle,
    color: colors.text,
  },
  meta: {
    ...type.subhead,
    color: colors.textMuted,
  },
  padded: {
    padding: spacing.md,
    gap: spacing.md,
  },
  stats: {
    flexDirection: "row",
    gap: spacing.md,
  },
  footnote: {
    ...type.footnote,
    color: colors.textMuted,
  },
  chart: {
    gap: spacing.sm,
  },
  chartTitle: {
    ...type.subheadStrong,
    color: colors.text,
  },
  videoForm: {
    gap: spacing.sm,
  },
  body: {
    ...type.body,
    color: colors.text,
    paddingHorizontal: spacing.xs,
  },
  list: {
    gap: spacing.md,
  },
  step: {
    flexDirection: "row",
    gap: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  stepNumber: {
    ...type.metric,
    color: colors.accent,
    width: 20,
  },
  stepText: {
    ...type.body,
    color: colors.text,
    flex: 1,
  },
  actions: {
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.sm,
  },
});
