# ATHLETIC OS

Aplicación deportiva personal y premium. Plataforma principal: **iPhone**.
**Sin inteligencia artificial dentro de la app.**

@AGENTS.md

## Decisión de distribución (importante)

La app se entrega como **web instalable** que el usuario abre en **Safari** y añade a la
pantalla de inicio (icono propio, pantalla completa, sin barra de Safari).

- **No** se usa App Store, TestFlight ni EAS Build por ahora (requieren cuenta de Apple Developer).
- El código es Expo / React Native, así que en el futuro se puede compilar como app nativa con
  EAS Build **sin reescribir nada** (ver «Futuro: app nativa»).
- Publicación: **GitHub Pages**, automática con `.github/workflows/deploy-web.yml` en cada push
  a `main` (y a la rama de trabajo `claude/fervent-brown-cok3f6`).
  URL: **https://guilletecodea.github.io/mi-app-deporte/**
- El repositorio es **público** (necesario para GitHub Pages gratis). No subir nunca secretos.

## Entorno de desarrollo

- Usuario en **Windows**, sin Mac ni Xcode. Dispositivo final: iPhone.
- El desarrollo lo hace principalmente Claude Code (sesiones en la nube); el usuario no necesita
  instalar nada para usar la app, solo abrir el enlace en Safari.
- Si se quiere desarrollar en local en Windows: Node.js LTS + Git, y los comandos de abajo en
  PowerShell o en la terminal de VS Code.

## Tecnologías (instaladas realmente)

- **Expo SDK 58**, React Native 0.88, React 19, **TypeScript** estricto.
- **Expo Router** (rutas por archivos en `src/app/`). Typed routes y React Compiler activados.
- `react-native-web` para la versión web (salida `static`, una página HTML por ruta).
- `expo-font` + `@expo-google-fonts/barlow-condensed` (tipografía de marca, pesos 600 y 700).
- `expo-splash-screen`, `expo-constants`, `react-native-safe-area-context`.
- ESLint con `eslint-config-expo`.
- Plantilla de create-expo-app: incluye `@expo/ui`, `expo-image`, `expo-symbols`, `expo-glass-effect`,
  `react-native-reanimated`… (aún sin usar; revisar si siguen haciendo falta antes de la v1).

## Estructura

```
src/
  app/            Solo rutas (cada archivo = pantalla). _layout.tsx carga fuentes y el Stack.
    +html.tsx     Documento HTML de la web: meta etiquetas para instalar en el iPhone. NO tocar
                  useServerDocumentContext (inyecta los scripts; sin él la web sale en blanco).
  screens/        Cuerpo de cada pantalla (la ruta solo la renderiza).
  components/     UI reutilizable (p. ej. lane-mark.tsx, el símbolo de la marca).
  features/       (futuro) Una carpeta por funcionalidad deportiva: entrenamientos, rutinas…
                  Dentro: lógica de negocio, tipos y almacenamiento separados de la UI.
  hooks/          Hooks reutilizables (use-install-state: ¿Safari o instalada?).
  theme/          ÚNICA fuente de colores, espaciados, radios y tipografía.
public/           Archivos web estáticos: manifest.json e iconos (icons/).
assets/brand/     icon.svg = fuente del icono. Los PNG de assets/images y public/icons se generan de él.
app.json          Configuración de la app. app.config.ts solo añade la ruta base de la web.
```

## Convenciones

- TypeScript estricto, sin `any`. Archivos en kebab-case, una exportación con nombre por componente.
- Componentes reutilizables; nada de duplicar código. Organizar por funcionalidad (`src/features/`).
- Separar lógica de negocio, presentación y almacenamiento.
- Nunca colores, tamaños de letra o espaciados sueltos: siempre desde `@/theme`.
- `StyleSheet.create` al final de cada archivo. `Pressable`, nunca `TouchableOpacity`.
- Añadir dependencias solo si son necesarias, con `npx expo install <paquete>`
  (en la nube de Claude, si falla por red: `EXPO_OFFLINE=1 npx expo install <paquete>`).
- Usar las APIs de la versión de Expo instalada (SDK 58), no de memoria.
- La app debe funcionar en **Safari de iPhone**: comprobar cada cambio con la exportación web.
  APIs solo nativas (HealthKit, sensores…) no existen en web: aislarlas en archivos `.native.tsx`
  / `.web.tsx` con la misma interfaz.
- Mantener este archivo actualizado cuando cambie una decisión.

## Identidad visual

Estética deportiva, premium y tecnológica: **estadio de noche**. Skill de referencia: `frontend-design`.

- Colores (`src/theme/colors.ts`): fondo azul noche `#0E1830`, superficie `#16233F`,
  texto tiza `#EEF2F6`, secundario `#8E9AB3`, acento **tartán de pista** `#C8503A`,
  amarillo cronometraje `#F2C14E` reservado para estados en vivo.
- Tipografía: **Barlow Condensed** (dorsal/marcador) para titulares y cifras con números tabulares;
  fuente del sistema (SF) para texto corrido.
- Símbolo: la curva de una pista de atletismo (4 calles) sobre tartán. Es el único elemento «llamativo».
- Solo modo oscuro (decisión de marca). Evitar: tarjetas por todas partes, sombras fuertes,
  emojis como iconos, degradados decorativos, animaciones de entrada en cada pantalla.

## Comandos

```bash
npm install                 # instalar dependencias (primera vez)
npx expo start              # servidor de desarrollo (pulsa «w» para abrir la web)
npm run web                 # abrir directamente la versión web en el navegador
npm run typecheck           # comprobar tipos (tsc --noEmit)
npm run lint                # ESLint (en la nube de Claude: EXPO_OFFLINE=1 npm run lint)
npm run export:web          # generar la web en dist/ (lo mismo que hace GitHub Pages)
```

Antes de dar una tarea por terminada: `npm run typecheck`, `npm run lint` y exportar la web.
Para probar la exportación con la ruta de GitHub Pages: `EXPO_PUBLIC_BASE_URL=/mi-app-deporte npm run export:web`.

## Cómo verla en el iPhone

1. Abrir **https://guilletecodea.github.io/mi-app-deporte/** en **Safari** (no en Chrome).
2. Botón **Compartir** → **Añadir a pantalla de inicio** → **Añadir**.
3. Abrirla desde el icono: se ve a pantalla completa. La pantalla inicial muestra «Modo: Instalada».
4. Cada push publica una versión nueva (1–2 min). Para actualizar: cerrar la app y volver a abrirla.

## Futuro: app nativa (no usar todavía)

Si algún día hace falta HealthKit u otra función nativa:
- **Expo Go** (gratis, App Store): `npx expo start --tunnel` y escanear el QR con la cámara del iPhone.
  Sirve para probar, **no** es la app final distribuible, y no incluye módulos nativos extra.
- **Development build** (necesario para HealthKit): `npx eas-cli@latest build -p ios --profile development`.
- **App instalable/producción**: `npx eas-cli@latest build -p ios --profile production` y
  `npx eas-cli@latest submit -p ios` (TestFlight). Requiere cuenta de Expo y Apple Developer (99 $/año).
- `app.json` ya tiene `ios.bundleIdentifier: com.athleticos.app`. Las carpetas `ios/` y `android/` se
  generan solas: nunca editarlas a mano; configurar con `app.json` y config plugins.

## Skills de Claude Code

En `.claude/skills/` (fijadas en `skills-lock.json`): `expo-*` / `eas-*` (de expo/skills) y
`frontend-design` (de anthropics/skills). Leer `expo-overview` antes de tareas de Expo y
`frontend-design` + `expo-design-system` antes de diseñar pantallas.

## Estado

- **Fase 0 (completada):** base técnica, identidad visual, iconos, web instalable, publicación automática.
- Pantalla inicial provisional (`src/screens/welcome`): marca + versión + modo de instalación.
- Siguiente: definir las funcionalidades deportivas (fase 1).
