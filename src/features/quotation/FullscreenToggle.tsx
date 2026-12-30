import { useEffect, useRef, useState } from "react";
import { Maximize, Minimize } from "lucide-react";
export function FullscreenToggle() {
  const entered = useRef(false);
  const [active, setActive] = useState(false);
  const [unavailable, disable] = useState(false);
  useEffect(() => {
    function update() {
      entered.current =
        entered.current &&
        document.fullscreenElement === document.documentElement;
      setActive(entered.current);
    }
    document.addEventListener("fullscreenchange", update);
    return () => {
      document.removeEventListener("fullscreenchange", update);
      if (
        entered.current &&
        document.fullscreenElement === document.documentElement
      )
        void document.exitFullscreen().catch(() => {});
    };
  }, []);
  if (
    !document.fullscreenEnabled ||
    unavailable ||
    (!active && document.fullscreenElement)
  )
    return null;
  const label = active
    ? "Salir de pantalla completa"
    : "Ocultar barras del navegador";
  return (
    <button
      type="button"
      className="screen-toggle"
      title={label}
      aria-label={label}
      onClick={async () => {
        try {
          if (active) await document.exitFullscreen();
          else {
            entered.current = true;
            await document.documentElement.requestFullscreen();
          }
        } catch {
          entered.current = false;
          disable(true);
        }
      }}
    >
      {active ? <Minimize size={20} /> : <Maximize size={20} />}
    </button>
  );
}
