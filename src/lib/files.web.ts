import { openFileInput } from "./file-input.web";

/**
 * Guarda un archivo. En el iPhone abre el menú Compartir (Guardar en Archivos, AirDrop, Mail…);
 * en otros navegadores lo descarga.
 */
export async function saveTextFile(name: string, content: string, mime: string): Promise<void> {
  const file = new File([content], name, { type: mime });
  if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name });
      return;
    } catch (error) {
      if ((error as Error).name === "AbortError") return;
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Abre el selector de archivos y devuelve el texto (o null si se cancela). */
export async function pickTextFile(accept: string): Promise<string | null> {
  const file = await openFileInput(accept);
  return file ? file.text() : null;
}
