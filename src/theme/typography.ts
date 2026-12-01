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
  title: { fontFamily: fonts.display, fontSize: 32, lineHeight: 34 },
  metric: {
    fontFamily: fonts.displaySemi,
    fontSize: 22,
    lineHeight: 26,
    fontVariant: ["tabular-nums"],
  },
  body: { fontSize: 17, lineHeight: 24 },
  footnote: { fontSize: 13, lineHeight: 18 },
} as const satisfies Record<string, TextStyle>;
