const e = import.meta.env;
export const studio = {
  name: "KRAF_TATOO",
  logo: "/logo.png",
  hero: "/hero1942.webp",
  small: "/hero960.webp",
  number: e.VITE_WHATSAPP_NUMBER || "",
  address: e.VITE_ADDRESS,
  hours: e.VITE_HOURS,
  map: e.VITE_GOOGLE_MAPS_URL,
  embed: e.VITE_GOOGLE_MAPS_EMBED_URL,
  social: {
    Instagram: e.VITE_INSTAGRAM_URL,
    Facebook: e.VITE_FACEBOOK_URL,
    TikTok:
      e.VITE_TIKTOK_URL ||
      "https://www.tiktok.com/@fk_tattoo29?is_from_webapp=1&sender_device=pc",
  },
};
export const sections = {
  inicio: "Inicio",
  portafolio: "Portafolio",
  artistas: "Artistas",
  cotizador: "Cotizador",
  resenas: "Reseñas",
  ubicacion: "Ubicación",
  reservar: "Reservar",
};
export const artists = [
  {
    name: "Ryan",
    image: "/foto6.webp",
    bio: "Composiciones de inspiración japonesa y retratos en negro y gris.",
    specialty: "Japonés tradicional · Realismo",
    social: "",
  },
  {
    name: "Sora",
    image: "/foto7.webp",
    bio: "Diseños botánicos que combinan trazos delicados y color.",
    specialty: "Línea fina · Personalizados",
    social: "",
  },
];
export const categories = [
  "Todos",
  "Japonés tradicional",
  "Diseños propios",
  "Realismo",
  "Blackwork",
  "Fine Line",
  "Personalizados",
];
export const styles = [
  "Línea fina",
  "Japonés tradicional",
  "Realismo",
  "Blackwork",
  "Diseño personalizado",
  "Otro estilo",
].map((name, i) => ({ name, image: "/estilo" + i + ".webp" }));
export const works = [
  ["David", 3, 0, "Rostro de mármol con sombras profundas"],
  ["Hibisco", 2, 1, "Flor roja con hojas verdes"],
  ["Koi", 1, 0, "Carpa naranja entre olas azules"],
  ["León", 6, 0, "Retrato de león en tonos cálidos"],
  ["Cuervo", 4, 0, "Cuervo negro frente a la luna"],
  ["Olivo", 5, 1, "Rama de olivo en trazos finos"],
].map(([name, c, a, description], i) => ({
  id: i + 23,
  name: String(name),
  image: "/foto" + i + ".webp",
  stencil: "/tinta" + i + ".webp",
  artist: artists[Number(a)].name,
  description: String(description),
  category: categories[Number(c)],
  style: i === 3 ? "Realismo" : categories[Number(c)],
  zone: "Brazo",
  alt: description + " sobre el brazo",
}));
export const reviews = [
  ["Lucía", "El diseño quedó tal como lo imaginaba.", "12 de junio de 2026", 5],
  [
    "Mateo",
    "Me ayudaron a elegir el tamaño para mi antebrazo.",
    "7 de julio de 2026",
    5,
  ],
  [
    "Ana",
    "Pude ajustar cada detalle de las hojas antes de la sesión.",
    "3 de agosto de 2026",
    5,
  ],
] as const;
