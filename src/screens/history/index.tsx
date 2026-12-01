import { useRouter } from "expo-router";
import { View } from "react-native";

import { EmptyState } from "@/components/empty-state";
import { Group, Row, Section, Separator } from "@/components/group";
import { Screen } from "@/components/screen";
import { workoutSetCount, workoutVolume } from "@/features/workouts/stats";
import { useWorkoutsStore } from "@/features/workouts/store";
import type { Workout } from "@/features/workouts/types";
import { formatDate, formatDuration, formatVolume } from "@/lib/format";

const monthFmt = new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric" });

export function HistoryList() {
  const router = useRouter();
  const history = useWorkoutsStore((s) => s.history);

  if (history.length === 0) {
    return (
      <Screen>
        <EmptyState title="Sin entrenamientos todavía" body="Cuando termines tu primera sesión aparecerá aquí con todas sus series." />
      </Screen>
    );
  }

  const months: { key: string; label: string; items: Workout[] }[] = [];
  for (const w of history) {
    const d = new Date(w.startedAt);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    let group = months[months.length - 1];
    if (!group || group.key !== key) {
      const label = monthFmt.format(d);
      group = { key, label: label.charAt(0).toUpperCase() + label.slice(1), items: [] };
      months.push(group);
    }
    group.items.push(w);
  }

  return (
    <Screen>
      {months.map((m) => (
        <Section key={m.key} title={m.label} footer={`${m.items.length} entrenamientos`}>
          <Group>
            {m.items.map((w, i) => (
              <View key={w.id}>
                {i > 0 ? <Separator /> : null}
                <Row
                  label={w.name}
                  detail={`${formatDate(w.startedAt)}, ${formatDuration(w.durationSec)}, ${workoutSetCount(w)} series, ${formatVolume(workoutVolume(w))}`}
                  onPress={() => router.push({ pathname: "/history/[id]", params: { id: w.id } })}
                />
              </View>
            ))}
          </Group>
        </Section>
      ))}
    </Screen>
  );
}
