import type { HealthDay } from "@/features/recovery/types";

export async function importHealthExport(
  _file: File,
  _sinceDay: string,
  _onProgress: (fraction: number) => void,
): Promise<HealthDay[]> {
  throw new Error("La importación de Apple Salud está disponible en la versión web.");
}
