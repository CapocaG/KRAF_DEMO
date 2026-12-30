import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Navigation } from "swiper/modules";
import "swiper/css";
import { reviews } from "../../config/studio";
export default function Reviews() {
  return (
    <section id="resenas" className="paper">
      <div>
        <h2>Reseñas</h2>
        <small>Reseñas de demostración</small>
      </div>
      <div className="review">
        <button aria-label="Reseña anterior" className="circle prev">
          ←
        </button>
        <Swiper
          modules={[Navigation, A11y]}
          navigation={{ prevEl: ".prev", nextEl: ".next" }}
          a11y={{
            prevSlideMessage: "Reseña anterior",
            nextSlideMessage: "Reseña siguiente",
            slideLabelMessage: "{{index}} de {{slidesLength}}",
          }}
          rewind
        >
          {reviews.map(([name, text, date, stars]) => (
            <SwiperSlide key={name}>
              <span aria-label={stars + " de 5 estrellas"}>
                {"★".repeat(stars)}
              </span>
              <blockquote>“{text}”</blockquote>
              <p>
                {name} · {date}
              </p>
            </SwiperSlide>
          ))}
        </Swiper>
        <button aria-label="Reseña siguiente" className="circle next">
          →
        </button>
      </div>
    </section>
  );
}
