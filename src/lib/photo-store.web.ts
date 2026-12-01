import { STORES, idbAvailable, idbRun } from "./idb.web";

/** Fotos de progreso guardadas en el propio dispositivo (IndexedDB). */
export async function putPhoto(id: string, blob: Blob): Promise<void> {
  await idbRun(STORES.photos, "readwrite", (s) => s.put(blob, id));
}

export async function getPhoto(id: string): Promise<Blob | null> {
  if (!idbAvailable()) return null;
  const value = await idbRun<unknown>(STORES.photos, "readonly", (s) => s.get(id));
  return value instanceof Blob ? value : null;
}

export async function deletePhoto(id: string): Promise<void> {
  await idbRun(STORES.photos, "readwrite", (s) => s.delete(id));
}

export async function clearPhotos(): Promise<void> {
  if (!idbAvailable()) return;
  await idbRun(STORES.photos, "readwrite", (s) => s.clear());
}

export const photosSupported = true;
