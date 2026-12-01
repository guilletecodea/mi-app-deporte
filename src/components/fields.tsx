import { useState } from "react";
import { Platform, StyleSheet, Text, TextInput, View, type StyleProp, type TextStyle } from "react-native";

import { formatNumber, parseDecimal } from "@/lib/format";
import { colors, radius, spacing, touchTarget, type } from "@/theme";

type NumberFieldProps = {
  value: number | null | undefined;
  onChange: (value: number | null) => void;
  placeholder?: string;
  decimal?: boolean;
  accessibilityLabel: string;
  style?: StyleProp<TextStyle>;
  /** Fondo transparente (dentro de filas de series). */
  bare?: boolean;
};

/**
 * Campo numérico. Acepta coma o punto decimal y abre el teclado numérico del iPhone.
 * Mantiene el texto escrito mientras se edita (p. ej. "82," a medio escribir).
 */
export function NumberField({ value, onChange, placeholder, decimal, accessibilityLabel, style, bare }: NumberFieldProps) {
  const external = value == null ? "" : formatNumber(value, 2).replace(/\./g, "");
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <TextInput
      accessibilityLabel={accessibilityLabel}
      value={draft ?? external}
      placeholder={placeholder}
      placeholderTextColor={colors.textFaint}
      keyboardType={decimal ? "decimal-pad" : "number-pad"}
      inputMode={decimal ? "decimal" : "numeric"}
      selectTextOnFocus
      onFocus={() => setDraft(external)}
      onChangeText={(text) => {
        const clean = text.replace(decimal ? /[^0-9.,]/g : /[^0-9]/g, "");
        setDraft(clean);
        const parsed = parseDecimal(clean);
        if (clean === "" || parsed != null) onChange(parsed);
      }}
      onBlur={() => setDraft(null)}
      style={[styles.number, bare && styles.bare, style]}
    />
  );
}

type TextFieldProps = {
  value: string;
  onChange: (text: string) => void;
  placeholder?: string;
  label?: string;
  multiline?: boolean;
  autoFocus?: boolean;
  accessibilityLabel?: string;
};

export function TextField({ value, onChange, placeholder, label, multiline, autoFocus, accessibilityLabel }: TextFieldProps) {
  return (
    <View style={styles.textWrap}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        accessibilityLabel={accessibilityLabel ?? label}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.textFaint}
        multiline={multiline}
        autoFocus={autoFocus}
        style={[styles.text, multiline && styles.multiline]}
      />
    </View>
  );
}

/** Campo numérico con etiqueta encima, para formularios. */
export function LabeledNumber({
  label,
  suffix,
  ...props
}: NumberFieldProps & { label: string; suffix?: string }) {
  return (
    <View style={styles.labeled}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.numberRow}>
        <NumberField {...props} style={[styles.formNumber, props.style]} />
        {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  number: {
    ...type.metric,
    color: colors.text,
    backgroundColor: colors.input,
    borderRadius: radius.sm,
    minHeight: touchTarget - 4,
    paddingHorizontal: spacing.sm,
    textAlign: "center",
    ...(Platform.OS === "web" ? { outlineStyle: "none" as never, minWidth: 0 } : null),
  },
  bare: {
    backgroundColor: "transparent",
  },
  textWrap: {
    gap: spacing.xs,
  },
  label: {
    ...type.footnote,
    color: colors.textMuted,
  },
  text: {
    ...type.body,
    color: colors.text,
    backgroundColor: colors.input,
    borderRadius: radius.sm,
    minHeight: touchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    ...(Platform.OS === "web" ? { outlineStyle: "none" as never } : null),
  },
  multiline: {
    minHeight: 88,
    textAlignVertical: "top",
  },
  labeled: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 72,
  },
  numberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  formNumber: {
    flex: 1,
  },
  suffix: {
    ...type.footnote,
    color: colors.textMuted,
  },
});
