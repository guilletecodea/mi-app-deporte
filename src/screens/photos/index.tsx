import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/button";
import { Chip } from "@/components/chip";
import { EmptyState } from "@/components/empty-state";
import { Group, Section } from "@/components/group";
import { PhotoImage } from "@/components/photo-image";
import { Screen } from "@/components/screen";
import { useBodyStore } from "@/features/body/store";
import { PHOTO_POSES, PHOTO_POSE_LABELS, type PhotoEntry, type PhotoPose } from "@/features/body/types";
import { confirmAction, notify } from "@/lib/confirm";
import { fromDayKey, toDayKey } from "@/lib/dates";
import { createId } from "@/lib/id";
import { pickImage } from "@/lib/image";
import { formatDate, formatLongDate } from "@/lib/format";
import { deletePhoto, photosSupported, putPhoto } from "@/lib/photo-store";
import { colors, radius, spacing, type } from "@/theme";

const ASPECT = 3 / 4;

/** Fotos de progreso privadas: se guardan solo en este dispositivo. */
export function Photos() {
  const photos = useBodyStore((s) => s.photos);
  const addPhoto = useBodyStore((s) => s.addPhoto);
  const removePhoto = useBodyStore((s) => s.removePhoto);
  const [pose, setPose] = useState<PhotoPose>("frontal");
  const [beforeId, setBeforeId] = useState<string | null>(null);
  const [afterId, setAfterId] = useState<string | null>(null);
  const [viewing, setViewing] = useState<PhotoEntry | null>(null);
  const [busy, setBusy] = useState(false);

  const ofPose = photos.filter((p) => p.pose === pose);
  const before = ofPose.find((p) => p.id === beforeId) ?? ofPose[0];
  const after = ofPose.find((p) => p.id === afterId) ?? ofPose[ofPose.length - 1];

  const add = async (p: PhotoPose) => {
    try {
      setBusy(true);
      const picked = await pickImage();
      if (!picked) return;
      const id = createId();
      await putPhoto(id, picked.blob);
      addPhoto({ id, day: toDayKey(), pose: p, width: picked.width, height: picked.height });
      setPose(p);
    } catch (error) {
      notify("No se pudo guardar la foto", (error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (photo: PhotoEntry) => {
    const ok = await confirmAction("Borrar foto", "La foto se eliminará de este dispositivo.", "Borrar");
    if (!ok) return;
    await deletePhoto(photo.id);
    removePhoto(photo.id);
    setViewing(null);
  };

  // Línea temporal: fechas con sus fotos.
  const days = [...new Set(photos.map((p) => p.day))].sort((a, b) => b.localeCompare(a));

  if (!photosSupported) {
    return (
      <Screen>
        <EmptyState title="Fotos no disponibles" body="Las fotos de progreso funcionan en la versión instalada desde Safari." />
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={styles.privacy}>
        Tus fotos se guardan solo en este iPhone. No se suben a ningún sitio y no van en la copia de seguridad.
      </Text>

      <View style={styles.addRow}>
        {PHOTO_POSES.map((p) => (
          <Button
            key={p}
            label={PHOTO_POSE_LABELS[p]}
            icon="plus"
            variant="secondary"
            disabled={busy}
            style={styles.addButton}
            onPress={() => add(p)}
          />
        ))}
      </View>

      {viewing ? (
        <Section title={`${PHOTO_POSE_LABELS[viewing.pose]}, ${formatLongDate(fromDayKey(viewing.day)).toLowerCase()}`}>
          <PhotoImage id={viewing.id} aspect={viewing.width / viewing.height} />
          <View style={styles.viewerActions}>
            <Button label="Cerrar" variant="secondary" onPress={() => setViewing(null)} />
            <Button label="Borrar foto" variant="danger" icon="trash" onPress={() => remove(viewing)} />
          </View>
        </Section>
      ) : null}

      {photos.length === 0 ? (
        <EmptyState
          title="Empieza tu archivo de progreso"
          body="Haz una foto frontal, otra lateral y otra de espalda, con la misma luz y a la misma hora. Repite cada 2–4 semanas para comparar."
        />
      ) : (
        <>
          <Section title="Comparar">
            <View style={styles.chips}>
              {PHOTO_POSES.map((p) => (
                <Chip key={p} label={PHOTO_POSE_LABELS[p]} selected={pose === p} onPress={() => setPose(p)} />
              ))}
            </View>
            {ofPose.length >= 2 && before && after ? (
              <>
                <View style={styles.compare}>
                  <View style={styles.compareCol}>
                    <PhotoImage id={before.id} aspect={ASPECT} />
                    <Text style={styles.caption}>Antes, {formatDate(fromDayKey(before.day))}</Text>
                  </View>
                  <View style={styles.compareCol}>
                    <PhotoImage id={after.id} aspect={ASPECT} />
                    <Text style={styles.caption}>Después, {formatDate(fromDayKey(after.day))}</Text>
                  </View>
                </View>
                <Group style={styles.padded}>
                  <Text style={styles.caption}>Elige las fechas:</Text>
                  <View style={styles.chips}>
                    {ofPose.map((p) => (
                      <Chip
                        key={`b-${p.id}`}
                        label={`Antes ${formatDate(fromDayKey(p.day))}`}
                        selected={before.id === p.id}
                        onPress={() => setBeforeId(p.id)}
                      />
                    ))}
                  </View>
                  <View style={styles.chips}>
                    {ofPose.map((p) => (
                      <Chip
                        key={`a-${p.id}`}
                        label={`Después ${formatDate(fromDayKey(p.day))}`}
                        selected={after.id === p.id}
                        onPress={() => setAfterId(p.id)}
                      />
                    ))}
                  </View>
                </Group>
              </>
            ) : (
              <Text style={styles.caption}>
                Necesitas al menos dos fotos «{PHOTO_POSE_LABELS[pose]}» de fechas distintas para comparar.
              </Text>
            )}
          </Section>

          <Section title="Evolución">
            {days.map((day) => (
              <View key={day} style={styles.day}>
                <Text style={styles.dayTitle}>{formatLongDate(fromDayKey(day))}</Text>
                <View style={styles.thumbs}>
                  {photos
                    .filter((p) => p.day === day)
                    .map((p) => (
                      <Pressable
                        key={p.id}
                        accessibilityRole="button"
                        accessibilityLabel={`Ver foto ${PHOTO_POSE_LABELS[p.pose]}`}
                        style={styles.thumb}
                        onPress={() => setViewing(p)}
                      >
                        <PhotoImage id={p.id} aspect={ASPECT} />
                        <Text style={styles.caption}>{PHOTO_POSE_LABELS[p.pose]}</Text>
                      </Pressable>
                    ))}
                </View>
              </View>
            ))}
          </Section>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  privacy: {
    ...type.footnote,
    color: colors.textMuted,
    paddingHorizontal: spacing.xs,
  },
  addRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  addButton: {
    flex: 1,
    paddingHorizontal: spacing.xs,
  },
  viewerActions: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  compare: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  compareCol: {
    flex: 1,
    gap: spacing.xs,
  },
  padded: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  caption: {
    ...type.footnote,
    color: colors.textMuted,
  },
  day: {
    gap: spacing.sm,
  },
  dayTitle: {
    ...type.subheadStrong,
    color: colors.text,
  },
  thumbs: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  thumb: {
    width: "31%",
    gap: spacing.xs,
    borderRadius: radius.sm,
  },
});
