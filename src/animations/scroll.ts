import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
gsap.registerPlugin(ScrollTrigger);
let smooth: Lenis | undefined;
const desktop =
  "(min-width: 1024px) and (pointer:fine) and (prefers-reduced-motion:no-preference)";
export function animate() {
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion:no-preference)", () => {
    gsap.from(".hero-photo", { opacity: 0.4, duration: 0.8 });
    gsap.set(".signature path", { strokeDasharray: 1800, strokeDashoffset: 0 });
    gsap.from(".signature path", {
      strokeDashoffset: 1800,
      fillOpacity: 0,
      stagger: 0.115,
      duration: 0.58,
      ease: "power2.out",
    });
    gsap.from(".intro h1,.intro .cta", {
      opacity: 0,
      y: 8,
      delay: 0.35,
      stagger: 0.12,
    });
    gsap.from("#artistas article", {
      opacity: 0,
      y: 20,
      stagger: 0.14,
      scrollTrigger: { trigger: "#artistas", start: "top 90%" },
    });
  });
  mm.add(desktop, () => {
    const lenis = new Lenis();
    let frame = 0;
    function navigate(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.shiftKey ||
        event.metaKey ||
        event.altKey ||
        event.button !== 0 ||
        !(event.target instanceof Element)
      )
        return;
      const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link?.hash) return;
      const section = document.getElementById(link.hash.slice(1));
      if (!section) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const anchor = section.parentElement?.classList.contains("pin-spacer")
          ? section.parentElement
          : section;
        lenis.scrollTo(
          anchor.getBoundingClientRect().top + window.scrollY - 65,
          { duration: 0.8 },
        );
      });
    }
    document.addEventListener("click", navigate);
    smooth = lenis;
    const tick = (t: number) => lenis.raf(t * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.to(".hero-photo", {
      yPercent: 7,
      scrollTrigger: {
        trigger: "#inicio",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
    return () => {
      document.removeEventListener("click", navigate);
      cancelAnimationFrame(frame);
      smooth = undefined;
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  });
  const observer = new ResizeObserver(() => ScrollTrigger.refresh());
  observer.observe(document.querySelector("main")!);
  return () => {
    observer.disconnect();
    mm.revert();
  };
}
export function filmScroll(el: HTMLDivElement) {
  const mm = gsap.matchMedia();
  let pin: ScrollTrigger | undefined;
  const distance = () => el.scrollWidth - el.clientWidth;
  mm.add(desktop, () => {
    const parent = el.parentElement!;
    if (distance() < 10 || parent.offsetHeight > innerHeight - 60) return;
    pin = ScrollTrigger.create({
      trigger: parent,
      start: "top 64px",
      end: () => "+=" + distance(),
      pin: true,
      onUpdate: (self) => {
        el.scrollLeft = self.progress * distance();
      },
    });
    return () => {
      pin = undefined;
    };
  });
  return {
    destroy: () => mm.revert(),
    move: (d: number) => {
      const x = Math.max(
        0,
        Math.min(
          distance(),
          el.scrollLeft + d * ((el.firstElementChild?.clientWidth || 0) + 14),
        ),
      );
      if (pin && pin.isActive) {
        const y = pin.start + x;
        if (smooth) smooth.scrollTo(y);
        else window.scrollTo(0, y);
      } else
        el.scrollTo({
          left: x,
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        });
    },
  };
}
