import { StyleSheet, View } from "react-native";

import { colors } from "@/theme";

type LaneMarkProps = {
  size?: number;
};

/** Radios de las calles como fracción del tamaño (curva de pista desde la esquina inferior izquierda). */
const LANES = [0.35, 0.5, 0.65, 0.8];

/**
 * Símbolo de ATHLETIC OS: la curva de una pista de atletismo.
 * Mismo dibujo que assets/brand/icon.svg (icono de la app).
 */
export function LaneMark({ size = 56 }: LaneMarkProps) {
  const stroke = Math.max(2, Math.round(size * 0.045));

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel="ATHLETIC OS"
      style={[styles.tile, { width: size, height: size, borderRadius: size * 0.22 }]}
    >
      {LANES.map((fraction) => {
        const r = size * fraction;
        return (
          <View
            key={fraction}
            style={[
              styles.lane,
              {
                width: r * 2,
                height: r * 2,
                borderRadius: r,
                borderWidth: stroke,
                left: -r,
                top: size - r,
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    backgroundColor: colors.accent,
    overflow: "hidden",
  },
  lane: {
    position: "absolute",
    borderColor: colors.onAccent,
  },
});
