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
- `zustand` (estado + persistencia), `react-native-svg` (iconos y gráficas propios),
  `@react-native-async-storage/async-storage` (almacenamiento en la app nativa).
- ESLint con `eslint-config-expo`.
- Plantilla de create-expo-app: incluye `@expo/ui`, `expo-image`, `expo-symbols`, `expo-glass-effect`,
  `react-native-reanimated`… (aún sin usar; revisar si siguen haciendo falta antes de la v1).

## Estructura

```
src/
  app/              Solo rutas. (tabs)/ = Inicio, Entrenar, Ejercicios, Progreso, Ajustes.
                    workout, history/, routines/[id], exercises/[id|edit], exercise-picker, weight, schedule.
    _layout.tsx     Carga fuentes + datos guardados (no pinta nada hasta tenerlos) y define el Stack.
    +html.tsx       Documento HTML de la web: meta etiquetas para instalar en el iPhone. NO quitar
                    useServerDocumentContext (inyecta los scripts; sin él la web sale en blanco).
  screens/<pantalla>/  Cuerpo de cada pantalla y sus piezas privadas (la ruta solo la renderiza).
  components/       UI reutilizable: button, group (Section/Group/Row), fields, chip, icon (SVG propios),
                    line-chart, muscle-bars, stat, screen, empty-state, lane-mark, active-workout-banner.
  features/         Lógica de negocio y almacenamiento, sin UI:
    exercises/      catalog.ts (biblioteca base, ids ESTABLES), store (personalizados, favoritos, vídeos), picker.
    routines/       store con CRUD, reordenar y superseries (toggleSuperset se reutiliza en la sesión).
    workouts/       store (historial + sesión activa con autoguardado y descanso), stats.ts (volumen,
                    1RM Epley, récords, series por músculo), hooks.
    progression/    rules.ts: progresión doble con reglas fijas y explicadas (sin IA).
    body/           Peso, medidas corporales (cm) y datos de fotos de progreso (las imágenes van aparte).
    performance/    Marcas físicas: catálogo de pruebas (ids estables), pruebas propias, registros.
    programs/       Programas por semanas con semanas de descarga; programa activo y avance de semana.
    nutrition/      foods.ts (alimentos por 100 g/ml, ids estables), dishes.ts (platos para registro
                    aproximado), store (registros, alimentos propios, favoritos, comidas guardadas, objetivos),
                    calc.ts, hooks (resumen del día/rango, objetivo de proteína).
    calendar/       Calendario: la semana habitual (settings.schedule) es la plantilla; `days[día]` guarda
                    los días cambiados (sustituyen la plantilla). Mover, añadir, marcar hecho con minutos
                    y esfuerzo. load.ts: carga = minutos × esfuerzo (sRPE). hooks: useCalendarDays().
    recovery/       Registro diario subjetivo (6 escalas 1–5 + horas), métricas de salud por día
                    (FC reposo, FC media, HRV, sueño y fases, pasos, energía activa), readiness.ts.
    settings/       Perfil, preferencias, semana habitual (por defecto, la semana del usuario).
    data/           hydration.ts (lista PERSISTED_STORES) y backup.ts (JSON/CSV, importar, borrar).
  lib/              Utilidades: health-import (lee export.xml de Apple Salud por streaming), idb (IndexedDB: almacenes "kv" y "photos"), kv, photo-store, image
                    (elige y comprime fotos a 1280 px), file-input (input oculto añadido al DOM),
                    persist, dates, format, confirm, files (compartir/descargar y elegir archivos), beep.
  hooks/            use-install-state (¿Safari o instalada?).
  theme/            ÚNICA fuente de colores, espaciados, radios y tipografía.
public/             Archivos web estáticos: manifest.json e iconos (icons/).
assets/brand/       icon.svg = fuente del icono. Los PNG de assets/images y public/icons se generan de él.
app.json            Configuración de la app. app.config.ts solo añade la ruta base de la web.
```

## Pantalla del iPhone (márgenes seguros)

- Expo Router (SDK 58) da márgenes seguros a 0 en la web. Por eso `src/app/_layout.tsx` envuelve la app
  en su propio `SafeAreaProvider`, que mide los reales con `env(safe-area-inset-*)`. No quitarlo: sin él,
  la cabecera queda bajo la hora/batería y la barra inferior bajo el indicador de inicio.
- Barra de estado `black-translucent` (iOS la fija al instalar; cambiarla obliga a reinstalar).
- Altura a pantalla completa SOLO con CSS en `+html.tsx`, sin medir con JS (vale para cualquier móvil):
  `html.standalone { min-height: min(100lvh, calc(100% + env(safe-area-inset-top))) }` y
  `html.standalone #root { position: fixed; inset: 0 }`. Arregla el fallo de iOS 26 (WebKit 301108):
  instalada, la zona visible se queda corta en la altura de la barra de estado. CONFIRMADO por el
  usuario en su iPhone real (v0.2.4). La clase `standalone`
  la pone un script (`navigator.standalone` o `display-mode`). Mismo enfoque que frappe-ui #1284.
- NO volver a fijar alturas con JS (`innerHeight`, `screen.height`): se probó y falla según el modelo.
- La barra de pestañas usa como margen inferior el del dispositivo (mín. 8 px).
- Ajustes muestra al final un diagnóstico (ventana, pantalla, visible, bordes) para pedir capturas.
- Probar siempre la matriz de móviles (iPhone SE, 15 Pro, 15 Pro Max, Pixel 7; en Safari y como app)
  comprobando que la barra inferior y el título quedan dentro de la zona segura y que no hay scroll de página.
- Usar siempre `useSafeAreaInsets()` para separar contenido de los bordes; nunca márgenes fijos.
- Para probarlo sin iPhone: simular los márgenes en Playwright (59 px arriba, 34 px abajo) parcheando
  `getComputedStyle` del elemento de medición de react-native-safe-area-context.

## Datos (importante)

- Todo se guarda **en el dispositivo** (IndexedDB de Safari). No hay servidor ni cuentas.
- Cada store usa `persist` de zustand con `persistStorage` y un `name` propio.
- **Al crear un store nuevo**: añadirlo a `PERSISTED_STORES` (data/hydration.ts) y a la copia de
  seguridad (`createBackup`, `restoreBackup`, `eraseAllData` en data/backup.ts).
- **Al cambiar la forma de datos ya guardados**: subir `version` del store y escribir `migrate`.
  Nunca romper datos existentes: es el registro de entrenamiento a largo plazo del usuario.
- Los ids de `catalog.ts` no se cambian nunca (el historial los referencia).
- Series que cuentan para estadísticas: completadas y no de calentamiento (`isWorkingSet`).
- Los récords se calculan al terminar la sesión y se guardan en el entrenamiento.
- Fotos: la imagen (Blob) está en el almacén "photos" de IndexedDB y sus datos en `body.photos`
  con el mismo id. La copia JSON NO incluye las imágenes (solo sus datos). Borrar datos las borra.
- Nutrición: cada registro guarda una COPIA de sus nutrientes (no cambia si luego se edita el alimento).
  `approximate: true` en platos aproximados y estimaciones manuales: se muestran con «≈». Las medias
  solo cuentan días con registros (no obligar a apuntarlo todo). Objetivo de proteína por kg (usa el
  último peso) o en gramos; kcal, carbohidratos y grasa son opcionales.
- Calendario: Inicio y el calendario usan SIEMPRE el plan efectivo (`useCalendarDays`), no la plantilla.
  Un gimnasio cuenta como hecho si hay entrenamiento ese día. La carga es una estimación (sRPE);
  entrenamientos sin esfuerzo valorado usan 6/10.
- Recuperación: la «sensación general» (0–100) es la media de TUS escalas (fatiga, agujetas y estrés
  invertidas). Nunca presentarla como medición ni diagnóstico. Apple Salud: se importa el
  `export.xml` (último año); si varias fuentes registran pasos, energía o sueño se usa la que más
  registra ese día (evita contar iPhone + banda dos veces); el sueño prefiere fuentes con fases.
  Fechas de Salud "AAAA-MM-DD hh:mm:ss +0100" → convertir a ISO "+01:00" (Safari no acepta "+0100").
- Programas: cada entrenamiento de programa guarda `program: { id, week, deload }`. Las sesiones de
  descarga se excluyen de la progresión doble y del estancamiento. La semana avanza sola al
  completar todas las rutinas de la semana (`advanceProgramIfWeekComplete`).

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

## Estado y hoja de ruta

Especificación completa del usuario: 13 apartados (dashboard, entrenamientos, biblioteca, progreso,
progresión, nutrición, calendario, recuperación, informes, objetivos, ajustes, extras). Prioridad:
1) registro en directo rápido y fiable, 2) historial de series, 3) evolución por ejercicio,
4) rutinas, 5) estadísticas y récords, 6) peso y medidas, 7) nutrición, 8) calendario,
9) recuperación, 10) informes. Todo conectado entre sí. Sin IA ni chatbots.

**Fase 0 (hecha):** base técnica, identidad, web instalable, publicación automática.

**Fase 1 (hecha, v0.2.0):**
- Inicio: próximo gimnasio según calendario, semana (L–D con actividad y días entrenados),
  entrenamientos/horas/series/volumen, peso actual + 30 días + objetivo + gráfica, último entrenamiento.
- Rutinas: crear, editar, duplicar, eliminar, reordenar, series, rango de reps, peso objetivo, RIR, RPE,
  descanso, notas, superseries, sustituir ejercicio, historial de la rutina.
- Entrenamiento en directo: autoguardado y recuperación tras cerrar la app, tiempo total, pausar,
  temporizador de descanso automático (±15 s, pausa, saltar, pitido), tipos de serie, RIR/RPE, lado
  (unilateral), notas, añadir/quitar series y ejercicios, sustituir, superseries, reordenar,
  valores anteriores y objetivo propuesto por la progresión doble.
- Resumen final: duración, volumen, series, reps, récords, comparación con la sesión anterior,
  grupos musculares, esfuerzo 1–10, notas. Historial por meses.
- Biblioteca: 62 ejercicios con técnica, pasos, errores, alternativas; buscador, filtros por músculo,
  material, favoritos y propios; ejercicios personalizados; vídeo (búsqueda en YouTube o enlace propio);
  evolución e historial por ejercicio (1RM estimado, peso máx., mejor serie, gráfica).
- Progreso: periodos 7 días / 30 días / 3 m / 6 m / 1 año con comparación, series por músculo, peso, ejercicios.
- Ajustes: perfil, descanso e incremento por defecto, calendario semanal editable (semana del usuario por
  defecto), copia JSON, CSV de series y peso, importar copia, borrar datos.

**Fase 2 (hecha, v0.3.0):**
- Programas por semanas: rutinas por semana, nº de semanas, semanas de descarga (series y peso en %),
  programa activo, semana actual, avance automático; Inicio y Entrenar proponen la siguiente sesión.
- Medidas corporales (8 medidas): registro, evolución por medida, comparación entre fechas, CSV.
- Fotos de progreso (frontal, lateral, espalda): privadas en el dispositivo, comparación antes/después,
  línea temporal.
- Marcas físicas: 11 pruebas base (dominadas, flexiones, fondos, plancha, saltos, sprint, velocidad,
  1 km, 5 km, Cooper) y pruebas propias; mejor marca, evolución, historial.
- Mapa anatómico frontal/posterior por series del periodo y series semanales por músculo (8 semanas).
- Récords personales: últimos récords y mejores marcas por ejercicio.

**Fase 3 (hecha, v0.4.0):**
- Nutrición flexible: registro por alimento y cantidad (59 alimentos base, unidades habituales),
  aproximado por plato típico (30 platos, ración pequeña/mediana/grande, marcado «≈»), a mano
  (estimación o datos exactos), rápido (comidas guardadas de un toque y recientes).
- Comidas habituales, recetas (con raciones), batidos y tentempiés a partir de alimentos; alimentos
  propios con valores de etiqueta; favoritos.
- Día con navegación por fechas, totales, proteína frente a objetivo (%), medias de 7 días y gráfica.
- Inicio muestra la nutrición de hoy. Copia de seguridad v3 y CSV de nutrición.

**Fase 4 (hecha, v0.5.0):**
- Calendario mensual y semanal sobre la semana habitual: añadir gimnasio (con rutina), fútbol, partido,
  cardio, suave o descanso; mover sesiones a otro día; marcar hecho con minutos y esfuerzo; volver a
  lo habitual; detalle por día con entrenamientos, carga y sensación. Inicio usa el calendario real.
- Recuperación: registro diario (horas, calidad del sueño, recuperación, energía, fatiga, agujetas,
  estrés, nota), sensación general, métricas (a mano o importadas), carga diaria y semanal frente a
  sensación, tendencias de sueño, FC en reposo y HRV (30 días).
- Importación de Apple Salud (export.xml, incluye Zepp/Amazfit) y CSV de recuperación. Copia v4.

**Pendiente (por orden propuesto):**
- Fase 5: informes semanales/mensuales automáticos, objetivos con % de progreso, calculadoras
  (discos, 1RM, porcentajes, macros), temporizador independiente, recordatorios.

**Limitaciones de la versión web (decirlo siempre con claridad):** Apple Salud/HealthKit (y por tanto
Zepp/Amazfit vía Salud), widgets, iCloud y notificaciones fiables en segundo plano solo son posibles en
una app nativa (EAS + Apple Developer). Alternativa en web: importar el archivo «Exportar datos de Salud».

## Cómo se verifica cada cambio

1. `npm run typecheck` y `EXPO_OFFLINE=1 npm run lint` sin errores.
2. `EXPO_PUBLIC_BASE_URL=/mi-app-deporte npm run export:web`, servir `dist/` bajo `/mi-app-deporte/`
   y recorrer los flujos con Playwright a tamaño iPhone (crear rutina, entrenar, recargar a mitad
   de la sesión, terminar, progreso, copia/importación). Revisar las capturas.
