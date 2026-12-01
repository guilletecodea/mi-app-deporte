import { Stack, useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Button, IconButton } from "@/components/button";
import { Chip } from "@/components/chip";
import { EmptyState } from "@/components/empty-state";
import { LabeledNumber, TextField } from "@/components/fields";
import { Group, Row, Section, Separator } from "@/components/group";
import { Screen } from "@/components/screen";
import { doneRoutineIds } from "@/features/programs/progress";
import { isDeloadWeek, useProgramsStore } from "@/features/programs/store";
import { useRoutinesStore } from "@/features/routines/store";
import { useWorkoutsStore } from "@/features/workouts/store";
import { confirmAction } from "@/lib/confirm";
import { colors, spacing, type } from "@/theme";

export function ProgramEditor({ id }: { id: string }) {
  const router = useRouter();
  const program = useProgramsStore((s) => s.programs.find((p) => p.id === id));
  const active = useProgramsStore((s) => s.active);
  const { updateProgram, removeProgram, activate, deactivate, setWeek } = useProgramsStore.getState();
  const routines = useRoutinesStore((s) => s.routines);
  const history = useWorkoutsStore((s) => s.history);

  if (!program) {
    return (
      <Screen>
        <EmptyState title="Programa no encontrado" body="Puede que se haya eliminado." />
      </Screen>
    );
  }

  const isActive = active?.programId === id;
  const weeks = Array.from({ length: program.weeks }, (_, i) => i + 1);
  const included = program.routineIds.map((rid) => routines.find((r) => r.id === rid)).filter((r) => r != null);
  const available = routines.filter((r) => !program.routineIds.includes(r.id));

  const move = (index: number, dir: -1 | 1) => {
    const list = [...program.routineIds];
    const target = index + dir;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    updateProgram(id, { routineIds: list });
  };

  return (
    <>
      <Stack.Screen options={{ title: program.name || "Programa" }} />
      <Screen>
        <View style={styles.form}>
          <TextField label="Nombre" value={program.name} onChange={(name) => updateProgram(id, { name })} />
          <TextField
            label="Notas"
            value={program.notes}
            onChange={(notes) => updateProgram(id, { notes })}
            placeholder="Objetivo del bloque, fechas…"
            multiline
          />
          <View style={styles.row}>
            <LabeledNumber
              label="Semanas"
              accessibilityLabel="Número de semanas"
              value={program.weeks}
              onChange={(v) => updateProgram(id, { weeks: v ?? 1 })}
            />
            <View style={styles.flex2} />
          </View>
        </View>

        <Section title="Rutinas de cada semana" footer="Se hacen en este orden. La app te propone la siguiente pendiente.">
          {included.length > 0 ? (
            <Group>
              {included.map((r, i) => (
                <View key={r.id}>
                  {i > 0 ? <Separator /> : null}
                  <Row
                    label={`${i + 1}. ${r.name}`}
                    right={
                      <View style={styles.tools}>
                        <IconButton icon="arrow-up" label="Subir" disabled={i === 0} onPress={() => move(i, -1)} />
                        <IconButton icon="arrow-down" label="Bajar" disabled={i === included.length - 1} onPress={() => move(i, 1)} />
                        <IconButton
                          icon="close"
                          label="Quitar del programa"
                          color={colors.textMuted}
                          onPress={() => updateProgram(id, { routineIds: program.routineIds.filter((x) => x !== r.id) })}
                        />
                      </View>
                    }
                  />
                </View>
              ))}
            </Group>
          ) : null}
          {available.length > 0 ? (
            <View style={styles.chips}>
              {available.map((r) => (
                <Chip key={r.id} label={`+ ${r.name}`} onPress={() => updateProgram(id, { routineIds: [...program.routineIds, r.id] })} />
              ))}
            </View>
          ) : routines.length === 0 ? (
            <Text style={styles.hint}>Primero crea rutinas en Entrenar.</Text>
          ) : null}
        </Section>

        <Section title="Semanas de descarga" footer="Toca las semanas que quieras que sean de descarga.">
          <View style={styles.chips}>
            {weeks.map((w) => (
              <Chip
                key={w}
                label={`Semana ${w}`}
                selected={program.deloadWeeks.includes(w)}
                onPress={() =>
                  updateProgram(id, {
                    deloadWeeks: program.deloadWeeks.includes(w)
                      ? program.deloadWeeks.filter((x) => x !== w)
                      : [...program.deloadWeeks, w],
                  })
                }
              />
            ))}
          </View>
          <Group style={styles.padded}>
            <View style={styles.row}>
              <LabeledNumber
                label="Series en descarga"
                suffix="%"
                accessibilityLabel="Porcentaje de series en descarga"
                value={Math.round(program.deload.setsFactor * 100)}
                onChange={(v) => updateProgram(id, { deload: { ...program.deload, setsFactor: clampPct(v) } })}
              />
              <LabeledNumber
                label="Peso en descarga"
                suffix="%"
                accessibilityLabel="Porcentaje de peso en descarga"
                value={Math.round(program.deload.weightFactor * 100)}
                onChange={(v) => updateProgram(id, { deload: { ...program.deload, weightFactor: clampPct(v) } })}
              />
            </View>
            <Text style={styles.hint}>
              Ejemplo: con 60 % de series y 90 % de peso, 4 series con 100 kg pasan a 2 series con 90 kg. Las sesiones de
              descarga no cuentan para la progresión.
            </Text>
          </Group>
        </Section>

        <Section title={isActive ? "Programa activo" : "Semanas"}>
          <Group>
            {weeks.map((w, i) => {
              const done = doneRoutineIds(history, id, w);
              const count = program.routineIds.filter((r) => done.has(r)).length;
              const current = isActive && active?.week === w;
              return (
                <View key={w}>
                  {i > 0 ? <Separator /> : null}
                  <Row
                    label={`Semana ${w}${isDeloadWeek(program, w) ? ", descarga" : ""}`}
                    detail={`${count} de ${program.routineIds.length} sesiones hechas${current ? ". Semana actual" : ""}`}
                    iconColor={current ? colors.live : undefined}
                    icon={current ? "flag" : undefined}
                    onPress={isActive ? () => setWeek(w) : undefined}
                  />
                </View>
              );
            })}
          </Group>
          {isActive ? <Text style={styles.hint}>Toca una semana para cambiar la semana actual.</Text> : null}
        </Section>

        <View style={styles.actions}>
          {isActive ? (
            <Button label="Desactivar programa" variant="secondary" onPress={deactivate} />
          ) : (
            <Button
              label="Activar programa"
              icon="play"
              size="lg"
              disabled={program.routineIds.length === 0}
              onPress={() => activate(id)}
            />
          )}
          <Button
            label="Eliminar programa"
            variant="danger"
            icon="trash"
            onPress={async () => {
              const ok = await confirmAction(
                "Eliminar programa",
                "Las rutinas y los entrenamientos hechos se conservan.",
                "Eliminar",
              );
              if (ok) {
                removeProgram(id);
                router.back();
              }
            }}
          />
        </View>
      </Screen>
    </>
  );
}

function clampPct(v: number | null): number {
  return Math.max(0.1, Math.min(1, (v ?? 100) / 100));
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.md,
  },
  row: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  flex2: {
    flex: 2,
  },
  tools: {
    flexDirection: "row",
    marginRight: -spacing.sm,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  padded: {
    padding: spacing.md,
    gap: spacing.md,
  },
  hint: {
    ...type.footnote,
    color: colors.textMuted,
    paddingHorizontal: spacing.xs,
  },
  actions: {
    gap: spacing.sm,
  },
});
