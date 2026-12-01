import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/** Texto con medidas de pantalla para diagnosticar problemas de ajuste en el iPhone. */
export function useScreenDiagnostics(): string {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const screen = typeof window !== "undefined" ? window.screen : undefined;
  return [
    `ventana ${Math.round(width)}×${Math.round(height)}`,
    screen ? `pantalla ${screen.width}×${screen.height}` : null,
    `bordes ${Math.round(insets.top)}/${Math.round(insets.bottom)}`,
  ]
    .filter(Boolean)
    .join(", ");
}
