import { formatNumber } from "@/lib/format";

import type { Macros } from "./types";

/** "520 kcal, P 32 g, C 60 g, G 14 g" */
export function formatMacros(m: Macros): string {
  return `${Math.round(m.kcal)} kcal, P ${formatNumber(m.p, 0)} g, C ${formatNumber(m.c, 0)} g, G ${formatNumber(m.f, 0)} g`;
}
