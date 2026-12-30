import signature from "../../assets/svg/kraf.svg?raw";
import { studio, works } from "../../config/studio";
import { Contact } from "../../components/shared/Contact";
import { booking } from "../../services/contact";
import { ArrowUpRight, ArrowDown } from "lucide-react";
export function Hero() {
  return (
    <section id="inicio">
      <img
        className="hero-photo"
        fetchPriority="high"
        src={studio.hero}
        srcSet={studio.small + " 960w, " + studio.hero + " 1942w"}
        sizes="(max-width:700px) 180vw, 100vw"
        alt="Tatuador trabajando en el brazo de un cliente"
      />
      <div className="intro">
        <div
          className="signature"
          dangerouslySetInnerHTML={{ __html: signature }}
        />
        <h1>Estudio de tatuajes · Perú</h1>
        <div className="hero-actions">
          <Contact message={booking}>Reservar por WhatsApp</Contact>
          <a href="#cotizador">
            Cotizar mi idea <ArrowUpRight size={18} />
          </a>
        </div>
      </div>
      <a className="down" href="#portafolio" aria-label="Ver portafolio">
        <div className="negatives">
          {works.slice(0, 3).map((w) => (
            <img key={w.id} src={w.image} alt="" />
          ))}
        </div>
        Ver portafolio <ArrowDown size={17} />
      </a>
    </section>
  );
}
