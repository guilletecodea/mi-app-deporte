import AsyncStorage from "@react-native-async-storage/async-storage";

import type { KeyValueStorage } from "./kv-types";

/** Almacenamiento clave-valor en la app nativa (Expo Go / EAS). */
export const kv: KeyValueStorage = {
  getItem: (key) => AsyncStorage.getItem(key),
  setItem: (key, value) => AsyncStorage.setItem(key, value),
  removeItem: (key) => AsyncStorage.removeItem(key),
};

export async function requestPersistentStorage(): Promise<boolean> {
  return true;
}
