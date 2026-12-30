import { artists } from "../../config/studio";
import { Contact } from "../../components/shared/Contact";
import { useFilter } from "../portfolio/Portfolio";
export function Artists() {
  return (
    <section id="artistas" className="block-section">
      <h2>Artistas</h2>
      <div className="portraits">
        {artists.map((a) => (
          <article key={a.name}>
            <img
              src={a.image}
              alt={"Retrato ilustrativo de " + a.name}
              loading="lazy"
            />
            <div>
              <h3>{a.name}</h3>
              <strong>{a.specialty}</strong>
              <p>{a.bio}</p>
              <a
                href="#portafolio"
                onClick={() => useFilter.getState().set(a.name)}
              >
                Ver portafolio
              </a>
              {a.social && <a href={a.social}>Instagram</a>}
              <Contact
                className="flex gap-2 items-center"
                message={
                  "Hola, quiero consultar disponibilidad con " + a.name + "."
                }
              >
                Contactar
              </Contact>
            </div>
          </article>
        ))}
      </div>
      <small>
        Perfiles de demostración · Nombres y especialidades por confirmar
      </small>
    </section>
  );
}
