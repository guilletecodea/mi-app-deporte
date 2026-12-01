import { useEffect, useState } from "react";
import { Image, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { getPhoto } from "@/lib/photo-store";
import { colors, radius, type } from "@/theme";

/** Muestra una foto de progreso guardada en el dispositivo. */
export function PhotoImage({ id, aspect, style }: { id: string; aspect: number; style?: StyleProp<ViewStyle> }) {
  const [url, setUrl] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;
    getPhoto(id).then((blob) => {
      if (cancelled) return;
      if (!blob) {
        setMissing(true);
        return;
      }
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id]);

  return (
    <View style={[styles.frame, { aspectRatio: aspect }, style]}>
      {url ? (
        <Image source={{ uri: url }} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityLabel="Foto de progreso" />
      ) : missing ? (
        <Text style={styles.missing}>Foto no disponible en este dispositivo</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    backgroundColor: colors.surfacePressed,
    borderRadius: radius.sm,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  missing: {
    ...type.caption,
    color: colors.textMuted,
    textAlign: "center",
    padding: 8,
  },
});
