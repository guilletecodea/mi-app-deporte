import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Ellipse, G, Rect } from "react-native-svg";

import type { Muscle } from "@/features/exercises/types";
import { colors, spacing, type } from "@/theme";

type Shape =
  | { kind: "e"; cx: number; cy: number; rx: number; ry: number }
  | { kind: "r"; x: number; y: number; w: number; h: number; r: number };

const e = (cx: number, cy: number, rx: number, ry: number): Shape => ({ kind: "e", cx, cy, rx, ry });
const r = (x: number, y: number, w: number, h: number, rr = 4): Shape => ({ kind: "r", x, y, w, h, r: rr });
const pair = (cx: number, cy: number, rx: number, ry: number): Shape[] => [e(cx, cy, rx, ry), e(100 - cx, cy, rx, ry)];

/** Silueta común (sin músculos). Figura de 100 × 220. */
const SILHOUETTE: Shape[] = [
  r(45, 24, 10, 10, 3),
  r(29, 32, 42, 60, 12),
  r(32, 86, 36, 20, 8),
  r(16, 34, 13, 42, 6),
  r(71, 34, 13, 42, 6),
  r(12, 72, 11, 40, 5),
  r(77, 72, 11, 40, 5),
  r(33, 102, 16, 60, 7),
  r(51, 102, 16, 60, 7),
  r(35, 158, 12, 52, 6),
  r(53, 158, 12, 52, 6),
];

const FRONT: Partial<Record<Muscle, Shape[]>> = {
  hombros: pair(30, 40, 7.5, 7),
  pecho: pair(41, 50, 9, 7.5),
  biceps: pair(22.5, 56, 5, 11),
  antebrazos: pair(17.5, 90, 4.5, 13),
  abdominales: [r(42, 60, 16, 28, 4)],
  cuadriceps: pair(41, 128, 7, 21),
  gemelos: pair(41, 180, 4.5, 15),
};

const BACK: Partial<Record<Muscle, Shape[]>> = {
  espalda: [e(50, 38, 13, 6), ...pair(40, 58, 8.5, 14)],
  hombros: pair(30, 40, 7.5, 7),
  triceps: pair(22.5, 56, 5, 11),
  antebrazos: pair(17.5, 90, 4.5, 13),
  lumbar: [r(43, 74, 14, 14, 4)],
  gluteos: pair(42, 97, 8, 8.5),
  isquios: pair(41, 132, 6.5, 19),
  gemelos: pair(41, 177, 5.5, 15),
};

function renderShape(s: Shape, key: string, fill: string) {
  return s.kind === "e" ? (
    <Ellipse key={key} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} fill={fill} />
  ) : (
    <Rect key={key} x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r} fill={fill} />
  );
}

function Figure({ muscles, data, max, label }: { muscles: Partial<Record<Muscle, Shape[]>>; data: Partial<Record<Muscle, number>>; max: number; label: string }) {
  return (
    <View style={styles.figure}>
      <Svg viewBox="0 0 100 220" width="100%" height="100%" accessibilityLabel={`Mapa muscular, vista ${label}`}>
        <G>
          <Circle cx={50} cy={14} r={10} fill={colors.surfacePressed} />
          {SILHOUETTE.map((s, i) => renderShape(s, `s${i}`, colors.surfacePressed))}
          {(Object.entries(muscles) as [Muscle, Shape[]][]).map(([m, shapes]) => {
            const value = data[m] ?? 0;
            const fill = value > 0 ? withAlpha(colors.accent, 0.25 + 0.75 * Math.min(1, value / max)) : "rgba(238, 242, 246, 0.08)";
            return shapes.map((s, i) => renderShape(s, `${m}${i}`, fill));
          })}
        </G>
      </Svg>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

function withAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha.toFixed(2)})`;
}

/** Mapa anatómico frontal y posterior coloreado por series de cada músculo. */
export function BodyMap({ data }: { data: Partial<Record<Muscle, number>> }) {
  const max = Math.max(1, ...Object.values(data).map((v) => v ?? 0));
  return (
    <View style={styles.wrap}>
      <View style={styles.figures}>
        <Figure muscles={FRONT} data={data} max={max} label="Frontal" />
        <Figure muscles={BACK} data={data} max={max} label="Posterior" />
      </View>
      <Text style={styles.legend}>Cuanto más intenso el color, más series. Gris: sin trabajar.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  figures: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  figure: {
    width: "42%",
    aspectRatio: 100 / 236,
    alignItems: "center",
  },
  label: {
    ...type.footnote,
    color: colors.textMuted,
  },
  legend: {
    ...type.caption,
    color: colors.textMuted,
    textAlign: "center",
  },
});
