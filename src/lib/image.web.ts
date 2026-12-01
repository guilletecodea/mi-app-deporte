import { openFileInput } from "./file-input.web";

export type PickedImage = { blob: Blob; width: number; height: number };

const MAX_SIDE = 1280;

/**
 * Abre la cámara o la fototeca del iPhone y devuelve la imagen reducida a 1280 px (JPEG),
 * para que cada foto ocupe unos 150–300 KB.
 */
export async function pickImage(): Promise<PickedImage | null> {
  const file = await openFileInput("image/*");
  return file ? compress(file) : null;
}

async function compress(file: File): Promise<PickedImage> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo procesar la imagen.");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.82));
  if (!blob) throw new Error("No se pudo procesar la imagen.");
  return { blob, width, height };
}
