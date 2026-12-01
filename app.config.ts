import type { ConfigContext, ExpoConfig } from "expo/config";

/**
 * Extiende app.json. Solo añade la ruta base para publicar la web
 * en una subcarpeta (p. ej. GitHub Pages → /mi-app-deporte).
 * En desarrollo EXPO_PUBLIC_BASE_URL no existe y la app vive en "/".
 */
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...(config as ExpoConfig),
  experiments: {
    ...config.experiments,
    baseUrl: process.env.EXPO_PUBLIC_BASE_URL || undefined,
  },
});
