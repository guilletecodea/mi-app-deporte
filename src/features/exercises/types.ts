export const MUSCLES = [
  "pecho",
  "espalda",
  "hombros",
  "biceps",
  "triceps",
  "antebrazos",
  "cuadriceps",
  "isquios",
  "gluteos",
  "gemelos",
  "abdominales",
  "lumbar",
] as const;
export type Muscle = (typeof MUSCLES)[number];

export const MUSCLE_LABELS: Record<Muscle, string> = {
  pecho: "Pecho",
  espalda: "Espalda",
  hombros: "Hombros",
  biceps: "Bíceps",
  triceps: "Tríceps",
  antebrazos: "Antebrazos",
  cuadriceps: "Cuádriceps",
  isquios: "Isquiotibiales",
  gluteos: "Glúteos",
  gemelos: "Gemelos",
  abdominales: "Abdominales",
  lumbar: "Lumbar",
};

export const EQUIPMENT = [
  "barra",
  "mancuernas",
  "maquina",
  "polea",
  "peso-corporal",
  "bandas",
  "kettlebell",
  "balon-medicinal",
] as const;
export type Equipment = (typeof EQUIPMENT)[number];

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  barra: "Barra",
  mancuernas: "Mancuernas",
  maquina: "Máquina",
  polea: "Polea",
  "peso-corporal": "Peso corporal",
  bandas: "Bandas elásticas",
  kettlebell: "Kettlebell",
  "balon-medicinal": "Balón medicinal",
};

export type Movement = "compuesto" | "aislamiento";

export const MOVEMENT_LABELS: Record<Movement, string> = {
  compuesto: "Compuesto",
  aislamiento: "Aislamiento",
};

export type Exercise = {
  id: string;
  name: string;
  primary: Muscle;
  secondary: Muscle[];
  equipment: Equipment;
  movement: Movement;
  /** Se registra por lado (izquierdo / derecho). */
  unilateral?: boolean;
  technique: string;
  steps: string[];
  mistakes: string[];
  /** Ids de ejercicios alternativos. */
  alternatives: string[];
  /** Enlace a un vídeo propio (opcional). */
  videoUrl?: string;
  custom?: boolean;
};
