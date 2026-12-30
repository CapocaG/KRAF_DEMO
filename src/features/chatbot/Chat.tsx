import { useState, useRef, useEffect } from "react";
import { MessageCircle, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { assistant, answers, type Reply } from "../../services/assistant";
import { Contact } from "../../components/shared/Contact";
export function Chat() {
  const [open, set] = useState(false),
    [history, save] = useState<Reply[]>([]),
    [pending, wait] = useState(""),
    log = useRef<HTMLDivElement>(null),
    toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [pending, open, history]);
  function close() {
    set(false);
    toggle.current?.focus();
  }
  return (
    <aside
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <button
        className="launcher"
        aria-label="Kraf Assistant"
        aria-expanded={open}
        ref={toggle}
        onClick={() => set(!open)}
      >
        {open ? <X /> : <MessageCircle />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            data-lenis-prevent
            className="chat"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <b>Kraf Assistant</b>
            <div ref={log} role="log">
              <p>Hola, ¿en qué puedo ayudarte?</p>
              {history.map((r, i) => (
                <div key={i}>
                  <strong>{r.label}</strong>
                  <p>{r.text}</p>
                  {r.target && (
                    <a href={"#" + r.target} onClick={close}>
                      Ir a la sección ↗
                    </a>
                  )}
                  {r.contact && <Contact className="flex gap-2" />}
                </div>
              ))}
              {pending && <p>{pending} · Escribiendo…</p>}
            </div>
            <div className="options">
              {answers.map((a) => (
                <button
                  disabled={!!pending}
                  key={a.label}
                  onClick={async () => {
                    wait(a.label);
                    const r = await assistant.respond(a.label);
                    save((h) => [...h, r]);
                    wait("");
                  }}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
}
