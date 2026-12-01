import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { colors, radius, spacing, touchTarget, type } from "@/theme";

import { Icon, type IconName } from "./icon";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "live";

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: IconName;
  size?: "md" | "lg";
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const VARIANTS: Record<Variant, { bg: string; pressed: string; fg: string }> = {
  primary: { bg: colors.accent, pressed: "#B0432F", fg: colors.onAccent },
  secondary: { bg: colors.surface, pressed: colors.surfacePressed, fg: colors.text },
  ghost: { bg: "transparent", pressed: colors.surface, fg: colors.text },
  danger: { bg: "transparent", pressed: colors.surface, fg: colors.danger },
  live: { bg: colors.live, pressed: "#D9AC45", fg: colors.onLive },
};

export function Button({ label, onPress, variant = "primary", icon, size = "md", disabled, style }: ButtonProps) {
  const v = VARIANTS[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        size === "lg" && styles.large,
        { backgroundColor: pressed ? v.pressed : v.bg, opacity: disabled ? 0.4 : 1 },
        style,
      ]}
    >
      <View style={styles.content}>
        {icon ? <Icon name={icon} size={20} color={v.fg} /> : null}
        <Text style={[size === "lg" ? styles.labelLarge : styles.label, { color: v.fg }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

type IconButtonProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  color?: string;
  size?: number;
  filled?: boolean;
  disabled?: boolean;
};

/** Botón solo con icono. `label` es para VoiceOver. */
export function IconButton({ icon, label, onPress, color = colors.text, size = 22, filled, disabled }: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [
        styles.iconButton,
        pressed && { backgroundColor: colors.surfacePressed },
        disabled && { opacity: 0.35 },
      ]}
    >
      <Icon name={icon} size={size} color={color} filled={filled} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: touchTarget,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    justifyContent: "center",
  },
  large: {
    minHeight: 56,
    borderRadius: radius.lg,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  label: {
    ...type.subheadStrong,
  },
  labelLarge: {
    ...type.bodyStrong,
  },
  iconButton: {
    width: touchTarget,
    height: touchTarget,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
});
