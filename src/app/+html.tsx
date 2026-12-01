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
        {/* Translúcida: la app ocupa toda la pantalla y se separa de la hora con los márgenes seguros. */}
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="ATHLETIC OS" />
        <link rel="apple-touch-icon" href={`${base}/icons/apple-touch-icon.png`} />
        <link rel="manifest" href={`${base}/manifest.json`} />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: documentStyle }} />
        <script dangerouslySetInnerHTML={{ __html: fullScreenScript }} />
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
 * Abierta desde la pantalla de inicio, la app ocupa la pantalla entera, pero iOS da a la página una
 * altura mayor (pantalla + barra de estado) y la barra de pestañas queda fuera. Comprobado con una
 * captura de un iPhone real. En ese modo la altura correcta es la de la pantalla (screen.height).
 * En Safari normal no se toca nada.
 */
const fullScreenScript = `
(function () {
  var standalone = window.navigator.standalone === true ||
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
  if (!standalone) return;
  function fit() {
    var portrait = !window.matchMedia || window.matchMedia("(orientation: portrait)").matches;
    var h = portrait ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
    document.documentElement.style.setProperty("--app-height", h + "px");
  }
  fit();
  window.addEventListener("orientationchange", function () { setTimeout(fit, 300); });
})();
`;

const documentStyle = `
html, body, #root { height: var(--app-height, 100%); }
html, body { background-color: ${palette.night}; overscroll-behavior: none; }
body { -webkit-tap-highlight-color: transparent; -webkit-text-size-adjust: 100%; }
`;
