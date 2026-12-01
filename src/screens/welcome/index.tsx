import Constants from "expo-constants";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LaneMark } from "@/components/lane-mark";
import { useInstallState, type InstallState } from "@/hooks/use-install-state";
import { colors, radius, spacing, type } from "@/theme";

const INSTALL_COPY: Record<InstallState, { value: string; hint?: string }> = {
  native: { value: "App nativa" },
  installed: { value: "Instalada" },
  browser: {
    value: "En Safari",
    hint: "Pulsa Compartir y luego «Añadir a pantalla de inicio» para usarla como app.",
  },
  unknown: { value: "Comprobando…" },
};

/**
 * Pantalla provisional de la fase 0: confirma que la base arranca
 * y si la app está instalada en la pantalla de inicio.
 */
export function Welcome() {
  const insets = useSafeAreaInsets();
  const install = INSTALL_COPY[useInstallState()];
  const version = Constants.expoConfig?.version ?? "—";

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.xxl, paddingBottom: insets.bottom + spacing.xl },
      ]}
    >
      <View style={styles.brand}>
        <LaneMark size={64} />
        <Text style={styles.wordmark}>ATHLETIC OS</Text>
        <Text style={styles.tagline}>Tu sistema de entrenamiento personal.</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Estado de la base</Text>
        <View style={styles.group}>
          <Row label="Versión" value={version} />
          <View style={styles.separator} />
          <Row label="Modo" value={install.value} />
        </View>
        {install.hint ? <Text style={styles.hint}>{install.hint}</Text> : null}
      </View>
    </ScrollView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    gap: spacing.xxl,
  },
  brand: {
    gap: spacing.md,
  },
  wordmark: {
    ...type.wordmark,
    color: colors.text,
    marginTop: spacing.sm,
  },
  tagline: {
    ...type.body,
    color: colors.textMuted,
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    ...type.footnote,
    color: colors.textMuted,
    paddingHorizontal: spacing.md,
  },
  group: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.md,
  },
  rowLabel: {
    ...type.body,
    color: colors.text,
  },
  rowValue: {
    ...type.metric,
    color: colors.text,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.separator,
  },
  hint: {
    ...type.footnote,
    color: colors.textMuted,
    paddingHorizontal: spacing.md,
  },
});
