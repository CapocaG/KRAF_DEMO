import { z } from "zod";
export const zones = [
  "Hombro",
  "Brazo",
  "Antebrazo",
  "Mano",
  "Pecho",
  "Espalda",
  "Abdomen",
  "Costillas",
  "Muslo",
  "Pantorrilla",
  "Tobillo",
  "Cuello",
  "Otras zonas",
];
const measure = z
  .string()
  .refine(
    (s) => Number.isFinite(Number(s)) && Number(s) > 0,
    "Ingresa una medida positiva.",
  );
const required = z.string().trim().min(1, "Completa este campo.");
export const steps = [
  z.object({ style: required }),
  z.object({ zone: required, height: measure, width: measure }),
  z.object({
    color: required,
    idea: required.max(700, "Usa hasta 700 caracteres."),
    artist: required,
  }),
];
export const empty = {
  style: "",
  zone: "",
  height: "",
  width: "",
  color: "",
  idea: "",
  artist: "Sin preferencia",
};
export type Quote = typeof empty;
export const summary = (q: Quote) => [
  ["Estilo", q.style],
  ["Zona y tamaño", q.zone + " · " + q.height + " × " + q.width + " cm"],
  ["Color", q.color],
  ["Artista", q.artist],
  ["Idea", q.idea],
];
export const message = (q: Quote) =>
  "Hola, quisiera cotizar un tatuaje.\n" +
  summary(q)
    .map((row) => row.join(": "))
    .join("\n");
export const fileError = (f: File) =>
  !["image/jpeg", "image/png", "image/webp"].includes(f.type)
    ? "Usa JPG, PNG o WebP."
    : f.size > 5 * 1024 * 1024
      ? "El archivo supera los 5 MB."
      : "";
