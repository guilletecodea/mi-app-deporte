export const DAY_MS = 86_400_000;

/** Lunes 00:00 de la semana de `date`. */
export function startOfWeek(date: Date | number = Date.now()): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const weekday = (d.getDay() + 6) % 7; // 0 = lunes
  d.setDate(d.getDate() - weekday);
  return d;
}

export function startOfDay(date: Date | number = Date.now()): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addDays(date: Date | number, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** 0 = lunes … 6 = domingo. */
export function weekdayIndex(date: Date | number = Date.now()): number {
  return (new Date(date).getDay() + 6) % 7;
}

export function sameDay(a: Date | number, b: Date | number): boolean {
  return startOfDay(a).getTime() === startOfDay(b).getTime();
}

/** "AAAA-MM-DD" en hora local. */
export function toDayKey(date: Date | number = Date.now()): string {
  const d = new Date(date);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function fromDayKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}
