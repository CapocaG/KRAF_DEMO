import { studio, styles } from "../config/studio";
export interface Reply {
  label: string;
  text: string;
  target?: string;
  contact?: boolean;
}
export const answers: Reply[] = [
  {
    label: "Cotizar un tatuaje",
    text: "Elige el estilo y las medidas para preparar tu solicitud.",
    target: "cotizador",
  },
  {
    label: "Reservar una cita",
    text: "Consulta la disponibilidad por WhatsApp.",
    target: "reservar",
  },
  {
    label: "Consultar estilos",
    text: styles.map((s) => s.name).join(" · "),
    target: "portafolio",
  },
  {
    label: "Conocer a los artistas",
    text: "Explora los perfiles y sus diseños.",
    target: "artistas",
  },
  {
    label: "Consultar ubicación",
    text: studio.address || "La dirección está por confirmar.",
    target: "ubicacion",
  },
  {
    label: "Consultar horarios",
    text: studio.hours || "El horario está por confirmar.",
    contact: true,
  },
  {
    label: "Preguntas frecuentes",
    text: "¿Cómo envío una referencia? Adjunta la imagen al abrir WhatsApp. El estudio confirmará el precio tras revisar tu idea.",
    target: "cotizador",
  },
  {
    label: "Hablar con una persona",
    text: "Escríbenos directamente por WhatsApp.",
    contact: true,
  },
];
export interface AssistantService {
  respond: (label: string) => Promise<Reply>;
}
export const assistant: AssistantService = {
  async respond(label) {
    await new Promise((r) => setTimeout(r, 420));
    return answers.find((a) => a.label === label) ?? answers[7];
  },
};
