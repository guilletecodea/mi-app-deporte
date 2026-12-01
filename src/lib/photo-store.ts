/** En la app nativa las fotos aún no están disponibles (se implementarán con expo-file-system). */
export async function putPhoto(_id: string, _blob: Blob): Promise<void> {
  throw new Error("Las fotos de progreso están disponibles en la versión web.");
}
export async function getPhoto(_id: string): Promise<Blob | null> {
  return null;
}
export async function deletePhoto(_id: string): Promise<void> {}
export async function clearPhotos(): Promise<void> {}
export const photosSupported = false;
