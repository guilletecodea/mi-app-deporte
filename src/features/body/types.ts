export type WeightEntry = {
  id: string;
  /** "AAAA-MM-DD" */
  day: string;
  kg: number;
};

export const MEASURES = [
  "pecho",
  "cintura",
  "hombros",
  "brazoRelajado",
  "brazoContraido",
  "antebrazo",
  "muslo",
  "gemelo",
] as const;
export type MeasureKey = (typeof MEASURES)[number];

export const MEASURE_LABELS: Record<MeasureKey, string> = {
  pecho: "Pecho",
  cintura: "Cintura",
  hombros: "Hombros",
  brazoRelajado: "Brazo relajado",
  brazoContraido: "Brazo contraído",
  antebrazo: "Antebrazo",
  muslo: "Muslo",
  gemelo: "Gemelo",
};

/** Medidas en centímetros de un día. Solo se guardan las que se rellenan. */
export type MeasurementEntry = {
  id: string;
  day: string;
  values: Partial<Record<MeasureKey, number>>;
};

export const PHOTO_POSES = ["frontal", "lateral", "espalda"] as const;
export type PhotoPose = (typeof PHOTO_POSES)[number];

export const PHOTO_POSE_LABELS: Record<PhotoPose, string> = {
  frontal: "Frontal",
  lateral: "Lateral",
  espalda: "Espalda",
};

/** Datos de una foto. La imagen está aparte, en el almacén de fotos del dispositivo, con el mismo id. */
export type PhotoEntry = {
  id: string;
  day: string;
  pose: PhotoPose;
  width: number;
  height: number;
};
