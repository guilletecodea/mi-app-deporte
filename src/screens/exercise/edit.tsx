import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/button";
import { Chip } from "@/components/chip";
import { TextField } from "@/components/fields";
import { Screen } from "@/components/screen";
import { useExercise, useExercisesStore } from "@/features/exercises/store";
import {
  EQUIPMENT,
  EQUIPMENT_LABELS,
  MOVEMENT_LABELS,
  MUSCLES,
  MUSCLE_LABELS,
  type Equipment,
  type Movement,
  type Muscle,
} from "@/features/exercises/types";
import { notify } from "@/lib/confirm";
import { colors, spacing, type } from "@/theme";

const lines = (text: string) =>
  text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

/** Crear o editar un ejercicio personalizado. */
export function ExerciseEdit({ id }: { id?: string }) {
  const router = useRouter();
  const existing = useExercise(id ?? "__new__");
  const isEdit = !!id && existing.custom === true;
  const saveCustom = useExercisesStore((s) => s.saveCustom);

  const [name, setName] = useState(isEdit ? existing.name : "");
  const [primary, setPrimary] = useState<Muscle>(isEdit ? existing.primary : "pecho");
  const [secondary, setSecondary] = useState<Muscle[]>(isEdit ? existing.secondary : []);
  const [equipment, setEquipment] = useState<Equipment>(isEdit ? existing.equipment : "mancuernas");
  const [movement, setMovement] = useState<Movement>(isEdit ? existing.movement : "compuesto");
  const [unilateral, setUnilateral] = useState(isEdit ? !!existing.unilateral : false);
  const [technique, setTechnique] = useState(isEdit ? existing.technique : "");
  const [steps, setSteps] = useState(isEdit ? existing.steps.join("\n") : "");
  const [mistakes, setMistakes] = useState(isEdit ? existing.mistakes.join("\n") : "");

  const save = () => {
    if (!name.trim()) {
      notify("Falta el nombre", "Escribe un nombre para el ejercicio.");
      return;
    }
    const savedId = saveCustom({
      id: isEdit ? id : undefined,
      name: name.trim(),
      primary,
      secondary: secondary.filter((m) => m !== primary),
      equipment,
      movement,
      unilateral,
      technique: technique.trim(),
      steps: lines(steps),
      mistakes: lines(mistakes),
      alternatives: isEdit ? existing.alternatives : [],
    });
    if (isEdit) router.back();
    else router.replace({ pathname: "/exercises/[id]", params: { id: savedId } });
  };

  return (
    <>
      <Stack.Screen options={{ title: isEdit ? "Editar ejercicio" : "Nuevo ejercicio" }} />
      <Screen>
        <TextField label="Nombre" value={name} onChange={setName} placeholder="Ej. Remo en T" autoFocus={!isEdit} />

        <Field label="Grupo muscular principal">
          {MUSCLES.map((m) => (
            <Chip key={m} label={MUSCLE_LABELS[m]} selected={primary === m} onPress={() => setPrimary(m)} />
          ))}
        </Field>

        <Field label="Músculos secundarios">
          {MUSCLES.filter((m) => m !== primary).map((m) => (
            <Chip
              key={m}
              label={MUSCLE_LABELS[m]}
              selected={secondary.includes(m)}
              onPress={() =>
                setSecondary((list) => (list.includes(m) ? list.filter((x) => x !== m) : [...list, m]))
              }
            />
          ))}
        </Field>

        <Field label="Material">
          {EQUIPMENT.map((e) => (
            <Chip key={e} label={EQUIPMENT_LABELS[e]} selected={equipment === e} onPress={() => setEquipment(e)} />
          ))}
        </Field>

        <Field label="Tipo de movimiento">
          {(["compuesto", "aislamiento"] as const).map((m) => (
            <Chip key={m} label={MOVEMENT_LABELS[m]} selected={movement === m} onPress={() => setMovement(m)} />
          ))}
          <Chip label="Unilateral" selected={unilateral} onPress={() => setUnilateral((u) => !u)} />
        </Field>

        <TextField label="Explicación técnica" value={technique} onChange={setTechnique} multiline />
        <TextField label="Instrucciones (una por línea)" value={steps} onChange={setSteps} multiline />
        <TextField label="Errores habituales (uno por línea)" value={mistakes} onChange={setMistakes} multiline />

        <Button label={isEdit ? "Guardar cambios" : "Crear ejercicio"} size="lg" onPress={save} />
      </Screen>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.wrap}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.sm,
  },
  label: {
    ...type.footnote,
    color: colors.textMuted,
  },
  wrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
});
