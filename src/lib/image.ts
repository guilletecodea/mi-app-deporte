export type PickedImage = { blob: Blob; width: number; height: number };

export async function pickImage(): Promise<PickedImage | null> {
  throw new Error("Las fotos de progreso están disponibles en la versión web.");
}
