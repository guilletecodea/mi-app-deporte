import { createJSONStorage } from "zustand/middleware";

import { kv } from "./kv";

/** Almacenamiento compartido por todos los stores persistidos. */
export const persistStorage = createJSONStorage(() => kv);
