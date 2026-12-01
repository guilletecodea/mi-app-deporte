# mi-app-deporte

App de deporte para **iPhone**, construida con **Expo (React Native + TypeScript)**.
El desarrollo se hace desde un **PC con Windows** (sin Mac ni Xcode).

@AGENTS.md

## Contexto clave

- **Plataforma objetivo:** iOS (iPhone). Android/web no son prioridad, aunque Expo los soporta.
- **Equipo de desarrollo:** Windows. No hay Mac, así que:
  - Para probar en el iPhone se usa la app **Expo Go** (App Store) escaneando el QR de `npx expo start`.
  - Si el PC y el iPhone no están en la misma red Wi-Fi, usar `npx expo start --tunnel`.
  - Si se añade una librería con código nativo que Expo Go no incluye, hará falta un
    *development build* en la nube con **EAS**: `npx eas-cli@latest build -p ios --profile development`
    (requiere cuenta de Expo y, para instalar en el iPhone, cuenta de Apple Developer).
  - Nunca crear ni editar a mano las carpetas `ios/` o `android/` (se generan; están en `.gitignore`).
    La configuración nativa va en `app.json` y en config plugins.
- **Comandos en Windows:** usar PowerShell o la terminal de VS Code; los comandos `npx ...` son los mismos.

## Stack

- Expo SDK 58, React Native 0.88, React 19, TypeScript (modo estricto).
- **Expo Router** para la navegación. Las pantallas viven en `src/app/` (cada archivo = una ruta,
  `_layout.tsx` = navegador). El resto del código (componentes, hooks, utilidades) va en `src/`
  fuera de `src/app/`.
- Alias de imports: `@/*` → `src/*`, `@/assets/*` → `assets/*` (ver `tsconfig.json`).
- React Compiler y typed routes activados (`app.json` → `experiments`).

## Comandos

```bash
npm install                 # instalar dependencias (primera vez tras clonar)
npx expo start              # servidor de desarrollo → escanear QR con Expo Go en el iPhone
npx expo start --tunnel     # si el iPhone no está en la misma red
npx expo install <paquete>  # SIEMPRE para añadir dependencias (versiones compatibles con el SDK)
npx tsc --noEmit            # comprobar tipos
npx expo lint               # lint
npx expo-doctor             # diagnosticar problemas de dependencias/config
```

Antes de dar una tarea por terminada: `npx tsc --noEmit` y `npx expo lint`.

## Skills de Claude Code instaladas

En `.claude/skills/` (bloqueadas en `skills-lock.json`):
- **expo/skills**: `expo-*` y `eas-*` (router, UI nativa, animaciones, data fetching, EAS build/update, etc.).
- **anthropics/skills → frontend-design**: guía de diseño visual de interfaces.

Para el diseño de la app, consultar primero `frontend-design` y las skills `expo-native-ui` / `expo-ui`.

## Estado

- Proyecto recién inicializado y limpio: solo `src/app/_layout.tsx` (Stack) y `src/app/index.tsx`.
- Aún no hay funcionalidades de la app de deporte.
