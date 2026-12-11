import { useEffect } from "react";

// Scroll-driven hero, measured from harrisonwheeler.com: while the hero is on
// screen, its content drifts up at 0.35× the scroll, and the JP monogram
// drifts down at 0.25× while fading from .85 to 0 over the first half of the
// hero. Written as CSS variables on #front (see .home-hero-content and
// .home-monogram in landing.css). Off under reduced motion.
const CONTENT_RATE = -0.35;
const MONO_RATE = 0.25;
const MONO_OPACITY = 0.85;

const useHeroParallax = (rootRef) => {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const scroller = root.querySelector(".home-scroller");
    const hero = root.querySelector(".home-hero");
    if (!scroller || !hero) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const h = hero.offsetHeight;
      const y = Math.min(scroller.scrollTop, h);
      const fade = Math.max(0, 1 - y / (h * 0.5));
      root.style.setProperty("--hero-content-y", `${y * CONTENT_RATE}px`);
      root.style.setProperty("--hero-mono-y", `${y * MONO_RATE}px`);
      root.style.setProperty("--hero-mono-opacity", (MONO_OPACITY * fade).toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [rootRef]);
};

export default useHeroParallax;
