import { studio as s } from "../../config/studio";
import { Contact } from "../../components/shared/Contact";
import { MapPin } from "lucide-react";
export function Location() {
  return (
    <section id="ubicacion" className="block-section text-center">
      <div>
        <h2>Ubicación</h2>
        {s.embed && s.address && <p>{s.address}</p>}
        <p>
          Horario {s.hours || "por confirmar"} · Teléfono{" "}
          {s.number || "por confirmar"}
        </p>
        {s.map && (
          <a href={s.map} className="cta">
            Cómo llegar
          </a>
        )}
        <Contact />
      </div>
      {s.embed && s.address ? (
        <iframe title="Mapa del estudio" loading="lazy" src={s.embed} />
      ) : (
        <div className="map">
          <MapPin size={38} strokeWidth={1.4} />
          <strong>Perú</strong>
          {s.address || "Dirección por confirmar"}
        </div>
      )}
    </section>
  );
}
