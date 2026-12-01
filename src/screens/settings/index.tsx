import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { Platform, StyleSheet, Text, View } from "react-native";

import { Group, Row, Section, Separator } from "@/components/group";
import { LabeledNumber } from "@/components/fields";
import { Screen } from "@/components/screen";
import {
  backupFileName,
  createBackup,
  eraseAllData,
  measurementsCsv,
  nutritionCsv,
  recoveryCsv,
  restoreBackup,
  weightsCsv,
  workoutsCsv,
} from "@/features/data/backup";
import { useSettingsStore } from "@/features/settings/store";
import { useInstallState } from "@/hooks/use-install-state";
import { useScreenDiagnostics } from "@/hooks/use-screen-diagnostics";
import { confirmAction, notify } from "@/lib/confirm";
import { pickTextFile, saveTextFile } from "@/lib/files";
import { formatDate } from "@/lib/format";
import { colors, spacing, type } from "@/theme";

export function Settings() {
  const router = useRouter();
  const profile = useSettingsStore((s) => s.profile);
  const preferences = useSettingsStore((s) => s.preferences);
  const lastBackupAt = useSettingsStore((s) => s.lastBackupAt);
  const { updateProfile, updatePreferences, markBackup } = useSettingsStore.getState();
  const install = useInstallState();
  const diagnostics = useScreenDiagnostics();

  const run = async (action: () => Promise<void>) => {
    try {
      await action();
    } catch (error) {
      notify("No se pudo completar", (error as Error).message);
    }
  };

  const exportJson = () =>
    run(async () => {
      await saveTextFile(backupFileName("json"), JSON.stringify(createBackup(), null, 2), "application/json");
      markBackup();
    });

  const importJson = () =>
    run(async () => {
      const text = await pickTextFile("application/json,.json");
      if (text == null) return;
      const ok = await confirmAction(
        "Importar copia de seguridad",
        "Se sustituirán todos los datos actuales por los de la copia.",
        "Importar",
      );
      if (!ok) return;
      const result = restoreBackup(text);
      notify("Copia importada", `${result.workouts} entrenamientos y ${result.routines} rutinas recuperados.`);
    });

  const erase = async () => {
    const ok = await confirmAction(
      "Borrar todos los datos",
      "Se eliminarán entrenamientos, rutinas, pesos, ejercicios propios y ajustes de este dispositivo. Exporta antes una copia si quieres conservarlos.",
      "Borrar todo",
    );
    if (ok) eraseAllData();
  };

  return (
    <Screen title="Ajustes">
      <Section title="Perfil">
        <Group style={styles.padded}>
          <View style={styles.fields}>
            <LabeledNumber
              label="Edad"
              accessibilityLabel="Edad"
              value={profile.age}
              onChange={(v) => updateProfile({ age: v ?? undefined })}
            />
            <LabeledNumber
              label="Altura"
              suffix="cm"
              accessibilityLabel="Altura en centímetros"
              value={profile.heightCm}
              onChange={(v) => updateProfile({ heightCm: v ?? undefined })}
            />
            <LabeledNumber
              label="Peso objetivo"
              suffix="kg"
              decimal
              accessibilityLabel="Peso objetivo en kilos"
              value={profile.goalWeightKg}
              onChange={(v) => updateProfile({ goalWeightKg: v ?? undefined })}
            />
          </View>
        </Group>
      </Section>

      <Section
        title="Entrenamiento"
        footer="La progresión doble sube el peso con este incremento cuando completas el rango de repeticiones en todas las series."
      >
        <Group style={styles.padded}>
          <View style={styles.fields}>
            <LabeledNumber
              label="Descanso"
              suffix="s"
              accessibilityLabel="Descanso predeterminado en segundos"
              value={preferences.defaultRestSec}
              onChange={(v) => updatePreferences({ defaultRestSec: Math.max(0, v ?? 0) })}
            />
            <LabeledNumber
              label="Incremento"
              suffix="kg"
              decimal
              accessibilityLabel="Incremento de carga en kilos"
              value={preferences.weightIncrementKg}
              onChange={(v) => updatePreferences({ weightIncrementKg: Math.max(0.25, v ?? 2.5) })}
            />
          </View>
          <View style={styles.fields}>
            <LabeledNumber
              label="Reps mín. por defecto"
              accessibilityLabel="Repeticiones mínimas por defecto"
              value={preferences.defaultRepMin}
              onChange={(v) => updatePreferences({ defaultRepMin: Math.max(1, v ?? 1) })}
            />
            <LabeledNumber
              label="Reps máx. por defecto"
              accessibilityLabel="Repeticiones máximas por defecto"
              value={preferences.defaultRepMax}
              onChange={(v) => updatePreferences({ defaultRepMax: Math.max(preferences.defaultRepMin, v ?? 1) })}
            />
          </View>
        </Group>
        <Group>
          <Row icon="calendar" label="Calendario semanal" detail="Gimnasio, fútbol, partidos y descanso" onPress={() => router.push("/schedule")} />
          <Separator />
          <Row icon="scale" label="Peso corporal" onPress={() => router.push("/weight")} />
          <Separator />
          <Row icon="edit" label="Medidas corporales" onPress={() => router.push("/measurements")} />
          <Separator />
          <Row icon="calendar" label="Programas por semanas" onPress={() => router.push("/programs")} />
          <Separator />
          <Row icon="note" label="Objetivos de nutrición" onPress={() => router.push("/nutrition/goals")} />
        </Group>
      </Section>

      <Section
        title="Tus datos"
        footer={`Todo se guarda solo en este dispositivo. Exporta una copia de vez en cuando y guárdala en Archivos o iCloud Drive. Las fotos de progreso no van en la copia.${
          lastBackupAt ? ` Última copia: ${formatDate(lastBackupAt)}.` : " Aún no has hecho ninguna copia."
        }`}
      >
        <Group>
          <Row icon="share" label="Exportar copia de seguridad" detail="Archivo JSON con todos tus datos" onPress={exportJson} />
          <Separator />
          <Row icon="import" label="Importar copia de seguridad" onPress={importJson} />
          <Separator />
          <Row
            icon="share"
            label="Exportar series (CSV)"
            detail="Una fila por serie, para Excel o Numbers"
            onPress={() => run(() => saveTextFile(backupFileName("csv", "-series"), workoutsCsv(), "text/csv"))}
          />
          <Separator />
          <Row
            icon="share"
            label="Exportar peso corporal (CSV)"
            onPress={() => run(() => saveTextFile(backupFileName("csv", "-peso"), weightsCsv(), "text/csv"))}
          />
          <Separator />
          <Row
            icon="share"
            label="Exportar medidas (CSV)"
            onPress={() => run(() => saveTextFile(backupFileName("csv", "-medidas"), measurementsCsv(), "text/csv"))}
          />
          <Separator />
          <Row
            icon="share"
            label="Exportar recuperación (CSV)"
            onPress={() => run(() => saveTextFile(backupFileName("csv", "-recuperacion"), recoveryCsv(), "text/csv"))}
          />
          <Separator />
          <Row
            icon="share"
            label="Exportar nutrición (CSV)"
            onPress={() => run(() => saveTextFile(backupFileName("csv", "-nutricion"), nutritionCsv(), "text/csv"))}
          />
          <Separator />
          <Row icon="trash" label="Borrar todos los datos" destructive onPress={erase} />
        </Group>
      </Section>

      <Section
        title="Apple Salud y Zepp"
        footer={
          Platform.OS === "web"
            ? "La conexión directa y automática con Salud solo es posible en una app de la App Store. Desde aquí puedes importar la exportación de Salud, que incluye los datos de tu banda vía Zepp."
            : "La conexión directa con Apple Salud necesita una development build con HealthKit."
        }
      >
        <Group>
          <Row icon="import" label="Importar datos de Apple Salud" detail="Sueño, FC en reposo, HRV, pasos, energía" onPress={() => router.push("/recovery/import")} />
        </Group>
      </Section>

      <Text style={styles.version} selectable>
        ATHLETIC OS {Constants.expoConfig?.version}
        {install === "installed" ? ", instalada en la pantalla de inicio" : install === "browser" ? ", abierta en Safari" : ""}
        {"\n"}
        {diagnostics}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  padded: {
    padding: spacing.md,
    gap: spacing.md,
  },
  fields: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  body: {
    ...type.subhead,
    color: colors.textMuted,
  },
  version: {
    ...type.footnote,
    color: colors.textFaint,
    textAlign: "center",
  },
});
