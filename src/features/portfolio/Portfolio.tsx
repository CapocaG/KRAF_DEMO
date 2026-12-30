import { lazy, Suspense, useState, useRef, useLayoutEffect } from "react";
import "./portfolio.css";
import {
  Camera,
  SlidersHorizontal,
  ChevronDown,
  ArrowUpRight,
  Heart,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { works, categories, artists } from "../../config/studio";
import { Contact, Modal } from "../../components/shared/Contact";
import { filmScroll } from "../../animations/scroll";
const Editor = lazy(() =>
  import("../quotation/TryOn").then((m) => ({ default: m.Editor })),
);
export const useFilter = create<{
  filter: string;
  set: (filter: string) => void;
}>((set) => ({ filter: "Todos", set: (filter) => set({ filter }) }));
export const useLikes = create(
  persist<{ ids: number[]; toggle: (id: number) => void }>(
    (set) => ({
      ids: [],
      toggle: (id) =>
        set(({ ids }) => ({
          ids: ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
        })),
    }),
    { name: "kraf-favoritos" },
  ),
);
export function Portfolio() {
  const [stencil, tryDesign] = useState<string>();
  const { filter, set } = useFilter(),
    { ids, toggle } = useLikes(),
    [selected, show] = useState<(typeof works)[number]>(),
    track = useRef<HTMLDivElement>(null);
  const list = works.filter(
    (w) =>
      filter === "Todos" ||
      w.category === filter ||
      w.artist === filter ||
      (filter === "Favoritos" && ids.includes(w.id)),
  );
  const [position, update] = useState(0);
  const [visible, resize] = useState(4);
  const controller = useRef<ReturnType<typeof filmScroll>>(undefined);
  useLayoutEffect(() => {
    const el = track.current!;
    el.scrollLeft = 0;
    controller.current = filmScroll(el);

    const sync = () => {
      const first = el.querySelector("article");
      const stride = (first?.offsetWidth ?? 0) + 14;
      update(Math.round(el.scrollLeft / stride));
      resize(Math.max(1, Math.round(el.clientWidth / stride)));
    };
    sync();
    el.addEventListener("scroll", sync);
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(sync);
    observer?.observe(el);
    return () => {
      observer?.disconnect();
      el.removeEventListener("scroll", sync);
      controller.current?.destroy();
    };
  }, [filter, list.length]);
  return (
    <section id="portafolio" className="block-section">
      <div className="portfolio-head">
        <h2>Portafolio</h2>
        <div className="film-line" aria-hidden="true" />
        <div className="portfolio-tools">
          <label className="filter-select">
            <SlidersHorizontal size={17} />
            <select
              aria-label="Filtrar portafolio"
              value={filter}
              onChange={(e) => set(e.target.value)}
            >
              {[...categories, "Favoritos", ...artists.map((a) => a.name)].map(
                (c) => (
                  <option key={c}>{c}</option>
                ),
              )}
            </select>
            <ChevronDown size={15} />
          </label>
          <button
            className="saved"
            aria-label="Ver favoritos"
            aria-pressed={filter === "Favoritos"}
            onClick={() => set(filter === "Favoritos" ? "Todos" : "Favoritos")}
          >
            <Heart
              size={18}
              fill={filter === "Favoritos" ? "currentColor" : "none"}
            />
            {ids.length}
          </button>
          {[-1, 1].map((d) => (
            <button
              key={d}
              disabled={
                d < 0 ? position === 0 : position + visible >= list.length
              }
              className="circle"
              aria-label={d < 0 ? "Foto anterior" : "Foto siguiente"}
              onClick={() => controller.current?.move(d)}
            >
              {d < 0 ? <ArrowLeft /> : <ArrowRight />}
            </button>
          ))}
        </div>
      </div>
      <div className="film" data-count={list.length} ref={track}>
        {list.map((w) => (
          <article key={w.id}>
            <div className="edge-code" aria-hidden="true">
              <span>{w.id}</span>
            </div>
            <button onClick={() => show(w)} aria-label={"Ampliar " + w.name}>
              <img loading="lazy" alt={w.alt} src={w.image} />
              <ArrowUpRight className="enlarge" size={22} />
              <strong>
                {w.name}
                <em>{w.artist}</em>
              </strong>
            </button>
            <button
              className="circle like"
              aria-label={"Favorito " + w.name}
              aria-pressed={ids.includes(w.id)}
              onClick={() => toggle(w.id)}
            >
              <Heart
                size={18}
                fill={ids.includes(w.id) ? "currentColor" : "none"}
              />
            </button>
            <button
              className="try-frame"
              aria-label={"Probar " + w.name}
              onClick={() => tryDesign(w.stencil)}
            >
              <Camera size={16} />
              Probar
            </button>
          </article>
        ))}
        {!list.length && (
          <div className="empty-roll">
            <Heart size={30} />
            Pulsa el corazón de una foto para guardarla aquí.
            <button onClick={() => set("Todos")}>
              Explorar todas las obras
            </button>
          </div>
        )}
      </div>
      <div className="roll-footer">
        <small>Galería de demostración · Imágenes generadas</small>
        {list.length > 0 && (
          <div className="roll-counter" aria-live="polite">
            {list.length > visible && (
              <div className="roll-meter">
                <i
                  style={{
                    width: (100 * visible) / list.length + "%",
                    left: (100 * position) / list.length + "%",
                  }}
                />
              </div>
            )}
            {list.length > visible
              ? position +
                1 +
                " – " +
                Math.min(position + visible, list.length) +
                " de " +
                list.length
              : list.length === 1
                ? "1 obra"
                : list.length + " obras"}
          </div>
        )}
      </div>
      {selected && (
        <Modal title={selected.name} close={() => show(undefined)}>
          <img
            className="max-h-[46svh] mx-auto"
            src={selected.image}
            alt={selected.alt}
          />
          <h3>
            {selected.name} · {selected.artist}
          </h3>
          <p>
            {selected.style} · {selected.zone}
          </p>
          <p>{selected.description}</p>
          <button
            className="try-detail"
            onClick={() => tryDesign(selected.stencil)}
          >
            <Camera size={18} />
            Probar en foto o cámara
          </button>
          <Contact
            message={
              "Hola, me interesa un diseño similar a " +
              selected.name +
              " (#" +
              selected.id +
              ") de " +
              selected.artist +
              "."
            }
          >
            Solicitar un diseño similar
          </Contact>
        </Modal>
      )}
      {stencil && (
        <Suspense fallback={<span role="status">Abriendo probador…</span>}>
          <Editor stencil={stencil} close={() => tryDesign(undefined)} />
        </Suspense>
      )}
    </section>
  );
}
