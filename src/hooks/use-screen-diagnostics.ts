import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/** Texto con medidas de pantalla para diagnosticar problemas de ajuste en el iPhone. */
export function useScreenDiagnostics(): string {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const parts = [`ventana ${Math.round(width)}×${Math.round(height)}`];
  if (typeof window !== "undefined") {
    parts.push(
      `pantalla ${window.screen.width}×${window.screen.height}`,
      `visible ${window.innerHeight}/${document.documentElement.clientHeight}/${Math.round(window.visualViewport?.height ?? 0)}`,
    );
  }
  parts.push(`bordes ${Math.round(insets.top)}/${Math.round(insets.bottom)}`);
  return parts.join(", ");
}
