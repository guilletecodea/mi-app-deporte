const dateFmt = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short" });
const longDateFmt = new Intl.DateTimeFormat("es-ES", {
  weekday: "long",
  day: "numeric",
  month: "long",
});
const weekdayFmt = new Intl.DateTimeFormat("es-ES", { weekday: "long" });

export const WEEKDAYS_SHORT = ["L", "M", "X", "J", "V", "S", "D"] as const;
export const WEEKDAYS = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
] as const;

export function formatDate(date: Date | number): string {
  return dateFmt.format(date).replace(".", "");
}

export function formatLongDate(date: Date | number): string {
  const s = longDateFmt.format(date);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function formatWeekday(date: Date | number): string {
  const s = weekdayFmt.format(date);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** 3725 → "1:02:05"; 125 → "2:05". */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

/** 4500 → "1 h 15 min"; 1800 → "30 min". */
export function formatDuration(totalSeconds: number): string {
  const minutes = Math.round(totalSeconds / 60);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** Número con coma decimal y sin ceros sobrantes: 82.5 → "82,5". */
export function formatNumber(value: number, maxDecimals = 1): string {
  return value.toLocaleString("es-ES", { maximumFractionDigits: maxDecimals });
}

export function formatKg(value: number): string {
  return `${formatNumber(value)} kg`;
}

/** Volumen grande: 12850 → "12.850 kg"; 125000 → "125 t". */
export function formatVolume(kg: number): string {
  if (kg >= 100_000) return `${formatNumber(kg / 1000, 0)} t`;
  return `${formatNumber(Math.round(kg), 0)} kg`;
}

/** Acepta "82,5" o "82.5". Devuelve null si está vacío o no es un número. */
export function parseDecimal(text: string): number | null {
  const normalized = text.replace(",", ".").trim();
  if (normalized === "") return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}
