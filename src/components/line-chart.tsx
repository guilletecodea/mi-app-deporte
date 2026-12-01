import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Line, Path } from "react-native-svg";

import { formatDate } from "@/lib/format";
import { colors, spacing, type } from "@/theme";

export type ChartPoint = { x: number; y: number };

type LineChartProps = {
  points: ChartPoint[];
  height?: number;
  color?: string;
  formatValue: (value: number) => string;
  /** Línea horizontal de referencia (p. ej. peso objetivo). */
  reference?: { value: number; label: string };
};

/** Gráfica de evolución en el tiempo. x = fecha (ms). Muestra máximo, mínimo y último valor. */
export function LineChart({ points, height = 160, color = colors.accent, formatValue, reference }: LineChartProps) {
  const [width, setWidth] = useState(0);

  if (points.length === 0) return null;

  const sorted = [...points].sort((a, b) => a.x - b.x);
  const ys = sorted.map((p) => p.y).concat(reference ? [reference.value] : []);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanY = maxY - minY || Math.max(1, Math.abs(maxY) * 0.1);
  const minX = sorted[0].x;
  const spanX = sorted[sorted.length - 1].x - minX || 1;
  const pad = 8;
  const w = Math.max(0, width - pad * 2);
  const h = height - pad * 2;

  const px = (x: number) => pad + (sorted.length === 1 ? w / 2 : ((x - minX) / spanX) * w);
  const py = (y: number) => pad + h - ((y - minY) / spanY) * h;

  const d = sorted.map((p, i) => `${i === 0 ? "M" : "L"}${px(p.x).toFixed(1)},${py(p.y).toFixed(1)}`).join(" ");
  const last = sorted[sorted.length - 1];

  return (
    <View style={styles.wrap}>
      <Text style={styles.legendText}>
        {sorted.length === 1
          ? formatValue(last.y)
          : `Entre ${formatValue(Math.min(...sorted.map((p) => p.y)))} y ${formatValue(Math.max(...sorted.map((p) => p.y)))}`}
      </Text>
      <View style={{ height }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 ? (
          <Svg width={width} height={height}>
            {reference ? (
              <Line
                x1={pad}
                x2={width - pad}
                y1={py(reference.value)}
                y2={py(reference.value)}
                stroke={colors.live}
                strokeWidth={1}
                strokeDasharray="4 4"
              />
            ) : null}
            <Path d={d} stroke={color} strokeWidth={2.5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            {sorted.length <= 24
              ? sorted.map((p, i) => <Circle key={i} cx={px(p.x)} cy={py(p.y)} r={3} fill={color} />)
              : null}
            <Circle cx={px(last.x)} cy={py(last.y)} r={5} fill={colors.text} />
          </Svg>
        ) : null}
      </View>
      <View style={styles.legend}>
        <Text style={styles.legendText}>{formatDate(sorted[0].x)}</Text>
        {reference ? <Text style={[styles.legendText, { color: colors.live }]}>{reference.label}</Text> : null}
        <Text style={styles.legendText}>{formatDate(last.x)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
  },
  legend: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  legendText: {
    ...type.caption,
    color: colors.textMuted,
  },
});
