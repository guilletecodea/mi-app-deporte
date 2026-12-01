import type { KeyValueStorage } from "./kv-types";

/**
 * Almacenamiento en la web (Safari): IndexedDB.
 * Más capacidad que localStorage y no se borra en apps añadidas a la pantalla de inicio.
 */
const DB_NAME = "athletic-os";
const STORE = "kv";

let dbPromise: Promise<IDBDatabase> | null = null;

function available() {
  return typeof indexedDB !== "undefined";
}

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  return dbPromise;
}

async function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const request = action(db.transaction(STORE, mode).objectStore(STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export const kv: KeyValueStorage = {
  async getItem(key) {
    if (!available()) return null;
    const value = await run<unknown>("readonly", (s) => s.get(key));
    return typeof value === "string" ? value : null;
  },
  async setItem(key, value) {
    if (!available()) return;
    await run("readwrite", (s) => s.put(value, key));
  },
  async removeItem(key) {
    if (!available()) return;
    await run("readwrite", (s) => s.delete(key));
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
