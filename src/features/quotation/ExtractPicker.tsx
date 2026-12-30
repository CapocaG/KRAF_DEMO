import { useState, useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { Modal } from "../../components/shared/Contact";
import { analyse, extract, type Source } from "./extract";
import { ScanLine } from "lucide-react";
import { fileError } from "../../validations/quote";

function Review({
  source,
  apply,
  close,
}: {
  source: Source;
  apply: (image: HTMLCanvasElement, wrap: boolean) => void;
  close: () => void;
}) {
  const [wrap, setWrap] = useState(source.long),
    [strength, tune] = useState(11),
    [trim, cut] = useState(4);
  const result = useMemo(
    () => extract(source, strength, wrap, trim),
    [source, strength, wrap, trim],
  );
  const preview = useRef<HTMLDivElement>(null);
  useEffect(() => {
    preview.current?.replaceChildren(result);
  }, [result]);
  return createPortal(
    <Modal title="Revisar diseño extraído" close={close}>
      <div className="extraction">
        <h3>Revisa el diseño</h3>
        <div
          ref={preview}
          className="ink-proof"
          role="img"
          aria-label="Vista previa de la tinta extraída"
        />
        <p>
          La extracción es aproximada. Pueden quedar sombras o perderse detalles
          ocultos.
        </p>
        <label>
          <input
            type="checkbox"
            checked={wrap}
            onChange={(e) => setWrap(e.target.checked)}
          />{" "}
          Adaptar como manga
        </label>
        <label>
          Eliminar sombras
          <input
            type="range"
            min={0}
            max={50}
            value={strength}
            onChange={(e) => tune(e.target.valueAsNumber)}
          />
        </label>
        <label>
          Recortar bordes
          <input
            type="range"
            min={0}
            max={32}
            value={trim}
            onChange={(e) => cut(e.target.valueAsNumber)}
          />
        </label>
        <button className="cta" onClick={() => apply(result, wrap)}>
          Aplicar al tatuaje seleccionado
        </button>
        <button className="block mx-auto" onClick={close}>
          Cancelar
        </button>
      </div>
    </Modal>,
    document.body,
  );
}

export function ExtractPicker({
  apply,
  disabled,
}: {
  apply: (image: HTMLCanvasElement, wrap: boolean) => void;
  disabled: boolean;
}) {
  const [source, show] = useState<Source>(),
    [error, warn] = useState(""),
    [busy, load] = useState(false);
  async function read(file: File) {
    const issue = fileError(file);
    warn(issue);
    if (issue) return;
    load(true);
    try {
      const bitmap = await createImageBitmap(file);
      try {
        const image = document.createElement("canvas"),
          ratio = Math.min(1, 900 / Math.max(bitmap.width, bitmap.height));
        image.width = Math.max(1, Math.round(bitmap.width * ratio));
        image.height = Math.max(1, Math.round(bitmap.height * ratio));
        image
          .getContext("2d")!
          .drawImage(bitmap, 0, 0, image.width, image.height);
        show(analyse(image));
      } finally {
        bitmap.close();
      }
    } catch (e) {
      warn(
        e instanceof Error && !(e instanceof DOMException)
          ? e.message
          : "No se pudo leer la foto. Prueba con otra imagen.",
      );
    } finally {
      load(false);
    }
  }
  return (
    <div className="extract-picker">
      <label className="photo-picker">
        <ScanLine size={18} />
        {busy ? "Extrayendo…" : "Extraer de otra foto"}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-label="Extraer de otra foto"
          disabled={disabled || busy}
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) void read(f);
          }}
        />
      </label>
      <p>
        ¿El tatuaje ya está en otro brazo? Sube un primer plano de un solo
        diseño. Se procesa aquí, sin enviar la foto.
      </p>
      {error && <p role="alert">{error}</p>}
      {source && (
        <Review
          source={source}
          close={() => show(undefined)}
          apply={(image, wrap) => {
            apply(image, wrap);
            show(undefined);
          }}
        />
      )}
    </div>
  );
}
