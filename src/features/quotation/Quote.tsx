import { useEffect, useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { motion } from "motion/react";
import { Check, Pencil, ArrowRight } from "lucide-react";
import {
  steps,
  zones,
  empty,
  summary,
  message,
  fileError,
  type Quote,
} from "../../validations/quote";
import { artists, styles } from "../../config/studio";
import { useDraft } from "../../stores/draft";
import { Contact } from "../../components/shared/Contact";
import { TryOn } from "./TryOn";
import { Body } from "./Body";
const titles = [
  "Elige un estilo",
  "Zona y tamaño",
  "Cuéntanos tu idea",
  "Revisa tu solicitud",
];
export default function Quotation() {
  const [step, set] = useState(0),
    [error, warn] = useState(""),
    [preview, show] = useState(""),
    heading = useRef<HTMLHeadingElement>(null);
  const { register, watch, setValue, handleSubmit, reset } = useForm<Quote>({
    defaultValues: useDraft.getState().data,
  });
  const q = watch();
  useEffect(() => {
    const sub = watch((data) =>
      useDraft.getState().save({ ...empty, ...data }),
    );
    return () => sub.unsubscribe();
  }, [watch]);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  function go(i: number) {
    warn("");
    set(i);
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView?.({ block: "start" });
  }
  function next(data: Quote) {
    if (step >= 3) return;
    const result = steps[step].safeParse(data);
    if (!result.success) {
      const issue = result.error.issues[0];
      warn(
        (
          {
            style: "Elige un estilo.",
            zone: "Selecciona una zona.",
            color: "Selecciona el color.",
            idea: "Describe tu idea.",
          } as Record<string, string>
        )[String(issue.path[0])] || issue.message,
      );
      return;
    }
    go(step + 1);
  }
  return (
    <section id="cotizador" className="paper">
      <div className="quote-index">
        <h2>Cotiza tu tatuaje</h2>
        <ol>
          {titles.map((title, i) => (
            <li key={title} aria-current={step === i ? "step" : undefined}>
              {i < step ? (
                <button type="button" onClick={() => go(i)}>
                  <Check size={17} />
                  {title}
                </button>
              ) : (
                <>
                  <span>0{i + 1}</span>
                  {title}
                </>
              )}
            </li>
          ))}
        </ol>
        <TryOn style={q.style} />
      </div>
      <form noValidate onSubmit={handleSubmit(next)}>
        <progress
          value={step + 1}
          max={4}
          aria-label="Progreso de la cotización"
        />
        <h3 ref={heading} tabIndex={-1}>
          0{step + 1} / 04　{titles[step]}
        </h3>
        <motion.div
          key={step}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {step === 0 && (
            <div className="grid grid-cols-3 gap-2 md:gap-4">
              {styles.map((s) => (
                <button
                  className="card"
                  type="button"
                  key={s.name}
                  aria-pressed={q.style === s.name}
                  onClick={() => setValue("style", s.name)}
                >
                  <img loading="lazy" src={s.image} alt="" />
                  {s.name}
                  {q.style === s.name && <Check />}
                </button>
              ))}
            </div>
          )}
          {step === 1 && (
            <div className="grid sm:grid-cols-2 gap-4 items-center">
              <Body value={q.zone} choose={(s) => setValue("zone", s)} />
              <div>
                <label>
                  Zona del tatuaje
                  <select {...register("zone")}>
                    <option value="">Seleccionar</option>
                    {zones.map((z) => (
                      <option key={z}>{z}</option>
                    ))}
                  </select>
                </label>
                {(["height", "width"] as const).map((k) => (
                  <label key={k}>
                    {k === "height" ? "Alto" : "Ancho"} (cm)
                    <input type="number" min="0" step="any" {...register(k)} />
                  </label>
                ))}
              </div>
            </div>
          )}
          {step === 2 && (
            <>
              <fieldset>
                <legend>Estilo de color</legend>
                {["Negro y gris", "A color", "Combinado"].map((c) => (
                  <label className="radio" key={c}>
                    <input type="radio" value={c} {...register("color")} /> {c}
                  </label>
                ))}
              </fieldset>
              <label>
                Describe tu idea
                <textarea maxLength={700} {...register("idea")} />
              </label>
              <label>
                Artista de preferencia
                <select {...register("artist")}>
                  <option>Sin preferencia</option>
                  {artists.map((a) => (
                    <option key={a.name}>{a.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Referencia opcional · JPG, PNG o WebP hasta 5 MB
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const issue = fileError(f);
                    warn(issue);
                    show(issue ? "" : URL.createObjectURL(f));
                    e.target.value = "";
                  }}
                />
              </label>
              {preview && (
                <button type="button" onClick={() => show("")}>
                  Quitar imagen
                </button>
              )}
            </>
          )}
          {step === 3 && (
            <>
              {summary(q).map(([label, value], i) => (
                <button
                  className="summary"
                  key={label}
                  type="button"
                  onClick={() => go(Math.min(2, i))}
                >
                  <b>{label}</b> {value}
                  <Pencil size={16} />
                </button>
              ))}
              <p>
                El estudio confirmará el precio en soles (PEN). Adjunta tu
                referencia manualmente en WhatsApp.
              </p>
              <Contact message={message(q)}>
                Solicitar cotización por WhatsApp
              </Contact>
            </>
          )}
          {preview && step >= 2 && (
            <img
              className="max-h-40 mx-auto my-4"
              src={preview}
              alt="Referencia seleccionada"
            />
          )}
        </motion.div>
        {error && <p role="alert">{error}</p>}
        <div className="actions">
          {step > 0 && (
            <button type="button" onClick={() => go(step - 1)}>
              Anterior
            </button>
          )}
          {step < 3 && (
            <button type="submit">
              Siguiente <ArrowRight />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            reset(empty);
            show("");
            go(0);
          }}
        >
          Reiniciar
        </button>
      </form>
    </section>
  );
}
