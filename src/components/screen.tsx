import type { ReactNode } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, spacing, type } from "@/theme";

type ScreenProps = {
  children: ReactNode;
  /** Título grande para las pantallas raíz de las pestañas (sin barra de navegación). */
  title?: string;
  subtitle?: string;
  headerRight?: ReactNode;
  /** Espacio extra abajo (p. ej. barra fija del entrenamiento). */
  bottomInset?: number;
};

/** Contenedor desplazable con márgenes y zonas seguras de la app. */
export function Screen({ children, title, subtitle, headerRight, bottomInset = 0 }: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: title ? insets.top + spacing.lg : spacing.md,
          paddingBottom: spacing.xxl + bottomInset + insets.bottom,
        },
      ]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    >
      {title ? (
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
          {headerRight}
        </View>
      ) : null}
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.md,
    gap: spacing.xl,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  headerText: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    ...type.largeTitle,
    color: colors.text,
  },
  subtitle: {
    ...type.subhead,
    color: colors.textMuted,
  },
});
