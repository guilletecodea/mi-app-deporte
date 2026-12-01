import { ScrollViewStyleReset, useServerDocumentContext } from "expo-router/html";
import type { PropsWithChildren } from "react";

import { palette } from "@/theme/colors";

/**
 * Documento HTML de la versión web (solo se ejecuta al generar la web, nunca en el iPhone nativo).
 * Las etiquetas apple-* permiten añadir ATHLETIC OS a la pantalla de inicio desde Safari
 * y abrirla a pantalla completa, como una app.
 */
const base = process.env.EXPO_BASE_URL ?? "";

export default function Root({ children }: PropsWithChildren) {
  // Expo inyecta aquí los scripts y estilos de la app (SDK 58+).
  const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } = useServerDocumentContext();

  return (
    <html lang="es" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover, shrink-to-fit=no"
        />
        <meta name="theme-color" content={palette.night} />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="ATHLETIC OS" />
        <link rel="apple-touch-icon" href={`${base}/icons/apple-touch-icon.png`} />
        <link rel="manifest" href={`${base}/manifest.json`} />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: documentStyle }} />
        <script dangerouslySetInnerHTML={{ __html: fullHeightScript }} />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}

/**
 * Abierta desde la pantalla de inicio, iOS a veces calcula la altura de la página sin la barra de
 * estado y deja un hueco abajo. En ese modo la app ocupa la pantalla entera: se fija la altura real.
 */
const fullHeightScript = `
(function () {
  var standalone = window.navigator.standalone === true ||
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
  if (!standalone) return;
  function fit() {
    var h = Math.max(window.innerHeight, window.screen.height);
    document.documentElement.style.setProperty("--app-height", h + "px");
  }
  fit();
  window.addEventListener("resize", fit);
  window.addEventListener("orientationchange", fit);
})();
`;

const documentStyle = `
html, body, #root { height: var(--app-height, 100%); }
html, body { background-color: ${palette.night}; overscroll-behavior: none; }
body { -webkit-tap-highlight-color: transparent; -webkit-text-size-adjust: 100%; }
`;
