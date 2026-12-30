import { useRef, useEffect, type ReactNode } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { inquiry, whatsapp } from "../../services/contact";
export function Modal({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      aria-label={title}
      ref={dialog}
      data-lenis-prevent
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="modal"
      >
        <button className="circle close" aria-label="Cerrar" onClick={close}>
          <X />
        </button>
        {children}
      </motion.div>
    </dialog>
  );
}
import { useState } from "react";
export function Contact({
  message = inquiry,
  children = "Consultar por WhatsApp",
  className = "cta",
}: {
  message?: string;
  children?: ReactNode;
  className?: string;
}) {
  const [open, set] = useState(false),
    url = whatsapp(message);
  const content = (
    <>
      <svg
        aria-hidden="true"
        width="23"
        height="23"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      >
        <path d="M3 21l1.4-5A9.5 9.5 0 1 1 8 20z" />
        <path
          fill="currentColor"
          stroke="none"
          d="M7 7q2-2 3 1l.6 1.5-1 1.4q1.4 2.7 4.1 3.5l1.2-1.5 3 1.5q.3 3-3.2 3Q8 16 6.6 9z"
        />
      </svg>
      {children}
    </>
  );
  return url ? (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {content}
    </a>
  ) : (
    <>
      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        className={className}
        onClick={() => set(true)}
      >
        {content}
      </motion.button>
      {open && (
        <Modal title="Vista previa de WhatsApp" close={() => set(false)}>
          <h3>WhatsApp · Demostración</h3>
          <p>El número está por confirmar. No se envió ningún mensaje.</p>
          <p className="whitespace-pre-wrap select-text">{message}</p>
        </Modal>
      )}
    </>
  );
}
