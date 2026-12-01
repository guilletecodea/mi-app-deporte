import { STORES, idbAvailable, idbRun } from "./idb.web";
import type { KeyValueStorage } from "./kv-types";

/**
 * Almacenamiento en la web (Safari): IndexedDB.
 * Más capacidad que localStorage y no se borra en apps añadidas a la pantalla de inicio.
 */
export const kv: KeyValueStorage = {
  async getItem(key) {
    if (!idbAvailable()) return null;
    const value = await idbRun<unknown>(STORES.kv, "readonly", (s) => s.get(key));
    return typeof value === "string" ? value : null;
  },
  async setItem(key, value) {
    if (!idbAvailable()) return;
    await idbRun(STORES.kv, "readwrite", (s) => s.put(value, key));
  },
  async removeItem(key) {
    if (!idbAvailable()) return;
    await idbRun(STORES.kv, "readwrite", (s) => s.delete(key));
  },
};

/** Pide a Safari que no borre los datos si falta espacio. */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}
