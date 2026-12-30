import { Menu, X } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { studio, sections } from "../../config/studio";
import { Contact } from "../shared/Contact";
const brand = (
  <a href="#inicio" className="brand">
    <img src={studio.logo} alt="" />
    {studio.name}
  </a>
);
function links(active = "", close?: () => void) {
  return Object.entries(sections).map(([key, label]) => (
    <a
      key={key}
      aria-current={active === key ? "location" : undefined}
      href={"#" + key}
      onClick={close}
    >
      {label}
    </a>
  ));
}
export function Nav() {
  const [open, set] = useState(false),
    [active, select] = useState("inicio"),
    [small, shrink] = useState(false),
    toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const update = () => {
      shrink(scrollY > 50);
      select(
        Object.keys(sections)
          .reverse()
          .find(
            (id) =>
              (document.getElementById(id)?.getBoundingClientRect().top ??
                Infinity) <=
              innerHeight * 0.32,
          ) || "inicio",
      );
    };
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header
      className={small ? "small" : ""}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          set(false);
          toggle.current?.focus();
        }
      }}
      onClick={(e) => {
        if ((e.target as Element).closest("a")) set(false);
      }}
    >
      {brand}
      <nav className="desktop">{links(active)}</nav>
      <button
        ref={toggle}
        aria-label="Menú"
        aria-expanded={open}
        onClick={() => set(!open)}
      >
        {open ? <X /> : <Menu size={32} />}
      </button>

      {open && (
        <motion.nav
          className="mobile"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {links(active, () => set(false))}
        </motion.nav>
      )}
    </header>
  );
}

const socialIcons = {
  Instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" />
    </g>
  ),
  Facebook: (
    <path d="M14 22V13h3l.5-3.6H14V7c0-1.1.4-1.7 1.9-1.7H18V2.2C17.4 2.1 16.3 2 15 2c-3.1 0-5 1.9-5 5.2v2.2H7V13h3v9z" />
  ),
  TikTok: (
    <path d="M13 2h3.5a5.6 5.6 0 0 0 5.4 5.3v3.6a9.2 9.2 0 0 1-5.4-1.8v6.6a6.6 6.6 0 1 1-7.6-6.5v3.7a3 3 0 1 0 4.1 2.8z" />
  ),
};
export function Footer() {
  return (
    <footer>
      {brand}
      <nav>{links()}</nav>
      <div className="flex items-center gap-2">
        {(Object.keys(socialIcons) as (keyof typeof socialIcons)[]).map(
          (label) =>
            studio.social[label] ? (
              <a
                key={label}
                href={studio.social[label]}
                aria-label={label}
                title={label}
                className="social-icon"
              >
                <svg
                  aria-hidden="true"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  {socialIcons[label]}
                </svg>
              </a>
            ) : null,
        )}
        <Contact className="social-icon">
          <span className="sr-only">WhatsApp</span>
        </Contact>
      </div>
      <small>
        © {new Date().getFullYear()} {studio.name} · Perú
      </small>
      <a href="#inicio">↑ Volver al inicio</a>
    </footer>
  );
}
