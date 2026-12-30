import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { FullscreenToggle } from "./FullscreenToggle";
import { ExtractPicker } from "./ExtractPicker";
import { useCamera } from "./useCamera";
import {
  Plus,
  Trash2,
  SwitchCamera,
  VideoOff,
  Camera,
  Download,
  Eye,
  RotateCcw,
  Upload,
} from "lucide-react";
import { Modal } from "../../components/shared/Contact";
import { styles, works } from "../../config/studio";
import { fileError } from "../../validations/quote";
import "./try-on.css";

import {
  initial,
  layer,
  locate,
  offsetOf,
  nextOffset,
  paint,
  manga,
  type Layer,
} from "./layers";
import { inside, type Point, type Surface } from "./surface";
import { useGestures } from "./useGestures";
import { createPortal } from "react-dom";

type Photo = HTMLCanvasElement;

async function decode(source: Blob, ink = false) {
  const bitmap = await createImageBitmap(source);
  try {
    const canvas = document.createElement("canvas");
    const ratio = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    if (ink) {
      // Convert pale paper to white before multiplying the ink into the skin.
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < pixels.data.length; i += 4) {
        const data = pixels.data;
        if (Math.min(data[i], data[i + 1], data[i + 2]) > 221)
          data[i] = data[i + 1] = data[i + 2] = 255;
      }
      ctx.putImageData(pixels, 0, 0);
    }
    return canvas;
  } finally {
    bitmap.close();
  }
}

export function Editor({
  style,
  close,
  stencil,
}: {
  style?: string;
  stencil?: string;
  close: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const camera = useCamera();
  const [still, place] = useState<{
    photo: Photo;
    fit: Surface;
  }>();
  const placement = camera.active
    ? camera.frame?.tracking
      ? { photo: camera.frame.photo, fit: camera.frame.tracking.surface }
      : undefined
    : still;
  const photo = camera.active ? camera.frame?.photo : still?.photo;
  const [layers, update] = useState<Layer[]>(() => [
    layer(
      1,
      stencil ?? styles.find((s) => s.name === style)?.image ?? styles[0].image,
    ),
  ]);
  const [id, activate] = useState(1);
  const serial = useRef(1);
  const active = layers.find((item) => item.id === id)!;
  const { ink, design, pose } = active;
  const base = camera.active ? camera.frame?.tracking?.anchor : placement?.fit;
  const anchor =
    placement && base ? locate(active, placement.fit, base) : undefined;
  function change(patch: Partial<Layer>) {
    update((items) =>
      items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }
  function set(pose: typeof initial) {
    change({ pose });
  }
  function select(design: string) {
    if (design === active.design && ink) return;
    change({
      design,
      ink: undefined,
      sleeve: design === manga,
      ...(design === manga || active.sleeve
        ? { pose: initial, offset: { x: 0, y: 0 } }
        : {}),
    });
  }
  function add() {
    const item = layer(
      ++serial.current,
      active.sleeve ? styles[0].image : active.design,
    );
    if (!active.sleeve) item.ink = active.ink;
    item.offset = nextOffset(layers, placement?.fit, base);
    item.pose = { size: 65, angle: 0 };
    update([...layers, item]);
    activate(item.id);
    requestAnimationFrame(() =>
      document
        .querySelector(".layer-list button[aria-pressed=true]")
        ?.scrollIntoView({ block: "nearest", inline: "nearest" }),
    );
    compare(false);
    warn("");
  }
  function remove() {
    const rest = layers.filter((l) => l.id !== id);
    if (rest.length) {
      update(rest);
      activate(rest.at(-1)!.id);
      compare(false);
      warn("");
    }
  }
  const patch = useRef<HTMLCanvasElement | null>(null);
  const [before, compare] = useState(false);
  const [error, warn] = useState("");
  const [busy, loading] = useState(false);

  useEffect(() => {
    if (!design || ink) return;

    fetch(design)
      .then((r) => r.blob())
      .then((b) => decode(b, true))
      .then((result) => {
        update((items) =>
          items.map((item) =>
            item.id === id && item.design === design
              ? { ...item, ink: result }
              : item,
          ),
        );
      })
      .catch(() => {
        warn("No se pudo abrir el diseño. Elige otro.");
      });
  }, [design, id, ink]);
  useEffect(() => {
    const el = canvas.current;
    if (!photo || !el) return;
    const ctx = el.getContext("2d")!;
    ctx.clearRect(0, 0, el.width, el.height);
    ctx.drawImage(photo, 0, 0);
    if (before || !placement || !base) return;
    const { fit } = placement;

    patch.current ??= document.createElement("canvas");
    paint(ctx, layers, fit, base, patch.current, camera.active ? 360 : 640);
  }, [placement, photo, layers, before, base, camera.frame, camera.active]);
  async function upload(file: File, custom: boolean) {
    camera.clear();
    const issue = fileError(file);
    warn(issue);
    if (issue) return;
    loading(true);
    try {
      const image = await decode(file, custom);
      if (custom) {
        change({ design: "", ink: image });
      } else {
        const { detectSkin } = await import("./detectSkin");
        const fit = await detectSkin(image);
        if (!fit) {
          place(undefined);
          warn(
            "No distinguimos la zona. Usa una foto más cercana, con buena luz y un fondo sencillo.",
          );
          return;
        }
        place({ photo: image, fit });
      }
      compare(false);
    } catch {
      warn("No se pudo leer la imagen. Prueba con otra foto JPG, PNG o WebP.");
    } finally {
      loading(false);
    }
  }

  function position(p: Point) {
    if (placement && base && !before && !busy && inside(placement.fit, p))
      change({ offset: offsetOf(p, placement.fit, base) });
  }
  const gestures = useGestures(
    placement && !before && !busy ? (anchor ?? placement.fit) : undefined,
    pose,
    position,
    set,
  );
  const current = works.find((w) => w.stencil === design);
  function activateCamera() {
    warn("");
    compare(false);
    camera.start();
  }
  function picker(custom: boolean, label: string) {
    return (
      <label className="photo-picker">
        <Upload size={17} />
        {label}
        <input
          type="file"
          aria-label={label}
          accept="image/jpeg,image/png,image/webp"
          disabled={busy}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void upload(file, custom);
            e.target.value = "";
          }}
        />
      </label>
    );
  }
  function slider(
    key: keyof typeof initial,
    label: string,
    min: number,
    max: number,
  ) {
    return (
      <label>
        {label}{" "}
        <output>
          {pose[key]}
          {key === "angle" ? "°" : "%"}
        </output>
        <input
          type="range"
          aria-label={label}
          min={min}
          max={max}
          value={pose[key]}
          onChange={(e) => {
            compare(false);
            set({ ...pose, [key]: e.target.valueAsNumber });
          }}
        />
      </label>
    );
  }
  function download() {
    if (!placement || !ink || !base) return;
    const { photo, fit } = placement;
    const output = document.createElement("canvas");
    output.width = photo.width;
    output.height = photo.height;
    const ctx = output.getContext("2d")!;
    ctx.drawImage(photo, 0, 0);
    paint(ctx, layers, fit, base, document.createElement("canvas"), Infinity);
    const a = document.createElement("a");
    a.href = output.toDataURL("image/jpeg", 0.93);
    a.download = "kraf-simulacion.jpg";
    a.click();
  }
  return createPortal(
    <Modal title="Probador de tatuajes" close={close}>
      <div className="try-on">
        <FullscreenToggle />
        <h3>Prueba tu tatuaje</h3>
        <p className="privacy">
          Curvatura estimada · Cámara sin audio · Procesamiento local
        </p>
        <div className="try-grid">
          <div>
            {photo ? (
              <motion.canvas
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                ref={canvas}
                width={photo.width}
                height={photo.height}
                aria-label="Posición del tatuaje. Usa las flechas para moverlo sobre la piel."
                tabIndex={before ? -1 : 0}
                {...gestures}
                onKeyDown={(e) => {
                  if (!placement) return;
                  const delta = (
                    {
                      ArrowLeft: [-1, 0],
                      ArrowRight: [1, 0],
                      ArrowUp: [0, -1],
                      ArrowDown: [0, 1],
                    } as Record<string, number[]>
                  )[e.key];
                  if (!delta) return;
                  e.preventDefault();
                  const p = anchor ?? placement.fit;
                  const step = Math.max(
                    1,
                    placement.fit.radius * (e.shiftKey ? 0.15 : 0.035),
                  );
                  position({
                    x: p.x + step * delta[0],
                    y: p.y + step * delta[1],
                  });
                }}
              />
            ) : camera.active ? (
              <div className="photo-slot">
                <Camera size={36} />
              </div>
            ) : (
              <div className="photo-slot">
                {design ? (
                  <img
                    className="ink-preview"
                    src={design}
                    alt={current?.name ?? "Diseño seleccionado"}
                  />
                ) : ink ? (
                  <img
                    className="ink-preview"
                    src={ink.toDataURL()}
                    alt="Diseño personalizado"
                  />
                ) : (
                  <Camera size={40} strokeWidth={1.3} />
                )}
                <p>
                  Encuadra una sola zona de piel con buena luz. Colocaremos el
                  diseño automáticamente.
                </p>
                <button
                  className="start-camera"
                  disabled={busy}
                  onClick={activateCamera}
                >
                  <Camera size={18} />
                  Activar cámara
                </button>
                {picker(false, "Subir mi foto")}
              </div>
            )}
            {camera.active ? (
              <div className="try-tools live-tools">
                <button onClick={camera.flip}>
                  <SwitchCamera size={17} />
                  Cambiar cámara
                </button>
                <button
                  onClick={() => {
                    camera.stop();
                    compare(false);
                  }}
                >
                  <VideoOff size={17} />
                  Apagar
                </button>
              </div>
            ) : (
              photo && (
                <div className="try-tools">
                  {picker(false, "Cambiar foto")}
                  <button
                    disabled={busy}
                    aria-label="Activar cámara"
                    title="Activar cámara"
                    onClick={activateCamera}
                  >
                    <Camera size={17} />
                  </button>
                  <button
                    aria-pressed={before}
                    onClick={() => compare(!before)}
                  >
                    <Eye size={16} />
                    {before ? "Ver tatuaje" : "Ver original"}
                  </button>
                </div>
              )
            )}
            {camera.active ? (
              <p role="status">
                {camera.message || "Cámara activa · Seguimiento en vivo"}
              </p>
            ) : busy ? (
              <p role="status">Ajustando el diseño a tu foto…</p>
            ) : (
              !photo && <p>JPG, PNG o WebP · Hasta 5 MB por archivo</p>
            )}
            {(camera.failure || error) && (
              <p role="alert">{camera.failure || error}</p>
            )}
          </div>
          <div>
            <div className="layer-bar">
              <div
                className="layer-list"
                aria-label="Tatuajes de la composición"
              >
                {layers.map((item, index) => (
                  <button
                    key={item.id}
                    disabled={busy}
                    aria-label={"Editar tatuaje " + (index + 1)}
                    aria-pressed={item.id === id}
                    onClick={() => {
                      activate(item.id);
                      compare(false);
                      warn("");
                    }}
                  >
                    {item.design && <img src={item.design} alt="" />}
                    {index + 1}
                  </button>
                ))}
              </div>
              <button disabled={busy || !ink} onClick={add}>
                <Plus size={17} />
                Añadir tatuaje
              </button>
              {layers.length > 1 && (
                <button
                  disabled={busy}
                  aria-label="Quitar tatuaje seleccionado"
                  title="Quitar tatuaje seleccionado"
                  onClick={remove}
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>
            <div className="sleeve-options">
              <button
                disabled={busy}
                aria-pressed={design === manga && active.sleeve}
                onClick={() => {
                  compare(false);
                  warn("");
                  if (design === manga)
                    change({
                      sleeve: true,
                      pose: initial,
                      offset: { x: 0, y: 0 },
                    });
                  else select(manga);
                }}
              >
                <img src={manga} alt="" />
                Manga japonesa
              </button>
              <button
                disabled={busy}
                aria-pressed={active.sleeve}
                onClick={() => {
                  change({
                    sleeve: !active.sleeve,
                    pose: initial,
                    offset: { x: 0, y: 0 },
                  });
                  compare(false);
                }}
              >
                Cubrir brazo
              </button>
            </div>
            {active.sleeve && (
              <p>
                Encuadra el brazo extendido, del hombro a la muñeca, separado
                del torso. Se cubre solo la piel visible.
              </p>
            )}
            {photo && (
              <>
                {(!camera.active || placement) && (
                  <p role="status">
                    {placement?.fit.estimated && "Detección aproximada. "}
                    {before
                      ? "Vista original. Vuelve al tatuaje para moverlo."
                      : "Arrastra para mover. Usa dos dedos para ampliar y girar."}
                  </p>
                )}
                {slider("size", "Tamaño", 30, 140)}
                {slider("angle", "Rotación", -180, 180)}
                <div className="try-tools">
                  <button
                    onClick={() => {
                      set(initial);
                      change({ offset: { x: 0, y: 0 } });
                      compare(false);
                    }}
                  >
                    <RotateCcw size={15} />
                    Restablecer
                  </button>
                  <button
                    disabled={
                      layers.some((l) => !l.ink) || before || busy || !placement
                    }
                    onClick={download}
                  >
                    <Download size={16} />
                    {camera.active ? "Capturar" : "Guardar foto"}
                  </button>
                </div>
              </>
            )}
            <div className="design-choice">
              <ExtractPicker
                disabled={busy}
                apply={(image, wrap) => {
                  change({
                    design: "",
                    ink: image,
                    sleeve: wrap,
                    pose: initial,
                    offset: { x: 0, y: 0 },
                  });
                  compare(false);
                  warn("");
                }}
              />
              <p className="selected-ink">
                Tatuaje {layers.indexOf(active) + 1} ·{" "}
                {design === manga
                  ? "Manga japonesa · Versión de muestra"
                  : current
                    ? current.name + " · Versión de muestra"
                    : (styles.find((s) => s.image === design)?.name ??
                      "Mi diseño")}
              </p>
              <div className="ink-options">
                {[
                  ...works.map((w) => ({ name: w.name, image: w.stencil })),
                  ...styles,
                ].map((s) => (
                  <button
                    key={s.name}
                    aria-label={"Probar " + s.name}
                    disabled={busy}
                    aria-pressed={design === s.image}
                    onClick={() => {
                      warn("");
                      compare(false);
                      select(s.image);
                    }}
                  >
                    <img src={s.image} alt="" />
                  </button>
                ))}
              </div>
              {picker(true, design ? "Subir mi diseño" : "Cambiar mi diseño")}
              <p>Para tu diseño usa un fondo blanco o transparente.</p>
            </div>
          </div>
        </div>
      </div>
    </Modal>,
    document.body,
  );
}
export function TryOn({ style }: { style: string }) {
  const [open, set] = useState(false);
  return (
    <>
      <motion.button
        className="open-try"
        type="button"
        whileTap={{ scale: 0.97 }}
        onClick={() => set(true)}
      >
        <Camera size={19} />
        Probar en foto o cámara
      </motion.button>
      {open && <Editor style={style} close={() => set(false)} />}
    </>
  );
}
