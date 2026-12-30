import { studio } from "../config/studio";
export const booking =
  "Hola, quisiera reservar una sesión en " +
  studio.name +
  ". ¿Qué fechas tienen disponibles?";
export const inquiry =
  "Hola, quisiera hacer una consulta al equipo de " + studio.name + ".";
export function whatsapp(message: string, number: string = studio.number) {
  const digits = number.replace(/[ +()-]/g, "");
  return /^\d{8,15}$/.test(digits)
    ? "https://wa.me/" + digits + "?text=" + encodeURIComponent(message)
    : "";
}
