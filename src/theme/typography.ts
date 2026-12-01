import type { TextStyle } from "react-native";

/**
 * Display y cifras: Barlow Condensed (tipografía de dorsal / marcador).
 * Texto corrido: fuente del sistema (SF en iPhone) por legibilidad.
 * Los nombres deben coincidir con las claves cargadas en useFonts (src/app/_layout.tsx).
 */
export const fonts = {
  display: "BarlowCondensed_700Bold",
  displaySemi: "BarlowCondensed_600SemiBold",
} as const;

export const type = {
  wordmark: { fontFamily: fonts.display, fontSize: 56, lineHeight: 54, letterSpacing: 0.5 },
  largeTitle: { fontFamily: fonts.display, fontSize: 40, lineHeight: 42 },
  title: { fontFamily: fonts.display, fontSize: 28, lineHeight: 30 },
  headline: { fontFamily: fonts.displaySemi, fontSize: 22, lineHeight: 26 },
  metricLarge: {
    fontFamily: fonts.displaySemi,
    fontSize: 34,
    lineHeight: 36,
    fontVariant: ["tabular-nums"],
  },
  metric: {
    fontFamily: fonts.displaySemi,
    fontSize: 22,
    lineHeight: 26,
    fontVariant: ["tabular-nums"],
  },
  body: { fontSize: 17, lineHeight: 24 },
  bodyStrong: { fontSize: 17, lineHeight: 24, fontWeight: "600" },
  subhead: { fontSize: 15, lineHeight: 20 },
  subheadStrong: { fontSize: 15, lineHeight: 20, fontWeight: "600" },
  footnote: { fontSize: 13, lineHeight: 18 },
  caption: { fontSize: 12, lineHeight: 16 },
} as const satisfies Record<string, TextStyle>;
