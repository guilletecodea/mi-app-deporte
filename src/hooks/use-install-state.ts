import { useSyncExternalStore } from "react";
import { Platform } from "react-native";

export type InstallState = "native" | "installed" | "browser" | "unknown";

const STANDALONE_QUERY = "(display-mode: standalone)";

function subscribe(onChange: () => void) {
  if (Platform.OS !== "web" || typeof window === "undefined") return () => {};
  const query = window.matchMedia(STANDALONE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getSnapshot(): InstallState {
  if (Platform.OS !== "web") return "native";
  const iosStandalone = (window.navigator as Navigator & { standalone?: boolean }).standalone;
  return iosStandalone === true || window.matchMedia(STANDALONE_QUERY).matches
    ? "installed"
    : "browser";
}

/** Al generar la web en el servidor todavía no se sabe dónde se abrirá. */
function getServerSnapshot(): InstallState {
  return "unknown";
}

/**
 * Indica cómo se está ejecutando la app:
 * - "native": app nativa (Expo Go o build de EAS).
 * - "installed": web abierta desde el icono de la pantalla de inicio.
 * - "browser": web dentro de Safari, sin instalar.
 */
export function useInstallState(): InstallState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
