/** En la app nativa no hay selector de archivos web. */
export async function openFileInput(_accept: string): Promise<File | null> {
  throw new Error("La selección de archivos está disponible en la versión web.");
}
