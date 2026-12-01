import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/button";
import { Group, Section } from "@/components/group";
import { Screen } from "@/components/screen";
import { useRecoveryStore } from "@/features/recovery/store";
import { addDays, fromDayKey, toDayKey } from "@/lib/dates";
import { openFileInput } from "@/lib/file-input";
import { formatDate } from "@/lib/format";
import { importHealthExport } from "@/lib/health-import";
import { colors, radius, spacing, type } from "@/theme";

const STEPS = [
  "Abre la app Salud del iPhone, toca tu foto (arriba a la derecha) y elige «Exportar todos los datos de salud».",
  "Guarda el archivo en Archivos (puede tardar unos minutos). Se llama «Exportar.zip».",
  "En la app Archivos, toca el zip para descomprimirlo. Dentro está «exportación.xml» (o «export.xml»).",
  "Vuelve aquí, pulsa «Elegir archivo» y selecciona ese archivo .xml.",
];

/** Importar métricas de Apple Salud (incluidos los datos que la banda Amazfit envía vía Zepp). */
export function HealthImport() {
  const mergeImported = useRecoveryStore((s) => s.mergeImported);
  const lastImportAt = useRecoveryStore((s) => s.lastImportAt);
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    setError(null);
    setResult(null);
    try {
      const file = await openFileInput(".xml,text/xml,application/xml");
      if (!file) return;
      setProgress(0);
      // Solo el último año: suficiente para tendencias y mucho más rápido.
      const since = toDayKey(addDays(new Date(), -365));
      const days = await importHealthExport(file, since, setProgress);
      mergeImported(days);
      setResult(
        days.length === 0
          ? "No se encontraron datos de sueño, frecuencia cardiaca, HRV, pasos o energía del último año."
          : `Importados ${days.length} días, del ${formatDate(fromDayKey(days[0].day))} al ${formatDate(fromDayKey(days[days.length - 1].day))}.`,
      );
    } catch (e) {
      setError((e as Error).message || "No se pudo leer el archivo.");
    } finally {
      setProgress(null);
    }
  };

  return (
    <Screen>
      <Text style={styles.intro}>
        Una app instalada desde Safari no puede conectarse directamente a Apple Salud: solo pueden las apps de la App
        Store. Pero sí puede leer la exportación de Salud, que incluye lo que tu Amazfit Helio Strap envía a través de
        Zepp (si en Zepp tienes activada la sincronización con Salud).
      </Text>

      <Section title="Cómo hacerlo">
        <Group style={styles.steps}>
          {STEPS.map((s, i) => (
            <View key={i} style={styles.step}>
              <Text style={styles.stepNumber}>{i + 1}</Text>
              <Text style={styles.stepText}>{s}</Text>
            </View>
          ))}
        </Group>
      </Section>

      <Button label={progress != null ? "Leyendo…" : "Elegir archivo"} icon="import" size="lg" disabled={progress != null} onPress={run} />

      {progress != null ? (
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${Math.round(progress * 100)}%` }]} />
        </View>
      ) : null}
      {result ? <Text style={styles.result}>{result}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Text style={styles.hint}>
        Se importan los últimos 12 meses: sueño y fases, FC en reposo, FC media, HRV, pasos y energía activa. Si un dato
        no existe en tu exportación, simplemente no aparece. Puedes repetir la importación cuando quieras: actualiza los
        días existentes.
        {lastImportAt ? ` Última importación: ${formatDate(lastImportAt)}.` : ""}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    ...type.subhead,
    color: colors.textMuted,
    paddingHorizontal: spacing.xs,
  },
  steps: {
    padding: spacing.md,
    gap: spacing.md,
  },
  step: {
    flexDirection: "row",
    gap: spacing.md,
  },
  stepNumber: {
    ...type.metric,
    color: colors.accent,
    width: 18,
  },
  stepText: {
    ...type.subhead,
    color: colors.text,
    flex: 1,
  },
  track: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.input,
    overflow: "hidden",
  },
  fill: {
    height: 8,
    backgroundColor: colors.accent,
  },
  result: {
    ...type.subheadStrong,
    color: colors.text,
  },
  error: {
    ...type.subhead,
    color: colors.danger,
  },
  hint: {
    ...type.footnote,
    color: colors.textMuted,
    paddingHorizontal: spacing.xs,
  },
});
