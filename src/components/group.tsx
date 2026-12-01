import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { colors, radius, spacing, touchTarget, type } from "@/theme";

import { Icon, type IconName } from "./icon";

/** Sección con título opcional y un bloque de filas agrupadas. */
export function Section({
  title,
  action,
  footer,
  children,
  style,
}: {
  title?: string;
  action?: ReactNode;
  footer?: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.section, style]}>
      {title || action ? (
        <View style={styles.sectionHeader}>
          {title ? <Text style={styles.sectionTitle}>{title}</Text> : <View />}
          {action}
        </View>
      ) : null}
      {children}
      {footer ? <Text style={styles.footer}>{footer}</Text> : null}
    </View>
  );
}

export function Group({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.group, style]}>{children}</View>;
}

export function Separator({ inset = spacing.md }: { inset?: number }) {
  return <View style={[styles.separator, { marginLeft: inset }]} />;
}

type RowProps = {
  label: string;
  detail?: string;
  value?: string;
  icon?: IconName;
  iconColor?: string;
  onPress?: () => void;
  right?: ReactNode;
  destructive?: boolean;
  chevron?: boolean;
};

/** Fila de lista: se resalta al pulsar (sin escalar). */
export function Row({ label, detail, value, icon, iconColor, onPress, right, destructive, chevron }: RowProps) {
  const content = (
    <>
      {icon ? <Icon name={icon} size={22} color={iconColor ?? (destructive ? colors.danger : colors.textMuted)} /> : null}
      <View style={styles.rowText}>
        <Text style={[styles.rowLabel, destructive && { color: colors.danger }]} numberOfLines={2}>
          {label}
        </Text>
        {detail ? (
          <Text style={styles.rowDetail} numberOfLines={2}>
            {detail}
          </Text>
        ) : null}
      </View>
      {value ? <Text style={styles.rowValue}>{value}</Text> : null}
      {right}
      {(chevron ?? !!onPress) && !right ? <Icon name="chevron-right" size={18} color={colors.textFaint} /> : null}
    </>
  );

  if (!onPress) return <View style={styles.row}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surfacePressed }]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xs,
    minHeight: 28,
  },
  sectionTitle: {
    ...type.headline,
    color: colors.text,
  },
  footer: {
    ...type.footnote,
    color: colors.textMuted,
    paddingHorizontal: spacing.xs,
  },
  group: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    overflow: "hidden",
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.separator,
  },
  row: {
    minHeight: touchTarget + 8,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  rowText: {
    flex: 1,
    gap: spacing.xxs,
  },
  rowLabel: {
    ...type.body,
    color: colors.text,
  },
  rowDetail: {
    ...type.footnote,
    color: colors.textMuted,
  },
  rowValue: {
    ...type.metric,
    fontSize: 20,
    color: colors.text,
  },
});
