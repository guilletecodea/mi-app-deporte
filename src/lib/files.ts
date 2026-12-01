/** En la app nativa todavía no hay exportación de archivos (solo en la web). */
export async function saveTextFile(_name: string, _content: string, _mime: string): Promise<void> {
  throw new Error("La exportación de archivos está disponible en la versión web.");
}

export async function pickTextFile(_accept: string): Promise<string | null> {
  throw new Error("La importación de archivos está disponible en la versión web.");
}
