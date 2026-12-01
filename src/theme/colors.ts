/**
 * Paleta ATHLETIC OS. Identidad oscura fija (userInterfaceStyle: "dark").
 * Inspirada en un estadio de noche: pista de tartán, líneas de calle en tiza
 * y el amarillo del cronometraje oficial.
 */
export const palette = {
  /** Fondo: azul noche de estadio (no negro). */
  night: "#0E1830",
  /** Superficie elevada: grupos, filas. */
  surface: "#16233F",
  /** Superficie pulsada / resaltada. */
  raised: "#1E2E52",
  /** Texto principal y líneas de calle. */
  chalk: "#EEF2F6",
  /** Texto secundario. */
  muted: "#8E9AB3",
  /** Acento de marca: tartán de pista. Solo tamaños grandes sobre `night`. */
  tartan: "#C8503A",
  /** Estados en vivo (cronómetro, sesión activa). Reservado. */
  timing: "#F2C14E",
} as const;

export const colors = {
  background: palette.night,
  surface: palette.surface,
  surfacePressed: palette.raised,
  text: palette.chalk,
  textMuted: palette.muted,
  accent: palette.tartan,
  onAccent: palette.chalk,
  live: palette.timing,
  separator: "rgba(238, 242, 246, 0.12)",
} as const;
