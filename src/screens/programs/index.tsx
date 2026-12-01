import { useRouter } from "expo-router";
import { View } from "react-native";

import { Button } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { Group, Row, Separator } from "@/components/group";
import { Screen } from "@/components/screen";
import { useProgramsStore } from "@/features/programs/store";

export function ProgramsList() {
  const router = useRouter();
  const programs = useProgramsStore((s) => s.programs);
  const active = useProgramsStore((s) => s.active);
  const createProgram = useProgramsStore((s) => s.createProgram);

  const create = () => {
    const id = createProgram("Nuevo programa");
    router.push({ pathname: "/programs/[id]", params: { id } });
  };

  return (
    <Screen>
      {programs.length === 0 ? (
        <EmptyState
          title="Planifica por semanas"
          body="Un programa repite tus rutinas durante varias semanas e incluye semanas de descarga con menos series y peso. La app te dice qué toca cada día y avanza de semana sola."
          action={<Button label="Crear programa" icon="plus" onPress={create} />}
        />
      ) : (
        <>
          <Group>
            {programs.map((p, i) => (
              <View key={p.id}>
                {i > 0 ? <Separator /> : null}
                <Row
                  label={p.name}
                  detail={`${p.weeks} semanas, ${p.routineIds.length} rutinas por semana${
                    p.deloadWeeks.length ? `, descarga en semana ${p.deloadWeeks.join(" y ")}` : ""
                  }${active?.programId === p.id ? `. Activo: semana ${active.week}` : ""}`}
                  onPress={() => router.push({ pathname: "/programs/[id]", params: { id: p.id } })}
                />
              </View>
            ))}
          </Group>
          <Button label="Crear programa" icon="plus" variant="secondary" onPress={create} />
        </>
      )}
    </Screen>
  );
}
