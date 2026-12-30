import { Contact } from "../../components/shared/Contact";
import { booking } from "../../services/contact";
export function Booking() {
  return (
    <section id="reservar" className="block-section text-center">
      <div>
        <h2>Reserva tu sesión</h2>
        <p>Cuéntanos tu idea y coordinemos una fecha.</p>
      </div>
      <div>
        <Contact message={booking}>Reservar por WhatsApp</Contact>
        <a className="block underline mt-5" href="#cotizador">
          Cotizar primero
        </a>
      </div>
    </section>
  );
}
