import { useEffect, useRef, useState } from "react";
import { follow } from "./tracking";
import { inside, type Point } from "./surface";

type Facing = "user" | "environment";
type Frame = {
  photo: HTMLCanvasElement;
  tracking: ReturnType<typeof follow> | null;
};
export function useCamera() {
  const [facing, setFacing] = useState<Facing>();
  const [frame, setFrame] = useState<Frame>();
  const [message, status] = useState("");
  const [failure, fail] = useState("");
  const previous = useRef<ReturnType<typeof follow> | null>(null);

  function stop() {
    setFacing(undefined);
    setFrame(undefined);
    previous.current = null;
    status("");
  }
  function start(side: Facing = "environment") {
    fail("");
    setFrame(undefined);
    previous.current = null;
    status("Esperando permiso para la cámara…");
    setFacing(side);
  }
  function position(p?: Point) {
    const t = previous.current;
    if (!t) return;
    const anchor = p ?? { x: t.surface.x, y: t.surface.y };
    if (inside(t.surface, anchor)) {
      const updated = { ...t, anchor };
      previous.current = updated;
      setFrame((old) => (old ? { ...old, tracking: updated } : old));
    }
  }
  useEffect(() => {
    if (!facing) return;
    let cancelled = false,
      stream: MediaStream | undefined,
      raf = 0;
    const video = document.createElement("video");
    video.playsInline = true;
    video.muted = true;
    video.autoplay = true;
    const buffer = document.createElement("canvas");
    const ctx = buffer.getContext("2d")!;
    let last = -1;
    function release() {
      cancelled = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((track) => track.stop());
      video.pause();
      video.srcObject = null;
    }
    function abort(reason: string) {
      if (cancelled) return;
      release();
      stop();
      fail(reason);
    }
    function hide() {
      if (document.hidden)
        abort(
          "Cámara apagada al salir de la página. Puedes volver a activarla.",
        );
    }
    function leave() {
      abort("Cámara apagada.");
    }
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", leave);
    async function open() {
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        abort(
          "La cámara necesita HTTPS o localhost y un navegador compatible. También puedes subir una foto.",
        );
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: facing },
            width: { ideal: 720 },
            height: { ideal: 720 },
          },
        });
        if (cancelled) {
          release();
          return;
        }
        const track = stream.getVideoTracks()[0];
        track.addEventListener(
          "ended",
          () => abort("Se interrumpió la cámara. Vuelve a activarla."),
          { once: true },
        );
        video.srcObject = stream;
        await video.play();
        if (cancelled) return;
        status("Preparando el seguimiento en tu dispositivo…");
        const { detectSkin } = await import("./detectSkin");
        if (cancelled) return;
        const mirror = (track.getSettings().facingMode ?? facing) === "user";
        let lastTime = 0;
        async function tick(time: number) {
          if (cancelled) return;
          if (
            video.readyState < 2 ||
            last === video.currentTime ||
            time - lastTime < 50
          ) {
            raf = requestAnimationFrame(tick);
            return;
          }
          lastTime = time;
          last = video.currentTime;
          try {
            const scale = Math.min(
              1,
              640 / Math.max(video.videoWidth, video.videoHeight),
            );
            const w = Math.max(1, Math.round(video.videoWidth * scale)),
              h = Math.max(1, Math.round(video.videoHeight * scale));
            if (buffer.width !== w || buffer.height !== h) {
              buffer.width = w;
              buffer.height = h;
              previous.current = null;
            }
            ctx.setTransform(mirror ? -1 : 1, 0, 0, 1, mirror ? w : 0, 0);
            ctx.drawImage(video, 0, 0, w, h);
            if (!previous.current) setFrame({ photo: buffer, tracking: null });
            const gray = new Uint8Array(256 * 256);
            const fit = await detectSkin(buffer, gray);
            if (cancelled) return;
            previous.current = fit ? follow(previous.current, fit, gray) : null;
            setFrame({ photo: buffer, tracking: previous.current });
            status(fit ? "" : "Encuadra una sola zona de piel con buena luz.");
            raf = requestAnimationFrame(tick);
          } catch {
            abort(
              "No pudimos iniciar el seguimiento. Intenta de nuevo o usa una foto.",
            );
          }
        }
        raf = requestAnimationFrame(tick);
      } catch (e) {
        const code = e instanceof DOMException ? e.name : "";
        abort(
          code === "NotAllowedError"
            ? "Permite el acceso a la cámara en tu navegador o sube una foto."
            : code === "NotFoundError"
              ? "No se encontró una cámara disponible."
              : "No pudimos abrir la cámara. Comprueba si otra aplicación está usándola.",
        );
      }
    }
    void open();
    return () => {
      release();
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", leave);
    };
  }, [facing]);
  return {
    active: !!facing,
    frame,
    message,
    failure,
    start,
    stop,
    position,
    flip: () => start(facing === "user" ? "environment" : "user"),
    clear: () => fail(""),
  };
}
