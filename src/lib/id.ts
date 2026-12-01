let counter = 0;

/** Identificador único corto, ordenable por fecha de creación. */
export function createId(): string {
  counter = (counter + 1) % 1296;
  return (
    Date.now().toString(36) +
    counter.toString(36).padStart(2, "0") +
    Math.random().toString(36).slice(2, 6)
  );
}
