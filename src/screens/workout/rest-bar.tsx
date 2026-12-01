import { useEffect, useRef } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "@/components/icon";
import { restRemainingSec, useWorkoutsStore } from "@/features/workouts/store";
import { beep } from "@/lib/beep";
import { formatClock } from "@/lib/format";
import { useNow } from "@/lib/use-now";
import { colors, radius, spacing, touchTarget, type } from "@/theme";

/** Temporizador de descanso fijo en la parte inferior. Se basa en marcas de tiempo: sobrevive a cierres. */
export function RestBar() {
  const insets = useSafeAreaInsets();
  const active = useWorkoutsStore((s) => s.active);
  const { pauseRest, resumeRest, adjustRest, skipRest } = useWorkoutsStore.getState();
  const now = useNow(250, !!active?.rest);
  const remaining = active ? restRemainingSec(active, now) : null;
  const finished = remaining != null && remaining <= 0;
  const beeped = useRef<number | null>(null);

  const endsAt = active?.rest?.endsAt ?? null;
  useEffect(() => {
    if (finished && endsAt != null && beeped.current !== endsAt) {
      beeped.current = endsAt;
      beep();
    }
  }, [finished, endsAt]);

  if (!active?.rest || remaining == null) return null;

  const paused = active.rest.pausedRemaining != null;
  const total = Math.max(1, active.rest.totalSec);
  const progress = Math.min(1, Math.max(0, 1 - remaining / total));

  return (
    <View style={[styles.bar, finished && styles.finished, { paddingBottom: insets.bottom + spacing.sm }]}>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${progress * 100}%` }]} />
      </View>
      <View style={styles.row}>
        <View style={styles.time}>
          <Text style={[styles.label, finished && styles.onLive]}>
            {finished ? "Descanso terminado" : paused ? "Descanso en pausa" : "Descanso"}
          </Text>
          <Text style={[styles.clock, finished && styles.onLive]} accessibilityLiveRegion="polite">
            {finished ? "0:00" : formatClock(Math.ceil(remaining))}
          </Text>
        </View>
        {!finished ? (
          <>
            <BarButton label="−15" accessibilityLabel="Restar 15 segundos" onPress={() => adjustRest(-15)} />
            <BarButton label="+15" accessibilityLabel="Sumar 15 segundos" onPress={() => adjustRest(15)} />
            <BarButton
              icon={paused ? "play" : "pause"}
              accessibilityLabel={paused ? "Reanudar descanso" : "Pausar descanso"}
              onPress={() => (paused ? resumeRest() : pauseRest())}
            />
          </>
        ) : null}
        <BarButton
          label={finished ? "Cerrar" : "Saltar"}
          accessibilityLabel={finished ? "Cerrar temporizador" : "Saltar descanso"}
          onPress={skipRest}
          strong
          live={finished}
        />
      </View>
    </View>
  );
}

function BarButton({
  label,
  icon,
  accessibilityLabel,
  onPress,
  strong,
  live,
}: {
  label?: string;
  icon?: "play" | "pause";
  accessibilityLabel: string;
  onPress: () => void;
  strong?: boolean;
  live?: boolean;
}) {
  const fg = live ? colors.onLive : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        live && styles.liveButton,
        pressed && { opacity: 0.7 },
      ]}
    >
      {icon ? <Icon name={icon} size={20} color={fg} /> : null}
      {label ? <Text style={[strong ? styles.buttonStrong : styles.buttonLabel, { color: fg }]}>{label}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surfacePressed,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    gap: spacing.sm,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
  finished: {
    backgroundColor: colors.live,
  },
  track: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.separator,
    overflow: "hidden",
  },
  fill: {
    height: 4,
    backgroundColor: colors.live,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  time: {
    flex: 1,
  },
  label: {
    ...type.caption,
    color: colors.textMuted,
  },
  onLive: {
    color: colors.onLive,
  },
  clock: {
    ...type.metricLarge,
    color: colors.live,
  },
  button: {
    minWidth: touchTarget,
    height: touchTarget,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.input,
  },
  liveButton: {
    backgroundColor: "rgba(14, 24, 48, 0.12)",
  },
  buttonLabel: {
    ...type.subhead,
    fontVariant: ["tabular-nums"],
  },
  buttonStrong: {
    ...type.subheadStrong,
  },
});
