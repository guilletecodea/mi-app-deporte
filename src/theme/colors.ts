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
  /** Estados en vivo (cronómetro, sesión activa). */
  timing: "#F2C14E",
  /** Errores y acciones destructivas. */
  danger: "#F07167",
} as const;

export const colors = {
  background: palette.night,
  surface: palette.surface,
  surfacePressed: palette.raised,
  text: palette.chalk,
  textMuted: palette.muted,
  /** Texto terciario / placeholders. */
  textFaint: "#5D6B88",
  accent: palette.tartan,
  /** Fondo de series completadas. */
  accentSoft: "rgba(200, 80, 58, 0.16)",
  onAccent: palette.chalk,
  live: palette.timing,
  onLive: palette.night,
  danger: palette.danger,
  separator: "rgba(238, 242, 246, 0.12)",
  input: "rgba(238, 242, 246, 0.07)",
} as const;
