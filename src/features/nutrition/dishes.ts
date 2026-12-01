import type { Dish } from "./types";

const d = (id: string, name: string, portion: string, kcal: number, p: number, c: number, f: number): Dish => ({
  id,
  name,
  portion,
  medium: { kcal, p, c, f },
});

/**
 * Platos típicos para el registro aproximado. Valores orientativos de una ración mediana;
 * pequeña = ×0,7 y grande = ×1,4. Siempre se registran como estimación («≈»).
 */
export const DISH_CATALOG: Dish[] = [
  d("pasta-tomate", "Pasta con tomate", "plato hondo normal", 550, 18, 95, 10),
  d("macarrones-bolonesa", "Macarrones con boloñesa", "plato hondo normal", 700, 32, 85, 24),
  d("pasta-carbonara", "Pasta carbonara", "plato hondo normal", 800, 30, 90, 35),
  d("paella", "Paella", "plato normal", 600, 25, 80, 18),
  d("arroz-pollo", "Arroz con pollo", "plato normal", 600, 35, 80, 14),
  d("lentejas-chorizo", "Lentejas con chorizo", "plato hondo", 500, 26, 55, 18),
  d("potaje-garbanzos", "Cocido o potaje de garbanzos", "plato hondo", 600, 32, 55, 26),
  d("pollo-patatas", "Pollo a la plancha con patatas", "pechuga y guarnición", 600, 45, 50, 22),
  d("filete-patatas", "Filete con patatas fritas", "filete y guarnición", 750, 40, 55, 40),
  d("pescado-verduras", "Pescado a la plancha con verduras", "filete y verduras", 350, 35, 15, 15),
  d("wok-pollo", "Wok de verduras con pollo", "plato normal", 500, 35, 50, 16),
  d("ensalada-atun", "Ensalada mixta con atún", "bol grande", 300, 20, 12, 20),
  d("tortilla-patatas", "Tortilla de patatas", "ración (1/6 de tortilla)", 350, 12, 22, 24),
  d("huevos-revueltos", "Huevos revueltos con tostada", "3 huevos y 1 tostada", 450, 25, 25, 27),
  d("bocadillo-jamon", "Bocadillo de jamón", "media barra", 450, 25, 55, 14),
  d("bocadillo-tortilla", "Bocadillo de tortilla", "media barra", 550, 18, 65, 24),
  d("sandwich-mixto", "Sándwich mixto", "2 rebanadas", 350, 18, 30, 17),
  d("hamburguesa", "Hamburguesa completa", "de restaurante, sin patatas", 750, 35, 55, 40),
  d("pizza", "Pizza", "3 porciones", 800, 33, 95, 30),
  d("kebab", "Kebab o durum", "1 unidad", 850, 40, 80, 40),
  d("sushi", "Sushi", "12 piezas", 550, 22, 90, 10),
  d("menu-del-dia", "Menú del día", "2 platos y postre", 1100, 50, 120, 42),
  d("tapas", "Tapas variadas", "una ración compartida", 500, 20, 30, 32),
  d("cereales-leche", "Cereales con leche", "bol normal", 350, 12, 60, 6),
  d("tostadas-tomate", "Tostadas con aceite y tomate", "2 tostadas", 350, 8, 45, 15),
  d("tostadas-aguacate", "Tostadas con aguacate y huevo", "2 tostadas", 450, 18, 35, 26),
  d("yogur-granola", "Yogur con fruta y granola", "bol", 350, 12, 50, 10),
  d("batido-proteina", "Batido de proteína con leche", "1 cacito y 300 ml de leche", 280, 32, 20, 7),
  d("bolleria", "Croissant o bollería", "1 pieza", 350, 6, 40, 18),
  d("postre", "Postre (tarta o helado)", "1 ración", 350, 5, 45, 16),
];
