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
        <script dangerouslySetInnerHTML={{ __html: standaloneScript }} />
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
 * Detecta si la app se abrió desde la pantalla de inicio. En iOS `display-mode` no es fiable,
 * por eso se usa también `navigator.standalone`. Marca <html class="standalone">.
 */
const standaloneScript = `
(function () {
  var standalone = window.navigator.standalone === true ||
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
  if (standalone) document.documentElement.classList.add("standalone");
})();
`;

/**
 * Altura a pantalla completa sin medir nada con JavaScript (sirve para cualquier móvil):
 * - En Safari normal: la página ocupa el 100 % de la zona visible.
 * - Instalada en iOS 26 con barra translúcida, la zona visible se queda corta en la altura de la
 *   barra de estado (WebKit 301108) mientras la página sea más baja que la pantalla. Se alarga la
 *   página hasta la pantalla real (100lvh) con el tope 100 % + margen superior, y la raíz se fija
 *   a los bordes de la zona visible. Si el margen superior es 0 (barra opaca, Android), no cambia nada.
 */
const documentStyle = `
html, body, #root { height: 100%; }
html.standalone { min-height: min(100lvh, calc(100% + env(safe-area-inset-top, 0px))); }
html.standalone #root { position: fixed; top: 0; right: 0; bottom: 0; left: 0; height: auto; }
html, body { background-color: ${palette.night}; overscroll-behavior: none; }
body { -webkit-tap-highlight-color: transparent; -webkit-text-size-adjust: 100%; }
`;
