import { formatNumber } from "@/lib/format";

import type { TestUnit } from "./types";

/** Valor legible: 95 s → "1:35"; 42 cm → "42 cm". */
export function formatTestValue(value: number, unit: TestUnit): string {
  switch (unit) {
    case "tiempo": {
      const total = Math.round(value);
      const h = Math.floor(total / 3600);
      const m = Math.floor((total % 3600) / 60);
      const s = String(total % 60).padStart(2, "0");
      return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
    }
    case "reps":
      return `${formatNumber(value, 0)} reps`;
    case "segundos":
      return `${formatNumber(value, 2)} s`;
    case "cm":
      return `${formatNumber(value)} cm`;
    case "metros":
      return `${formatNumber(value, 0)} m`;
    case "kmh":
      return `${formatNumber(value)} km/h`;
    case "kg":
      return `${formatNumber(value)} kg`;
  }
}

/** "1:35" o "1:02:10" → segundos. Devuelve null si no es válido. */
export function parseTime(text: string): number | null {
  const parts = text.trim().split(":").map((p) => p.trim());
  if (parts.length === 0 || parts.length > 3 || parts.some((p) => !/^\d+([.,]\d+)?$/.test(p))) return null;
  const nums = parts.map((p) => Number(p.replace(",", ".")));
  return nums.reduce((acc, n) => acc * 60 + n, 0);
}
