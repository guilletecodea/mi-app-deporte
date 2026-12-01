import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * Medidas de pantalla para diagnosticar el ajuste en un iPhone real (se muestran al final de Ajustes).
 * pant = screen, ven = innerWidth×innerHeight, vis = visualViewport, fijo = alto de un elemento
 * position:fixed top/bottom 0, html/raíz = alto real y borde inferior, bordes = márgenes seguros.
 */
export function useScreenDiagnostics(): string {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const parts: string[] = [];
  if (typeof window !== "undefined" && typeof document !== "undefined") {
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;top:0;bottom:0;left:0;width:1px;visibility:hidden;pointer-events:none";
    document.body.appendChild(probe);
    const fixedH = Math.round(probe.getBoundingClientRect().height);
    probe.remove();
    const root = document.getElementById("root")?.getBoundingClientRect();
    const ios = /OS (\d+)_(\d+)/.exec(navigator.userAgent);
    parts.push(
      `iOS ${ios ? `${ios[1]}.${ios[2]}` : "?"}`,
      `pant ${screen.width}×${screen.height}`,
      `ven ${window.innerWidth}×${window.innerHeight}`,
      `vis ${Math.round(window.visualViewport?.height ?? 0)}`,
      `fijo ${fixedH}`,
      `html ${Math.round(document.documentElement.getBoundingClientRect().height)}`,
      `raíz ${root ? `${Math.round(root.top)}-${Math.round(root.bottom)}` : "?"}`,
      `app ${document.documentElement.classList.contains("standalone") ? "sí" : "no"}`,
    );
  } else {
    parts.push(`ven ${Math.round(width)}×${Math.round(height)}`);
  }
  parts.push(`bordes ${Math.round(insets.top)}/${Math.round(insets.bottom)}`);
  return parts.join(", ");
}
